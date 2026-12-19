import Product from '../models/Product.js';
import StockLog from '../models/StockLog.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

export const createNotification = async ({ user, title, message, type = 'system', link = '' }) => {
  if (!user) return null;
  return await Notification.create({ user, title, message, type, link });
};

export const notifyAdmins = async ({ title, message, type = 'system', link = '' }) => {
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  if (!admins.length) return [];
  const docs = admins.map((a) => ({ user: a._id, title, message, type, link }));
  return await Notification.insertMany(docs);
};

/**
 * Adjusts stock for a product (and optional variant SKU), writes a StockLog entry,
 * and triggers low-stock notifications when stock drops at or below reorderPoint.
 */
export const adjustProductStock = async ({
  productId,
  variantSku = '',
  quantityChange,
  type,
  performedBy,
  referenceId = '',
  note = ''
}) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new Error('Product not found');
  }

  const previousStock = product.stock;
  const newStock = previousStock + quantityChange;

  if (newStock < 0) {
    throw new Error(`Insufficient stock for ${product.name}`);
  }

  if (variantSku && product.variants?.length > 0) {
    const variant = product.variants.find((v) => v.sku === variantSku);
    if (!variant) {
      throw new Error(`Variant ${variantSku} not found for ${product.name}`);
    }
    const nextVariantStock = variant.stock + quantityChange;
    if (nextVariantStock < 0) {
      throw new Error(`Insufficient stock for ${product.name} (${variant.value})`);
    }
    variant.stock = nextVariantStock;
  }

  product.stock = newStock;
  if (type === 'sale' && quantityChange < 0) {
    product.totalSold = (product.totalSold || 0) + Math.abs(quantityChange);
  } else if ((type === 'return' || type === 'adjustment') && quantityChange > 0 && referenceId) {
    product.totalSold = Math.max(0, (product.totalSold || 0) - quantityChange);
  }

  await product.save();

  const log = await StockLog.create({
    product: product._id,
    seller: product.seller,
    performedBy,
    type,
    quantityChange,
    previousStock,
    newStock,
    referenceId,
    note
  });

  // Trigger low-stock alert if stock crossed or remains at/below reorderPoint on deduction
  if (quantityChange < 0 && newStock <= product.reorderPoint) {
    const alertTitle = newStock === 0 ? 'Out of Stock Alert' : 'Low Stock Alert';
    const alertMsg = `${product.name} (${product.sku}) has ${newStock} units remaining (reorder point: ${product.reorderPoint}).`;

    await createNotification({
      user: product.seller,
      title: alertTitle,
      message: alertMsg,
      type: 'inventory',
      link: '/seller/inventory'
    });

    await notifyAdmins({
      title: alertTitle,
      message: alertMsg,
      type: 'inventory',
      link: '/admin/inventory'
    });
  }

  return { product, log };
};
