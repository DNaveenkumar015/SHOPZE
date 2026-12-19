import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate(
      'items.product',
      'name price stock images sku variants isActive'
    );
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, variantSku = '' } = req.body;
    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      res.status(404);
      throw new Error('Product not found or unavailable');
    }

    let unitPrice = product.price;
    let availableStock = product.stock;
    let variantLabel = '';

    if (variantSku && product.variants?.length > 0) {
      const variant = product.variants.find((v) => v.sku === variantSku);
      if (!variant) {
        res.status(400);
        throw new Error('Selected product variant does not exist');
      }
      unitPrice = variant.price;
      availableStock = variant.stock;
      variantLabel = `${variant.name}: ${variant.value}`;
    }

    if (availableStock < qty) {
      res.status(400);
      throw new Error(`Only ${availableStock} units available in stock`);
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIdx = cart.items.findIndex(
      (item) => item.product.toString() === productId && (item.variantSku || '') === (variantSku || '')
    );

    if (existingIdx > -1) {
      const newQty = cart.items[existingIdx].quantity + qty;
      if (newQty > availableStock) {
        res.status(400);
        throw new Error(`Cannot exceed available stock (${availableStock})`);
      }
      cart.items[existingIdx].quantity = newQty;
      cart.items[existingIdx].price = unitPrice;
    } else {
      cart.items.push({
        product: product._id,
        variantSku,
        variantLabel,
        name: product.name,
        price: unitPrice,
        image: product.images?.[0] || '',
        quantity: qty
      });
    }

    await cart.save();
    const populated = await Cart.findById(cart._id).populate(
      'items.product',
      'name price stock images sku variants isActive'
    );

    res.json({ success: true, message: 'Added to cart', data: populated });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const qty = Number(quantity);
    if (Number.isNaN(qty)) {
      res.status(400);
      throw new Error('Quantity must be a valid number');
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    const item = cart.items.id(itemId);
    if (!item) {
      res.status(404);
      throw new Error('Cart item not found');
    }

    if (qty <= 0) {
      cart.items = cart.items.filter((i) => i._id.toString() !== itemId);
    } else {
      const product = await Product.findById(item.product);
      const maxStock = item.variantSku
        ? product?.variants?.find((v) => v.sku === item.variantSku)?.stock ?? 0
        : product?.stock ?? 0;

      if (qty > maxStock) {
        res.status(400);
        throw new Error(`Only ${maxStock} units available`);
      }
      item.quantity = qty;
    }

    await cart.save();
    const populated = await Cart.findById(cart._id).populate(
      'items.product',
      'name price stock images sku variants isActive'
    );
    res.json({ success: true, message: 'Cart updated', data: populated });
  } catch (error) {
    next(error);
  }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }
    cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
    await cart.save();

    const populated = await Cart.findById(cart._id).populate(
      'items.product',
      'name price stock images sku variants isActive'
    );
    res.json({ success: true, message: 'Item removed from cart', data: populated });
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [] },
      { new: true }
    );
    res.json({ success: true, message: 'Cart cleared', data: cart || { items: [] } });
  } catch (error) {
    next(error);
  }
};
