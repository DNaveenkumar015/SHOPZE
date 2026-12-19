import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import app from '../app.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import StockLog from '../models/StockLog.js';
import Cart from '../models/Cart.js';
import Notification from '../models/Notification.js';

dotenv.config();

const TEST_URI = process.env.MONGO_URI_TEST || 'mongodb://localhost:27017/shopez_test';

describe('ShopEZ REST API Integration Suite', () => {
  let adminToken;
  let sellerToken;
  let customerToken;
  let deliveryToken;
  let sellerId;
  let deliveryId;
  let categoryId;
  let productId;
  let orderId;
  let verificationCode;

  before(async () => {
    await mongoose.connect(TEST_URI);
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      StockLog.deleteMany({}),
      Cart.deleteMany({}),
      Notification.deleteMany({})
    ]);

    const admin = await User.create({
      name: 'Test Admin',
      email: 'admin.test@shopez.com',
      password: 'password123',
      role: 'admin'
    });
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin.test@shopez.com',
      password: 'password123'
    });
    adminToken = loginRes.body.data.token;
    assert.ok(admin._id);
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('Registers customer, seller, and delivery partner with role-based JWTs', async () => {
    const custRes = await request(app).post('/api/auth/register').send({
      name: 'Test Customer',
      email: 'cust.test@shopez.com',
      password: 'password123',
      role: 'customer'
    });
    assert.equal(custRes.status, 201);
    customerToken = custRes.body.data.token;

    const selRes = await request(app).post('/api/auth/register').send({
      name: 'Test Seller',
      email: 'seller.test@shopez.com',
      password: 'password123',
      role: 'seller',
      storeName: 'Test Tech Store'
    });
    assert.equal(selRes.status, 201);
    sellerToken = selRes.body.data.token;
    sellerId = selRes.body.data._id;

    const delRes = await request(app).post('/api/auth/register').send({
      name: 'Test Delivery',
      email: 'delivery.test@shopez.com',
      password: 'password123',
      role: 'delivery'
    });
    assert.equal(delRes.status, 201);
    deliveryToken = delRes.body.data.token;
    deliveryId = delRes.body.data._id;
  });

  it('Enforces RBAC and approves seller via Admin', async () => {
    const forbiddenRes = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(forbiddenRes.status, 403);

    const approveRes = await request(app)
      .put(`/api/admin/sellers/${sellerId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ approvalStatus: 'approved', commissionRate: 10 });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.sellerProfile.approvalStatus, 'approved');
  });

  it('Creates category and product with initial stock log', async () => {
    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Gadgets', description: 'Electronic gadgets' });
    assert.equal(catRes.status, 201);
    categoryId = catRes.body.data._id;

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        name: 'Wireless Mouse',
        sku: 'TST-MSE-01',
        description: 'Ergonomic mouse',
        category: categoryId,
        price: 1200,
        stock: 10,
        reorderPoint: 8
      });
    assert.equal(prodRes.status, 201);
    productId = prodRes.body.data._id;

    const logsRes = await request(app)
      .get('/api/inventory/logs')
      .set('Authorization', `Bearer ${sellerToken}`);
    assert.equal(logsRes.status, 200);
    assert.equal(logsRes.body.data.length, 1);
    assert.equal(logsRes.body.data[0].type, 'initial');
  });

  it('Adds to cart, places order, deducts stock, and completes verified delivery', async () => {
    const cartRes = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId, quantity: 3 });
    assert.equal(cartRes.status, 200);
    assert.equal(cartRes.body.data.items.length, 1);

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        paymentMethod: 'upi',
        shippingAddress: {
          fullName: 'Test Customer',
          phone: '9999999999',
          street: '123 Main St',
          city: 'Bengaluru',
          state: 'KA',
          postalCode: '560001'
        }
      });
    assert.equal(orderRes.status, 201);
    orderId = orderRes.body.data._id;
    verificationCode = orderRes.body.data.deliveryVerificationCode;

    // Stock should now be 7 (<= reorderPoint 8)
    const invRes = await request(app)
      .get('/api/inventory?lowStockOnly=true')
      .set('Authorization', `Bearer ${sellerToken}`);
    assert.equal(invRes.status, 200);
    assert.equal(invRes.body.data.products[0].stock, 7);

    // Admin assigns delivery partner
    const assignRes = await request(app)
      .put(`/api/orders/${orderId}/assign-delivery`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ deliveryPartnerId: deliveryId });
    assert.equal(assignRes.status, 200);

    // Wrong PIN fails
    const badVerify = await request(app)
      .put(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${deliveryToken}`)
      .send({ status: 'delivered', verificationCode: '000000' });
    assert.equal(badVerify.status, 400);

    // Correct PIN succeeds
    const goodVerify = await request(app)
      .put(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${deliveryToken}`)
      .send({ status: 'delivered', verificationCode });
    assert.equal(goodVerify.status, 200);
    assert.equal(goodVerify.body.data.status, 'delivered');
  });

  it('Returns seller and admin analytics aggregations', async () => {
    const sellerAnalytics = await request(app)
      .get('/api/analytics/seller')
      .set('Authorization', `Bearer ${sellerToken}`);
    assert.equal(sellerAnalytics.status, 200);
    assert.equal(sellerAnalytics.body.data.kpis.unitsSold, 3);

    const adminAnalytics = await request(app)
      .get('/api/analytics/admin')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminAnalytics.status, 200);
    assert.equal(adminAnalytics.body.data.kpis.totalOrders, 1);
  });
});
