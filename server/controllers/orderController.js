import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import PlatformSetting from '../models/PlatformSetting.js';
import User from '../models/User.js';
import { adjustProductStock, createNotification, notifyAdmins } from '../utils/inventoryHelper.js';

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SEZ-${datePart}-${rand}`;
};

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

export const createOrder = async (req, res, next) => {
  try {
    const { items: directItems, shippingAddress, paymentMethod = 'cod' } = req.body;

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.street ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.postalCode
    ) {
      res.status(400);
      throw new Error('Complete shipping address is required');
    }

    let sourceItems = directItems;
    if (!Array.isArray(sourceItems) || sourceItems.length === 0) {
      const cart = await Cart.findOne({ user: req.user._id });
      if (!cart || cart.items.length === 0) {
        res.status(400);
        throw new Error('Cart is empty');
      }
      sourceItems = cart.items.map((c) => ({
        product: c.product,
        variantSku: c.variantSku,
        variantLabel: c.variantLabel,
        quantity: c.quantity
      }));
    }

    const settings = (await PlatformSetting.findOne({ key: 'default' })) || {
      defaultCommissionRate: 10,
      taxRate: 8,
      shippingFee: 49,
      freeShippingThreshold: 999
    };

    const orderItems = [];
    let subtotal = 0;
    let totalCommission = 0;
    const sellerSet = new Set();

    // Validate all items first before mutating stock
    const validatedEntries = [];
    for (const entry of sourceItems) {
      const product = await Product.findById(entry.product).populate('seller', 'sellerProfile.commissionRate');
      if (!product || !product.isActive) {
        res.status(404);
        throw new Error('One or more products in your order are unavailable');
      }

      const qty = Math.max(1, parseInt(entry.quantity, 10) || 1);
      let price = product.price;
      let availableStock = product.stock;
      let variantLabel = entry.variantLabel || '';
      const variantSku = entry.variantSku || '';

      if (variantSku && product.variants?.length > 0) {
        const variant = product.variants.find((v) => v.sku === variantSku);
        if (!variant) {
          res.status(400);
          throw new Error(`Selected variant unavailable for ${product.name}`);
        }
        price = variant.price;
        availableStock = variant.stock;
        variantLabel = `${variant.name}: ${variant.value}`;
      }

      if (availableStock < qty) {
        res.status(400);
        throw new Error(`Insufficient stock for ${product.name}. Only ${availableStock} left.`);
      }

      validatedEntries.push({ product, qty, price, variantSku, variantLabel });
    }

    const orderNumber = generateOrderNumber();

    for (const { product, qty, price, variantSku, variantLabel } of validatedEntries) {
      await adjustProductStock({
        productId: product._id,
        variantSku,
        quantityChange: -qty,
        type: 'sale',
        performedBy: req.user._id,
        referenceId: orderNumber,
        note: `Sold in order ${orderNumber}`
      });

      const lineSubtotal = price * qty;
      const sellerRate = product.seller?.sellerProfile?.commissionRate ?? settings.defaultCommissionRate;
      const lineCommission = Math.round((lineSubtotal * sellerRate) / 100);

      subtotal += lineSubtotal;
      totalCommission += lineCommission;
      sellerSet.add(product.seller._id.toString());

      orderItems.push({
        product: product._id,
        seller: product.seller._id,
        name: product.name,
        sku: product.sku,
        variantSku,
        variantLabel,
        image: product.images?.[0] || '',
        price,
        quantity: qty,
        subtotal: lineSubtotal
      });
    }

    const tax = Math.round((subtotal * (settings.taxRate || 0)) / 100);
    const shippingFee = subtotal >= (settings.freeShippingThreshold || 999) ? 0 : (settings.shippingFee || 0);
    const totalAmount = subtotal + tax + shippingFee;
    const verificationCode = generateOtp();

    const order = await Order.create({
      orderNumber,
      customer: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      subtotal,
      tax,
      shippingFee,
      totalAmount,
      commissionAmount: totalCommission,
      sellerEarnings: subtotal - totalCommission,
      status: 'placed',
      deliveryVerificationCode: verificationCode,
      statusHistory: [
        {
          status: 'placed',
          note: 'Order placed by customer',
          updatedBy: req.user._id
        }
      ]
    });

    // Clear customer cart if order came from cart
    if (!directItems || directItems.length === 0) {
      await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    }

    // Notifications
    await createNotification({
      user: req.user._id,
      title: 'Order Placed Successfully',
      message: `Your order ${orderNumber} (₹${totalAmount}) has been placed. Delivery PIN: ${verificationCode}.`,
      type: 'order',
      link: `/orders/${order._id}`
    });

    for (const sellerId of sellerSet) {
      await createNotification({
        user: sellerId,
        title: 'New Customer Order',
        message: `New order ${orderNumber} received. Please review and confirm fulfillment.`,
        type: 'order',
        link: '/seller/orders'
      });
    }

    await notifyAdmins({
      title: 'New Order Placed',
      message: `Order ${orderNumber} placed for ₹${totalAmount}.`,
      type: 'order',
      link: '/admin/orders'
    });

    res.status(201).json({ success: true, message: 'Order placed successfully', data: order });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('deliveryPartner', 'name phone deliveryProfile')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

export const getSellerOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { 'items.seller': req.user._id };
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .populate('deliveryPartner', 'name phone deliveryProfile')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.orderNumber = new RegExp(search.trim(), 'i');

    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .populate('deliveryPartner', 'name phone deliveryProfile')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

export const getDeliveryOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ deliveryPartner: req.user._id })
      .populate('customer', 'name email phone')
      .sort({ updatedAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('deliveryPartner', 'name phone deliveryProfile')
      .populate('items.seller', 'name sellerProfile.storeName');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const isCustomer = order.customer?._id?.toString() === req.user._id.toString();
    const isSeller = order.items.some((i) => i.seller?._id?.toString() === req.user._id.toString());
    const isDelivery = order.deliveryPartner?._id?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isSeller && !isDelivery && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, verificationCode } = req.body;
    if (!status) {
      res.status(400);
      throw new Error('Order status is required');
    }
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const isAdmin = req.user.role === 'admin';
    const isSeller =
      req.user.role === 'seller' &&
      order.items.some((i) => i.seller.toString() === req.user._id.toString());
    const isDelivery =
      req.user.role === 'delivery' &&
      order.deliveryPartner?.toString() === req.user._id.toString();

    if (!isAdmin && !isSeller && !isDelivery) {
      res.status(403);
      throw new Error('Not authorized to update this order');
    }

    if (isDelivery && status === 'delivered') {
      if (!verificationCode || verificationCode.trim() !== order.deliveryVerificationCode) {
        res.status(400);
        throw new Error('Invalid delivery verification PIN');
      }
      order.deliveredAt = new Date();
      order.paymentStatus = 'paid';
    }

    if (status === 'delivered' && !order.deliveredAt) {
      order.deliveredAt = new Date();
      order.paymentStatus = 'paid';
    }

    if (status === 'returned' && order.status !== 'returned') {
      // Restore stock on completed return
      for (const item of order.items) {
        await adjustProductStock({
          productId: item.product,
          variantSku: item.variantSku,
          quantityChange: item.quantity,
          type: 'return',
          performedBy: req.user._id,
          referenceId: order.orderNumber,
          note: `Returned from order ${order.orderNumber}`
        });
      }
      order.returnStatus = 'completed';
      order.paymentStatus = 'refunded';
    }

    order.status = status;
    order.statusHistory.push({
      status,
      note: note || `Status updated to ${status.replace(/_/g, ' ')}`,
      updatedBy: req.user._id
    });

    await order.save();

    await createNotification({
      user: order.customer,
      title: `Order ${order.orderNumber} Updated`,
      message: `Your order status is now "${status.replace(/_/g, ' ')}".`,
      type: 'order',
      link: `/orders/${order._id}`
    });

    const populated = await Order.findById(order._id)
      .populate('customer', 'name email phone')
      .populate('deliveryPartner', 'name phone deliveryProfile');

    res.json({ success: true, message: 'Order status updated', data: populated });
  } catch (error) {
    next(error);
  }
};

export const assignDeliveryPartner = async (req, res, next) => {
  try {
    const { deliveryPartnerId } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const partner = await User.findOne({ _id: deliveryPartnerId, role: 'delivery' });
    if (!partner) {
      res.status(404);
      throw new Error('Delivery partner not found');
    }

    order.deliveryPartner = partner._id;
    if (!order.deliveryVerificationCode) {
      order.deliveryVerificationCode = generateOtp();
    }
    order.statusHistory.push({
      status: order.status,
      note: `Assigned to delivery partner ${partner.name}`,
      updatedBy: req.user._id
    });
    await order.save();

    await createNotification({
      user: partner._id,
      title: 'New Delivery Assigned',
      message: `Order ${order.orderNumber} has been assigned to you for delivery to ${order.shippingAddress.city}.`,
      type: 'delivery',
      link: '/delivery/dashboard'
    });

    const populated = await Order.findById(order._id)
      .populate('customer', 'name email phone')
      .populate('deliveryPartner', 'name phone deliveryProfile');

    res.json({ success: true, message: 'Delivery partner assigned', data: populated });
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (
      req.user.role !== 'admin' &&
      order.customer.toString() !== req.user._id.toString()
    ) {
      res.status(403);
      throw new Error('Not authorized to cancel this order');
    }

    if (!['placed', 'confirmed', 'packed'].includes(order.status)) {
      res.status(400);
      throw new Error('Order cannot be cancelled after shipping');
    }

    for (const item of order.items) {
      await adjustProductStock({
        productId: item.product,
        variantSku: item.variantSku,
        quantityChange: item.quantity,
        type: 'return',
        performedBy: req.user._id,
        referenceId: order.orderNumber,
        note: `Restored from cancelled order ${order.orderNumber}`
      });
    }

    order.status = 'cancelled';
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
    }
    order.statusHistory.push({
      status: 'cancelled',
      note: req.body.reason || 'Order cancelled',
      updatedBy: req.user._id
    });

    await order.save();
    res.json({ success: true, message: 'Order cancelled and stock restored', data: order });
  } catch (error) {
    next(error);
  }
};

export const requestReturn = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (order.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized');
    }

    if (order.status !== 'delivered') {
      res.status(400);
      throw new Error('Only delivered orders can be requested for return');
    }

    order.status = 'return_requested';
    order.returnStatus = 'requested';
    order.returnReason = reason || 'Customer requested return';
    order.statusHistory.push({
      status: 'return_requested',
      note: order.returnReason,
      updatedBy: req.user._id
    });

    await order.save();

    const sellerIds = [...new Set(order.items.map((i) => i.seller.toString()))];
    for (const sellerId of sellerIds) {
      await createNotification({
        user: sellerId,
        title: 'Return Request Received',
        message: `Return requested for order ${order.orderNumber}: ${order.returnReason}`,
        type: 'order',
        link: '/seller/orders'
      });
    }

    res.json({ success: true, message: 'Return requested', data: order });
  } catch (error) {
    next(error);
  }
};

export const handleReturnDecision = async (req, res, next) => {
  try {
    const { decision, note } = req.body; // 'approved' | 'rejected' | 'picked_up' | 'completed'
    const allowedDecisions = ['approved', 'rejected', 'picked_up', 'completed'];
    if (!decision || !allowedDecisions.includes(decision)) {
      res.status(400);
      throw new Error(`Invalid return decision. Must be one of: ${allowedDecisions.join(', ')}`);
    }
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const isAllowed =
      req.user.role === 'admin' ||
      (req.user.role === 'seller' && order.items.some((i) => i.seller.toString() === req.user._id.toString())) ||
      (req.user.role === 'delivery' && order.deliveryPartner?.toString() === req.user._id.toString());

    if (!isAllowed) {
      res.status(403);
      throw new Error('Not authorized to process this return');
    }

    order.returnStatus = decision;

    if (decision === 'approved') {
      order.status = 'return_approved';
    } else if (decision === 'rejected') {
      order.status = 'delivered';
    } else if (decision === 'completed' && order.status !== 'returned') {
      order.status = 'returned';
      order.paymentStatus = 'refunded';
      for (const item of order.items) {
        await adjustProductStock({
          productId: item.product,
          variantSku: item.variantSku,
          quantityChange: item.quantity,
          type: 'return',
          performedBy: req.user._id,
          referenceId: order.orderNumber,
          note: `Return completed for order ${order.orderNumber}`
        });
      }
    }

    order.statusHistory.push({
      status: order.status,
      note: note || `Return ${decision}`,
      updatedBy: req.user._id
    });

    await order.save();

    await createNotification({
      user: order.customer,
      title: `Return ${decision.toUpperCase()}`,
      message: `Your return request for order ${order.orderNumber} is now ${decision.replace(/_/g, ' ')}.`,
      type: 'order',
      link: `/orders/${order._id}`
    });

    res.json({ success: true, message: `Return ${decision}`, data: order });
  } catch (error) {
    next(error);
  }
};
