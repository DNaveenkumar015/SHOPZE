import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Payout from '../models/Payout.js';

export const getSellerAnalytics = async (req, res, next) => {
  try {
    const sellerId = new mongoose.Types.ObjectId(req.user._id);

    const [ordersAgg, statusAgg, monthlyAgg, products, payouts] = await Promise.all([
      Order.aggregate([
        { $unwind: '$items' },
        { $match: { 'items.seller': sellerId, status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: null,
            grossRevenue: { $sum: '$items.subtotal' },
            unitsSold: { $sum: '$items.quantity' },
            orderIds: { $addToSet: '$_id' }
          }
        }
      ]),
      Order.aggregate([
        { $match: { 'items.seller': sellerId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Order.aggregate([
        { $unwind: '$items' },
        { $match: { 'items.seller': sellerId, status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$items.subtotal' },
            units: { $sum: '$items.quantity' }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 14 }
      ]),
      Product.find({ seller: sellerId }).sort({ totalSold: -1 }),
      Payout.find({ seller: sellerId }).sort({ createdAt: -1 })
    ]);

    const stats = ordersAgg[0] || { grossRevenue: 0, unitsSold: 0, orderIds: [] };
    const commissionRate = req.user.sellerProfile?.commissionRate ?? 10;
    const netEarnings = Math.round(stats.grossRevenue * (1 - commissionRate / 100));
    const lowStockProducts = products.filter((p) => p.stock <= p.reorderPoint);
    const totalPaidOut = payouts
      .filter((p) => p.status === 'paid')
      .reduce((sum, p) => sum + p.netAmount, 0);

    res.json({
      success: true,
      data: {
        kpis: {
          grossRevenue: stats.grossRevenue,
          netEarnings,
          totalOrders: stats.orderIds.length,
          unitsSold: stats.unitsSold,
          totalProducts: products.length,
          lowStockCount: lowStockProducts.length,
          totalPaidOut
        },
        revenueTrend: monthlyAgg.map((m) => ({ date: m._id, revenue: m.revenue, units: m.units })),
        ordersByStatus: statusAgg.map((s) => ({ status: s._id, count: s.count })),
        topProducts: products.slice(0, 5),
        lowStockProducts: lowStockProducts.slice(0, 6)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminAnalytics = async (req, res, next) => {
  try {
    const [
      orderTotals,
      statusBreakdown,
      dailySales,
      categoryRevenue,
      topSellers,
      userCounts,
      lowStockProducts,
      totalProducts
    ] = await Promise.all([
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: null,
            gmv: { $sum: '$totalAmount' },
            commission: { $sum: '$commissionAmount' },
            ordersCount: { $sum: 1 }
          }
        }
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            gmv: { $sum: '$totalAmount' },
            commission: { $sum: '$commissionAmount' },
            orders: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 14 }
      ]),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $unwind: '$items' },
        {
          $lookup: {
            from: 'products',
            localField: 'items.product',
            foreignField: '_id',
            as: 'prod'
          }
        },
        { $unwind: { path: '$prod', preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: 'categories',
            localField: 'prod.category',
            foreignField: '_id',
            as: 'cat'
          }
        },
        { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ['$cat.name', 'Uncategorized'] },
            revenue: { $sum: '$items.subtotal' },
            units: { $sum: '$items.quantity' }
          }
        },
        { $sort: { revenue: -1 } }
      ]),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.seller',
            revenue: { $sum: '$items.subtotal' },
            unitsSold: { $sum: '$items.quantity' }
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'sellerDoc'
          }
        },
        { $unwind: '$sellerDoc' },
        {
          $project: {
            _id: 1,
            name: '$sellerDoc.name',
            storeName: '$sellerDoc.sellerProfile.storeName',
            revenue: 1,
            unitsSold: 1
          }
        },
        { $sort: { revenue: -1 } },
        { $limit: 5 }
      ]),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Product.find({ $expr: { $lte: ['$stock', '$reorderPoint'] } })
        .populate('seller', 'name sellerProfile.storeName')
        .limit(8),
      Product.countDocuments()
    ]);

    const totals = orderTotals[0] || { gmv: 0, commission: 0, ordersCount: 0 };
    const roleMap = Object.fromEntries(userCounts.map((u) => [u._id, u.count]));
    const pendingSellersCount = await User.countDocuments({
      role: 'seller',
      'sellerProfile.approvalStatus': 'pending'
    });

    res.json({
      success: true,
      data: {
        kpis: {
          gmv: totals.gmv,
          commissionEarned: totals.commission,
          totalOrders: totals.ordersCount,
          totalProducts,
          lowStockAlerts: lowStockProducts.length,
          customersCount: roleMap.customer || 0,
          sellersCount: roleMap.seller || 0,
          deliveryCount: roleMap.delivery || 0,
          pendingSellersCount
        },
        dailySales: dailySales.map((d) => ({
          date: d._id,
          gmv: d.gmv,
          commission: d.commission,
          orders: d.orders
        })),
        ordersByStatus: statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
        categoryRevenue: categoryRevenue.map((c) => ({ name: c._id, revenue: c.revenue, units: c.units })),
        topSellers,
        lowStockProducts
      }
    });
  } catch (error) {
    next(error);
  }
};
