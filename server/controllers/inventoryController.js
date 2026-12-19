import mongoose from 'mongoose';
import Product from '../models/Product.js';
import StockLog from '../models/StockLog.js';
import { adjustProductStock } from '../utils/inventoryHelper.js';

export const getInventoryOverview = async (req, res, next) => {
  try {
    const { lowStockOnly, search } = req.query;
    const matchFilter = {};

    if (req.user.role === 'seller') {
      matchFilter.seller = req.user._id;
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      matchFilter.$or = [{ name: regex }, { sku: regex }, { brand: regex }];
    }

    let products = await Product.find(matchFilter)
      .populate('category', 'name')
      .populate('seller', 'name sellerProfile.storeName')
      .sort({ stock: 1 });

    const totalSkus = products.length;
    const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const inventoryValue = products.reduce((sum, p) => sum + p.stock * p.price, 0);
    const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= p.reorderPoint).length;
    const outOfStockCount = products.filter((p) => p.stock === 0).length;

    if (lowStockOnly === 'true') {
      products = products.filter((p) => p.stock <= p.reorderPoint);
    }

    // Category-level inventory aggregation
    const aggMatch = req.user.role === 'seller' ? { seller: new mongoose.Types.ObjectId(req.user._id) } : {};
    const categoryReport = await Product.aggregate([
      { $match: aggMatch },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'cat'
        }
      },
      { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$cat.name',
          skuCount: { $sum: 1 },
          totalUnits: { $sum: '$stock' },
          totalValue: { $sum: { $multiply: ['$stock', '$price'] } },
          lowStockItems: {
            $sum: {
              $cond: [{ $lte: ['$stock', '$reorderPoint'] }, 1, 0]
            }
          }
        }
      },
      { $sort: { totalValue: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalSkus,
          totalUnits,
          inventoryValue,
          lowStockCount,
          outOfStockCount
        },
        products,
        categoryReport
      }
    });
  } catch (error) {
    next(error);
  }
};

export const adjustStock = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantityChange, variantSku = '', type = 'restock', note = '', reorderPoint } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to manage stock for this product');
    }

    if (reorderPoint !== undefined) {
      product.reorderPoint = Math.max(0, Number(reorderPoint));
      await product.save();
    }

    const delta = Number(quantityChange ?? 0);
    if (Number.isNaN(delta)) {
      res.status(400);
      throw new Error('quantityChange must be a valid number');
    }
    if (delta === 0 && reorderPoint === undefined) {
      res.status(400);
      throw new Error('Specify a non-zero quantity change or reorder point');
    }

    let result = { product, log: null };
    if (delta !== 0) {
      result = await adjustProductStock({
        productId,
        variantSku,
        quantityChange: delta,
        type,
        performedBy: req.user._id,
        note: note || `Manual ${type} adjustment`
      });
    }

    res.json({
      success: true,
      message: 'Inventory updated successfully',
      data: result.product,
      log: result.log
    });
  } catch (error) {
    next(error);
  }
};

export const getStockLogs = async (req, res, next) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (req.user.role === 'seller') filter.seller = req.user._id;
    if (type) filter.type = type;

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));

    const [logs, total] = await Promise.all([
      StockLog.find(filter)
        .populate('product', 'name sku')
        .populate('performedBy', 'name role')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      StockLog.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};
