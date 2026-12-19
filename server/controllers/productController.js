import Product from '../models/Product.js';
import StockLog from '../models/StockLog.js';

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      brand,
      seller,
      minPrice,
      maxPrice,
      inStock,
      featured,
      includeInactive,
      sort = 'newest',
      page = 1,
      limit = 12
    } = req.query;

    const filter = {};
    if (includeInactive !== 'true') {
      filter.isActive = true;
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { brand: regex }, { sku: regex }, { tags: regex }];
    }

    if (category) filter.category = category;
    if (brand) filter.brand = new RegExp(brand, 'i');
    if (seller) filter.seller = seller;
    if (featured === 'true') filter.isFeatured = true;
    if (inStock === 'true') filter.stock = { $gt: 0 };

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== '' && minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== '' && maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { ratingsAverage: -1 },
      popular: { totalSold: -1 }
    };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .populate('seller', 'name sellerProfile.storeName')
        .sort(sortMap[sort] || sortMap.newest)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: products,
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

export const getProductById = async (req, res, next) => {
  try {
    const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: req.params.id }
      : { slug: req.params.id };

    const product = await Product.findOne(query)
      .populate('category', 'name slug')
      .populate('seller', 'name email sellerProfile.storeName sellerProfile.description');

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    if (req.user.role === 'seller' && req.user.sellerProfile?.approvalStatus !== 'approved') {
      res.status(403);
      throw new Error('Your seller account must be approved by an administrator before adding products.');
    }

    const {
      name,
      sku,
      description,
      brand,
      category,
      price,
      compareAtPrice,
      images,
      stock,
      reorderPoint,
      variants,
      specifications,
      isFeatured,
      tags
    } = req.body;

    if (!name || !sku || !description || !category || price === undefined) {
      res.status(400);
      throw new Error('Name, SKU, description, category, and price are required');
    }

    const slug = `${slugify(name)}-${Date.now().toString().slice(-4)}`;
    const parsedStock = Math.max(0, Number(stock || 0));

    const product = await Product.create({
      name,
      slug,
      sku: sku.toUpperCase(),
      description,
      brand: brand || 'ShopEZ',
      category,
      seller: req.user.role === 'admin' && req.body.seller ? req.body.seller : req.user._id,
      price: Number(price),
      compareAtPrice: Number(compareAtPrice || 0),
      images: Array.isArray(images) && images.length > 0 ? images : [],
      stock: parsedStock,
      reorderPoint: Number(reorderPoint ?? 10),
      variants: Array.isArray(variants) ? variants : [],
      specifications: Array.isArray(specifications) ? specifications : [],
      isFeatured: Boolean(isFeatured),
      tags: Array.isArray(tags) ? tags : []
    });

    await StockLog.create({
      product: product._id,
      seller: product.seller,
      performedBy: req.user._id,
      type: 'initial',
      quantityChange: parsedStock,
      previousStock: 0,
      newStock: parsedStock,
      note: 'Initial product creation stock'
    });

    const populated = await Product.findById(product._id)
      .populate('category', 'name slug')
      .populate('seller', 'name sellerProfile.storeName');

    res.status(201).json({ success: true, message: 'Product created', data: populated });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to edit this product');
    }

    const previousStock = product.stock;
    const updatableFields = [
      'name',
      'description',
      'brand',
      'category',
      'price',
      'compareAtPrice',
      'images',
      'reorderPoint',
      'variants',
      'specifications',
      'isActive',
      'isFeatured',
      'tags'
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    if (req.body.stock !== undefined && Number(req.body.stock) !== previousStock) {
      const nextStock = Math.max(0, Number(req.body.stock));
      product.stock = nextStock;
      await StockLog.create({
        product: product._id,
        seller: product.seller,
        performedBy: req.user._id,
        type: 'adjustment',
        quantityChange: nextStock - previousStock,
        previousStock,
        newStock: nextStock,
        note: 'Updated via product editor'
      });
    }

    await product.save();
    const populated = await Product.findById(product._id)
      .populate('category', 'name slug')
      .populate('seller', 'name sellerProfile.storeName');

    res.json({ success: true, message: 'Product updated', data: populated });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this product');
    }

    await Product.findByIdAndDelete(product._id);
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

export const addProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (!rating || !comment) {
      res.status(400);
      throw new Error('Rating and comment are required');
    }

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      alreadyReviewed.rating = Number(rating);
      alreadyReviewed.comment = comment;
    } else {
      product.reviews.push({
        user: req.user._id,
        name: req.user.name,
        rating: Number(rating),
        comment
      });
    }

    product.ratingsCount = product.reviews.length;
    product.ratingsAverage =
      Math.round(
        (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length) * 10
      ) / 10;

    await product.save();
    res.status(201).json({ success: true, message: 'Review saved', data: product });
  } catch (error) {
    next(error);
  }
};
