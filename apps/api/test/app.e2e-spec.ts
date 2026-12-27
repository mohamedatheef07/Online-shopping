import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('On?Line API Integration (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns ok', async () => {
    const response = await request(app.getHttpServer()).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('GET /api/v1/categories/shops returns seeded shop categories', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/categories/shops');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const res1 = await request(app.getHttpServer()).get('/api/v1/customers/profile');
    expect(res1.status).toBe(401);

    const res2 = await request(app.getHttpServer()).get('/api/v1/admin/analytics');
    expect(res2.status).toBe(401);
  });

  it('supports customer register -> verify email -> login -> profile/address -> role isolation', async () => {
    const testEmail = `e2e_${Date.now()}@test.local`;

    const regRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: testEmail,
        password: 'TestPassword123!',
        firstName: 'E2E',
        lastName: 'Tester',
      });
    expect(regRes.status).toBe(201);
    const verifyToken = regRes.body.devEmailVerificationToken;
    expect(verifyToken).toBeTruthy();

    const verifyRes = await request(app.getHttpServer())
      .post('/api/v1/auth/verify-email')
      .send({ token: verifyToken });
    expect(verifyRes.status).toBe(200);

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: testEmail, password: 'TestPassword123!' });
    expect(loginRes.status).toBe(200);
    const cookies = loginRes.headers['set-cookie'];
    expect(cookies).toBeDefined();

    // Access customer profile & create Sri Lankan address
    const profileRes = await request(app.getHttpServer())
      .get('/api/v1/customers/profile')
      .set('Cookie', cookies);
    expect(profileRes.status).toBe(200);

    const addrRes = await request(app.getHttpServer())
      .post('/api/v1/customers/addresses')
      .set('Cookie', cookies)
      .send({
        label: 'Home',
        recipientName: 'E2E Tester',
        phone: '0771234567',
        addressLine1: '10 Galle Road',
        city: 'Colombo 03',
        district: 'Colombo',
        province: 'Western',
      });
    expect(addrRes.status).toBe(201);
    expect(addrRes.body.isDefault).toBe(true);

    // Customer must be blocked from Admin & Seller endpoints (403)
    const adminRes = await request(app.getHttpServer())
      .get('/api/v1/admin/analytics')
      .set('Cookie', cookies);
    expect(adminRes.status).toBe(403);

    // Cleanup test user
    await prisma.user.delete({ where: { email: testEmail } });
  });
});
