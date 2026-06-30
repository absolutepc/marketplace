import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Marketplace E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let buyerToken: string;
  let sellerToken: string;
  let adminToken: string;
  let categoryId: string;
  let variantId: string;
  let productId: string;
  let paymentUrl: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = app.get(PrismaService);

    const category = await prisma.category.findFirst();
    categoryId = category!.id;

    await request(app.getHttpServer())
      .post('/v1/auth/login')
      .send({ email: 'admin@marketplace.local', password: 'Admin123!' })
      .then((res) => { adminToken = res.body.accessToken; });
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers buyer', async () => {
    const email = `buyer_${Date.now()}@test.local`;
    const res = await request(app.getHttpServer())
      .post('/v1/auth/register/buyer')
      .send({ email, password: 'Test1234!', firstName: 'Test' })
      .expect(201);
    buyerToken = res.body.accessToken;
    expect(buyerToken).toBeDefined();
  });

  it('registers seller', async () => {
    const email = `seller_${Date.now()}@test.local`;
    const res = await request(app.getHttpServer())
      .post('/v1/auth/register/seller')
      .send({
        email,
        password: 'Test1234!',
        shopName: 'Test Shop',
        legalType: 'ip',
        inn: '1234567890',
      })
      .expect(201);
    sellerToken = res.body.accessToken;
    expect(res.body.requiresPayment).toBe(true);
  });

  it('seller pays registration', async () => {
    const res = await request(app.getHttpServer())
      .get('/v1/payments/seller/registration')
      .set('Authorization', `Bearer ${sellerToken}`)
      .expect(200);
    expect(res.body.paymentUrl).toBeDefined();

    const confirm = await request(app.getHttpServer())
      .get(res.body.paymentUrl.replace('http://localhost:3001', ''))
      .expect(200);
    expect(confirm.body.success).toBe(true);
  });

  it('seller creates product', async () => {
    const res = await request(app.getHttpServer())
      .post('/v1/catalog/seller/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        categoryId,
        title: 'Test Product',
        description: 'Description of test product for marketplace',
        variants: [{ sku: 'TEST-001', price: 1000, stock: 10 }],
      })
      .expect(201);
    productId = res.body.id;
    variantId = res.body.variants[0].id;
  });

  it('moderator approves product after image and submit', async () => {
    await prisma.productImage.create({
      data: { productId, url: 'http://example.com/img.jpg', sortOrder: 0 },
    });

    await request(app.getHttpServer())
      .post(`/v1/catalog/seller/products/${productId}/submit`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .expect(201);

    await request(app.getHttpServer())
      .post(`/v1/moderation/${productId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(201);
  });

  it('buyer checkout and payment', async () => {
    const checkout = await request(app.getHttpServer())
      .post('/v1/orders/checkout')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        items: [{ variantId, quantity: 1 }],
        shippingAddress: {
          city: 'Москва',
          street: 'Тестовая',
          building: '1',
          postalCode: '123456',
          recipientName: 'Test User',
          recipientPhone: '+79001234567',
        },
      })
      .expect(201);

    paymentUrl = checkout.body.paymentUrl;
    expect(checkout.body.orderId).toBeDefined();

    const confirm = await request(app.getHttpServer())
      .get(paymentUrl.replace('http://localhost:3001', ''))
      .expect(200);
    expect(confirm.body.success).toBe(true);
  });

  it('health check', () => {
    return request(app.getHttpServer()).get('/v1/health').expect(200);
  });
});
