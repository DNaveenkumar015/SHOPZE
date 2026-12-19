import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import StockLog from './models/StockLog.js';
import Order from './models/Order.js';
import Banner from './models/Banner.js';
import Payout from './models/Payout.js';
import Notification from './models/Notification.js';
import PlatformSetting from './models/PlatformSetting.js';
import Cart from './models/Cart.js';

dotenv.config();

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    StockLog.deleteMany({}),
    Order.deleteMany({}),
    Banner.deleteMany({}),
    Payout.deleteMany({}),
    Notification.deleteMany({}),
    PlatformSetting.deleteMany({}),
    Cart.deleteMany({})
  ]);

  await PlatformSetting.create({
    key: 'default',
    platformName: 'ShopEZ',
    defaultCommissionRate: 10,
    taxRate: 8,
    shippingFee: 49,
    freeShippingThreshold: 999,
    lowStockGlobalThreshold: 10,
    supportEmail: 'support@shopez.com',
    allowSellerAutoApprove: false,
    maintenanceMode: false
  });

  const admin = await User.create({
    name: 'Aarav Sharma',
    email: 'admin@shopez.com',
    password: 'password123',
    role: 'admin',
    phone: '+91 9876543210'
  });

  const seller1 = await User.create({
    name: 'Vikram Patel',
    email: 'seller@shopez.com',
    password: 'password123',
    role: 'seller',
    phone: '+91 9811122233',
    sellerProfile: {
      storeName: 'TechHub Electronics',
      description: 'Premium gadgets, audio gear, and smart workspace accessories.',
      gstNumber: '27AABCT1234F1Z5',
      bankAccount: 'XXXX-XXXX-4521',
      ifscCode: 'HDFC0001234',
      approvalStatus: 'approved',
      commissionRate: 10
    }
  });

  const seller2 = await User.create({
    name: 'Meera Nair',
    email: 'seller2@shopez.com',
    password: 'password123',
    role: 'seller',
    phone: '+91 9822233344',
    sellerProfile: {
      storeName: 'UrbanStyle Studio',
      description: 'Curated lifestyle essentials, apparel, and home decor.',
      gstNumber: '29AABCU5678G1Z9',
      bankAccount: 'XXXX-XXXX-8890',
      ifscCode: 'ICIC0004321',
      approvalStatus: 'approved',
      commissionRate: 12
    }
  });

  const pendingSeller = await User.create({
    name: 'Kabir Verma',
    email: 'pendingseller@shopez.com',
    password: 'password123',
    role: 'seller',
    phone: '+91 9833344455',
    sellerProfile: {
      storeName: 'FreshFit Gear',
      description: 'Activewear and home fitness equipment.',
      gstNumber: '07AABCF9999H1Z2',
      approvalStatus: 'pending',
      commissionRate: 10
    }
  });

  const delivery = await User.create({
    name: 'Rohan Das',
    email: 'delivery@shopez.com',
    password: 'password123',
    role: 'delivery',
    phone: '+91 9844455566',
    deliveryProfile: {
      vehicleType: 'Electric Scooter',
      vehicleNumber: 'KA-01-EV-4821',
      zone: 'Bengaluru Central',
      isAvailable: true
    }
  });

  const customer = await User.create({
    name: 'Ananya Gupta',
    email: 'customer@shopez.com',
    password: 'password123',
    role: 'customer',
    phone: '+91 9855566677',
    addresses: [
      {
        label: 'Home',
        fullName: 'Ananya Gupta',
        phone: '+91 9855566677',
        street: '42 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
        isDefault: true
      },
      {
        label: 'Work',
        fullName: 'Ananya Gupta',
        phone: '+91 9855566677',
        street: '18 MG Road Tech Park, Tower B',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
        country: 'India',
        isDefault: false
      }
    ]
  });

  const categories = await Category.insertMany([
    { name: 'Electronics', slug: 'electronics', description: 'Audio, smart devices, and computing gear', icon: 'Cpu' },
    { name: 'Fashion', slug: 'fashion', description: 'Modern apparel, footwear, and accessories', icon: 'Shirt' },
    { name: 'Home & Living', slug: 'home-living', description: 'Smart lighting, desk setups, and decor', icon: 'Home' },
    { name: 'Fitness & Sports', slug: 'fitness-sports', description: 'Training gear, bottles, and wearables', icon: 'Dumbbell' },
    { name: 'Accessories', slug: 'accessories', description: 'Backpacks, sleeves, cables, and everyday carry', icon: 'Briefcase' }
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  const productsData = [
    {
      name: 'AeroSound Pro ANC Headphones',
      slug: 'aerosound-pro-anc-headphones',
      sku: 'TECH-AUD-001',
      description: 'Wireless over-ear headphones with 40dB active noise cancellation, 45-hour battery life, and multipoint Bluetooth 5.3.',
      brand: 'AeroSound',
      category: catMap['electronics'],
      seller: seller1._id,
      price: 4999,
      compareAtPrice: 6999,
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'],
      stock: 28,
      reorderPoint: 10,
      variants: [
        { name: 'Color', value: 'Matte Black', sku: 'TECH-AUD-001-BLK', price: 4999, stock: 18 },
        { name: 'Color', value: 'Silver Mist', sku: 'TECH-AUD-001-SLV', price: 5199, stock: 10 }
      ],
      specifications: [
        { key: 'Battery Life', value: '45 Hours' },
        { key: 'Connectivity', value: 'Bluetooth 5.3 / USB-C' },
        { key: 'Warranty', value: '1 Year' }
      ],
      ratingsAverage: 4.8,
      ratingsCount: 2,
      reviews: [
        { user: customer._id, name: customer.name, rating: 5, comment: 'Crystal clear sound and unbeatable ANC for the price!' },
        { user: admin._id, name: 'Aarav Sharma', rating: 4.5, comment: 'Very comfortable ear cushions for long work sessions.' }
      ],
      totalSold: 34,
      isFeatured: true,
      tags: ['headphones', 'wireless', 'anc', 'audio']
    },
    {
      name: 'KeyCraft 75% Mechanical Keyboard',
      slug: 'keycraft-75-mechanical-keyboard',
      sku: 'TECH-KEY-002',
      description: 'Hot-swappable gasket-mounted mechanical keyboard with tactile switches, aluminum frame, and dual wireless modes.',
      brand: 'KeyCraft',
      category: catMap['electronics'],
      seller: seller1._id,
      price: 3799,
      compareAtPrice: 4599,
      images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'],
      stock: 6,
      reorderPoint: 10,
      variants: [
        { name: 'Switch', value: 'Tactile Brown', sku: 'TECH-KEY-002-BRN', price: 3799, stock: 4 },
        { name: 'Switch', value: 'Linear Red', sku: 'TECH-KEY-002-RED', price: 3799, stock: 2 }
      ],
      specifications: [
        { key: 'Layout', value: '75% Compact (84 Keys)' },
        { key: 'Hot-Swap', value: 'Yes (3/5-pin)' }
      ],
      ratingsAverage: 4.7,
      ratingsCount: 1,
      reviews: [{ user: customer._id, name: customer.name, rating: 5, comment: 'Thocky typing feel right out of the box.' }],
      totalSold: 42,
      isFeatured: true,
      tags: ['keyboard', 'mechanical', 'desk']
    },
    {
      name: 'PulseTrack Smart Fitness Watch',
      slug: 'pulsetrack-smart-fitness-watch',
      sku: 'TECH-WTC-003',
      description: 'AMOLED fitness smartwatch with SpO2 tracking, 14-day battery, GPS, and 5ATM water resistance.',
      brand: 'PulseTrack',
      category: catMap['electronics'],
      seller: seller1._id,
      price: 2999,
      compareAtPrice: 3999,
      images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'],
      stock: 19,
      reorderPoint: 8,
      variants: [
        { name: 'Strap', value: 'Obsidian Silicone', sku: 'TECH-WTC-003-OBS', price: 2999, stock: 12 },
        { name: 'Strap', value: 'Alpine Loop', sku: 'TECH-WTC-003-ALP', price: 3299, stock: 7 }
      ],
      specifications: [
        { key: 'Display', value: '1.43" AMOLED' },
        { key: 'Water Resistance', value: '5ATM' }
      ],
      ratingsAverage: 4.5,
      ratingsCount: 1,
      reviews: [{ user: customer._id, name: customer.name, rating: 4.5, comment: 'Accurate step counter and great screen.' }],
      totalSold: 27,
      isFeatured: true,
      tags: ['smartwatch', 'fitness', 'wearable']
    },
    {
      name: 'VoltHub 65W GaN Fast Charger',
      slug: 'volthub-65w-gan-fast-charger',
      sku: 'TECH-CHG-004',
      description: 'Ultra-compact 3-port GaN wall charger supporting USB-C PD 3.0 for laptops, tablets, and phones.',
      brand: 'VoltHub',
      category: catMap['electronics'],
      seller: seller1._id,
      price: 1499,
      compareAtPrice: 1999,
      images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80'],
      stock: 4,
      reorderPoint: 12,
      specifications: [
        { key: 'Output', value: '65W Max (2x USB-C, 1x USB-A)' }
      ],
      ratingsAverage: 4.6,
      ratingsCount: 0,
      totalSold: 58,
      isFeatured: false,
      tags: ['charger', 'gan', 'usb-c']
    },
    {
      name: 'UrbanNomad Commuter Backpack 24L',
      slug: 'urbannomad-commuter-backpack-24l',
      sku: 'ACC-BAG-005',
      description: 'Water-resistant ballistic nylon backpack with padded 16-inch laptop compartment and luggage pass-through.',
      brand: 'UrbanStyle',
      category: catMap['accessories'],
      seller: seller2._id,
      price: 2499,
      compareAtPrice: 3299,
      images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80'],
      stock: 22,
      reorderPoint: 8,
      variants: [
        { name: 'Color', value: 'Charcoal', sku: 'ACC-BAG-005-CHR', price: 2499, stock: 14 },
        { name: 'Color', value: 'Olive', sku: 'ACC-BAG-005-OLV', price: 2499, stock: 8 }
      ],
      specifications: [
        { key: 'Capacity', value: '24 Liters' },
        { key: 'Material', value: '1680D Ballistic Nylon' }
      ],
      ratingsAverage: 4.9,
      ratingsCount: 1,
      reviews: [{ user: customer._id, name: customer.name, rating: 5, comment: 'Fits my laptop, charger, and gym clothes easily.' }],
      totalSold: 31,
      isFeatured: true,
      tags: ['backpack', 'travel', 'laptop']
    },
    {
      name: 'Lumina Desk Ambient Light Bar',
      slug: 'lumina-desk-ambient-light-bar',
      sku: 'HOME-LGT-006',
      description: 'Asymmetric monitor light bar that illuminates your desk with zero screen glare and adjustable color temperature.',
      brand: 'Lumina',
      category: catMap['home-living'],
      seller: seller2._id,
      price: 1899,
      compareAtPrice: 2499,
      images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'],
      stock: 7,
      reorderPoint: 10,
      specifications: [
        { key: 'Color Temp', value: '2700K - 6500K' },
        { key: 'Power', value: 'USB-C 5V' }
      ],
      ratingsAverage: 4.4,
      ratingsCount: 0,
      totalSold: 19,
      isFeatured: false,
      tags: ['desk', 'lamp', 'workspace']
    },
    {
      name: 'Nordic Essential Linen Overshirt',
      slug: 'nordic-essential-linen-overshirt',
      sku: 'FSH-SHR-007',
      description: 'Breathable organic cotton-linen blend overshirt tailored for smart-casual layering all year round.',
      brand: 'UrbanStyle',
      category: catMap['fashion'],
      seller: seller2._id,
      price: 1799,
      compareAtPrice: 2299,
      images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80'],
      stock: 35,
      reorderPoint: 10,
      variants: [
        { name: 'Size', value: 'M', sku: 'FSH-SHR-007-M', price: 1799, stock: 15 },
        { name: 'Size', value: 'L', sku: 'FSH-SHR-007-L', price: 1799, stock: 12 },
        { name: 'Size', value: 'XL', sku: 'FSH-SHR-007-XL', price: 1799, stock: 8 }
      ],
      specifications: [{ key: 'Fabric', value: '60% Linen, 40% Organic Cotton' }],
      ratingsAverage: 4.6,
      ratingsCount: 0,
      totalSold: 25,
      isFeatured: true,
      tags: ['shirt', 'fashion', 'linen']
    },
    {
      name: 'HydroChill Insulated Flask 1L',
      slug: 'hydrochill-insulated-flask-1l',
      sku: 'FIT-BTL-008',
      description: 'Double-wall vacuum insulated stainless steel bottle that keeps beverages cold for 24h or hot for 12h.',
      brand: 'HydroChill',
      category: catMap['fitness-sports'],
      seller: seller2._id,
      price: 799,
      compareAtPrice: 1199,
      images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80'],
      stock: 0,
      reorderPoint: 15,
      specifications: [{ key: 'Capacity', value: '1000 ml' }],
      ratingsAverage: 4.7,
      ratingsCount: 0,
      totalSold: 64,
      isFeatured: false,
      tags: ['bottle', 'fitness', 'insulated']
    }
  ];

  const createdProducts = await Product.insertMany(productsData);

  // Initial stock logs
  await StockLog.insertMany(
    createdProducts.map((p) => ({
      product: p._id,
      seller: p.seller,
      performedBy: p.seller,
      type: 'initial',
      quantityChange: p.stock,
      previousStock: 0,
      newStock: p.stock,
      note: 'Initial catalog stock seeded'
    }))
  );

  // Seed customer wishlist
  customer.wishlist = [createdProducts[0]._id, createdProducts[4]._id];
  await customer.save();

  // Seed banners
  await Banner.insertMany([
    {
      title: 'Next-Gen Tech & Smart Workspace Gear',
      subtitle: 'Upgrade your everyday carry and desk setup with verified sellers and instant inventory tracking.',
      image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1400&q=80',
      ctaText: 'Explore Electronics',
      ctaLink: '/shop',
      position: 'hero',
      isActive: true,
      sortOrder: 1
    },
    {
      title: 'UrbanStyle Season Drop — Up to 30% Off',
      subtitle: 'Curated lifestyle essentials, breathable apparel, and minimalist home lighting.',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80',
      ctaText: 'Shop Collection',
      ctaLink: '/shop',
      position: 'promo',
      isActive: true,
      sortOrder: 2
    }
  ]);

  // Seed sample orders
  const order1Subtotal = 4999 + 2499;
  const order1Tax = Math.round(order1Subtotal * 0.08);
  const order1Commission = Math.round(order1Subtotal * 0.10);

  await Order.create({
    orderNumber: 'SEZ-2026-1001',
    customer: customer._id,
    items: [
      {
        product: createdProducts[0]._id,
        seller: seller1._id,
        name: createdProducts[0].name,
        sku: createdProducts[0].sku,
        variantSku: 'TECH-AUD-001-BLK',
        variantLabel: 'Color: Matte Black',
        image: createdProducts[0].images[0],
        price: 4999,
        quantity: 1,
        subtotal: 4999
      },
      {
        product: createdProducts[4]._id,
        seller: seller2._id,
        name: createdProducts[4].name,
        sku: createdProducts[4].sku,
        variantSku: 'ACC-BAG-005-CHR',
        variantLabel: 'Color: Charcoal',
        image: createdProducts[4].images[0],
        price: 2499,
        quantity: 1,
        subtotal: 2499
      }
    ],
    shippingAddress: customer.addresses[0],
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    subtotal: order1Subtotal,
    tax: order1Tax,
    shippingFee: 0,
    totalAmount: order1Subtotal + order1Tax,
    commissionAmount: order1Commission,
    sellerEarnings: order1Subtotal - order1Commission,
    status: 'delivered',
    deliveryPartner: delivery._id,
    deliveryVerificationCode: '482910',
    deliveredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    statusHistory: [
      { status: 'placed', note: 'Order placed by customer', updatedBy: customer._id, timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
      { status: 'confirmed', note: 'Confirmed by seller', updatedBy: seller1._id, timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
      { status: 'shipped', note: 'Dispatched with courier', updatedBy: seller1._id, timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
      { status: 'out_for_delivery', note: 'Assigned to Rohan Das', updatedBy: delivery._id, timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
      { status: 'delivered', note: 'Verified with OTP 482910', updatedBy: delivery._id, timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) }
    ]
  });

  const order2Subtotal = 3799;
  const order2Tax = Math.round(order2Subtotal * 0.08);
  const order2Commission = Math.round(order2Subtotal * 0.10);

  await Order.create({
    orderNumber: 'SEZ-2026-1002',
    customer: customer._id,
    items: [
      {
        product: createdProducts[1]._id,
        seller: seller1._id,
        name: createdProducts[1].name,
        sku: createdProducts[1].sku,
        variantSku: 'TECH-KEY-002-BRN',
        variantLabel: 'Switch: Tactile Brown',
        image: createdProducts[1].images[0],
        price: 3799,
        quantity: 1,
        subtotal: 3799
      }
    ],
    shippingAddress: customer.addresses[0],
    paymentMethod: 'card',
    paymentStatus: 'paid',
    subtotal: order2Subtotal,
    tax: order2Tax,
    shippingFee: 0,
    totalAmount: order2Subtotal + order2Tax,
    commissionAmount: order2Commission,
    sellerEarnings: order2Subtotal - order2Commission,
    status: 'out_for_delivery',
    deliveryPartner: delivery._id,
    deliveryVerificationCode: '739204',
    statusHistory: [
      { status: 'placed', note: 'Order placed by customer', updatedBy: customer._id, timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
      { status: 'confirmed', note: 'Seller confirmed stock', updatedBy: seller1._id, timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000) },
      { status: 'packed', note: 'Packed at TechHub warehouse', updatedBy: seller1._id, timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000) },
      { status: 'shipped', note: 'Handed to delivery partner', updatedBy: admin._id, timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000) },
      { status: 'out_for_delivery', note: 'Out for delivery in Bengaluru Central', updatedBy: delivery._id, timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) }
    ]
  });

  // Seed payout
  await Payout.create([
    {
      seller: seller1._id,
      grossAmount: 4999,
      commissionDeducted: 500,
      netAmount: 4499,
      periodLabel: 'Dec 2026 - Cycle 1',
      status: 'paid',
      referenceCode: 'PAY-TXN-90812',
      note: 'Settled via NEFT',
      processedBy: admin._id,
      processedAt: new Date()
    },
    {
      seller: seller2._id,
      grossAmount: 2499,
      commissionDeducted: 300,
      netAmount: 2199,
      periodLabel: 'Dec 2026 - Cycle 1',
      status: 'pending',
      note: 'Awaiting cycle settlement'
    }
  ]);

  // Seed notifications
  await Notification.insertMany([
    {
      user: customer._id,
      title: 'Order Out for Delivery',
      message: 'Order SEZ-2026-1002 is out for delivery! Share verification PIN 739204 with Rohan Das.',
      type: 'delivery',
      link: '/orders'
    },
    {
      user: seller1._id,
      title: 'Low Stock Alert',
      message: 'KeyCraft 75% Mechanical Keyboard (TECH-KEY-002) has 6 units remaining (reorder point: 10).',
      type: 'inventory',
      link: '/seller/inventory'
    },
    {
      user: seller2._id,
      title: 'Out of Stock Alert',
      message: 'HydroChill Insulated Flask 1L (FIT-BTL-008) is out of stock (0 units).',
      type: 'inventory',
      link: '/seller/inventory'
    },
    {
      user: admin._id,
      title: 'New Seller Application',
      message: 'FreshFit Gear (Kabir Verma) is awaiting seller approval.',
      type: 'seller',
      link: '/admin/users'
    }
  ]);

  console.log('ShopEZ database seeded successfully!');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
