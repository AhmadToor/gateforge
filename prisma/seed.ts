import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import * as argon2 from 'argon2';
import { createHash } from 'crypto';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
async function hashPassword(plainPassword: string): Promise<string> {
  return await argon2.hash(plainPassword, {
    type: argon2.argon2id,
    memoryCost: 65536, // 64 MiB
    timeCost: 3,       // 3 iterations
    parallelism: 4,    // 4 threads
  });
}

const IDS = {
  admins: {
    superAdmin: '11111111-1111-4111-8111-111111111101',
    opsAdmin: '11111111-1111-4111-8111-111111111102',
  },
  upstreams: {
    users: '22222222-2222-4222-8222-222222222201',
    billing: '22222222-2222-4222-8222-222222222202',
  },
  routes: {
    getUsers: '33333333-3333-4333-8333-333333333301',
    createInvoice: '33333333-3333-4333-8333-333333333302',
    legacyExport: '33333333-3333-4333-8333-333333333303',
  },
  clients: {
    webApp: '44444444-4444-4444-8444-444444444401',
    partnerSync: '44444444-4444-4444-8444-444444444402',
  },
  keys: {
    webLive: '55555555-5555-4555-8555-555555555501',
    webRevoked: '55555555-5555-4555-8555-555555555502',
    partnerLive: '55555555-5555-4555-8555-555555555503',
  },
  policies: {
    webPolicy: '66666666-6666-4666-8666-666666666601',
    partnerPolicy: '66666666-6666-4666-8666-666666666602',
  },
  logs: {
    log1: '77777777-7777-4777-8777-777777777701',
    log2: '77777777-7777-4777-8777-777777777702',
    log3: '77777777-7777-4777-8777-777777777703',
  },
};

async function main() {
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  await Promise.all([
    prisma.admin.upsert({
      where: { email: 'admin@gateway.local' },
      update: { role: 'SUPER_ADMIN' },
      create: {
        id: IDS.admins.superAdmin,
        email: 'admin@gateway.local',
        passwordHash: await hashPassword('ChangeMe_SuperAdmin!123'),
        role: 'SUPER_ADMIN',
        isActive: true,
      },
    }),
    prisma.admin.upsert({
      where: { email: 'ops@gateway.local' },
      update: { role: 'OPS_READONLY' },
      create: {
        id: IDS.admins.opsAdmin,
        email: 'ops@gateway.local',
        passwordHash: await hashPassword('ChangeMe_Ops!123'),
        role: 'OPS_READONLY',
      },
    }),
  ]);

  // 2. Upstream Services
  await Promise.all([
    prisma.upstreamService.upsert({
      where: { id: IDS.upstreams.users },
      update: { baseUrl: 'http://users-service.internal:4001', isActive: true, timeoutMs: 3000 },
      create: {
        id: IDS.upstreams.users,
        name: 'Users Service',
        baseUrl: 'http://users-service.internal:4001',
        isActive: true,
        timeoutMs: 3000,
      },
    }),
    prisma.upstreamService.upsert({
      where: { id: IDS.upstreams.billing },
      update: { baseUrl: 'http://billing-service.internal:4002', isActive: true, timeoutMs: 5000 },
      create: {
        id: IDS.upstreams.billing,
        name: 'Billing Service',
        baseUrl: 'http://billing-service.internal:4002',
        isActive: true,
        timeoutMs: 5000,
      },
    }),
  ]);

  // 3. Gateway Routes
  await Promise.all([
    prisma.gatewayRoute.upsert({
      where: { id: IDS.routes.getUsers },
      update: { isActive: true },
      create: {
        id: IDS.routes.getUsers,
        upstreamId: IDS.upstreams.users,
        name: 'List Users',
        pathPattern: '/v1/users',
        httpMethod: 'GET',
        isActive: true,
      },
    }),
    prisma.gatewayRoute.upsert({
      where: { id: IDS.routes.createInvoice },
      update: { isActive: true },
      create: {
        id: IDS.routes.createInvoice,
        upstreamId: IDS.upstreams.billing,
        name: 'Create Invoice',
        pathPattern: '/v1/invoices',
        httpMethod: 'POST',
        isActive: true,
      },
    }),
    prisma.gatewayRoute.upsert({
      where: { id: IDS.routes.legacyExport },
      update: { isActive: false },
      create: {
        id: IDS.routes.legacyExport,
        upstreamId: IDS.upstreams.billing,
        name: 'Legacy CSV Export',
        pathPattern: '/v1/invoices/export',
        httpMethod: 'GET',
        isActive: false,
      },
    }),
  ]);

  // 4. API Clients
  await Promise.all([
    prisma.apiClient.upsert({
      where: { id: IDS.clients.webApp },
      update: { isActive: true },
      create: {
        id: IDS.clients.webApp,
        name: 'Web Dashboard',
        description: 'Internal frontend client calling gateway APIs',
        isActive: true,
      },
    }),
    prisma.apiClient.upsert({
      where: { id: IDS.clients.partnerSync },
      update: { isActive: true },
      create: {
        id: IDS.clients.partnerSync,
        name: 'Partner ERP Sync',
        description: 'External partner integration for invoice webhooks and reads',
        isActive: true,
      },
    }),
  ]);

  // 5. API Keys (store only hashes in DB; raw tokens are for local dev reference)
  const rawWebLiveKey = 'gw_live_web_9f8a7b6c5d4e3f2a';
  const rawWebRevokedKey = 'gw_live_web_old_revoked_0001';
  const rawPartnerLiveKey = 'gw_live_erp_1a2b3c4d5e6f7a8b';

  await Promise.all([
    prisma.apiKey.upsert({
      where: { id: IDS.keys.webLive },
      update: { lastUsedAt: twoHoursAgo },
      create: {
        id: IDS.keys.webLive,
        clientId: IDS.clients.webApp,
        keyPrefix: 'gw_live_web',
        keyHash: sha256(rawWebLiveKey),
        expiresAt: thirtyDaysFromNow,
        lastUsedAt: twoHoursAgo,
        revokedAt: null,
      },
    }),
    prisma.apiKey.upsert({
      where: { id: IDS.keys.webRevoked },
      update: { revokedAt: oneDayAgo },
      create: {
        id: IDS.keys.webRevoked,
        clientId: IDS.clients.webApp,
        keyPrefix: 'gw_live_old',
        keyHash: sha256(rawWebRevokedKey),
        expiresAt: thirtyDaysFromNow,
        lastUsedAt: oneDayAgo,
        revokedAt: oneDayAgo,
      },
    }),
    prisma.apiKey.upsert({
      where: { id: IDS.keys.partnerLive },
      update: { lastUsedAt: twoHoursAgo },
      create: {
        id: IDS.keys.partnerLive,
        clientId: IDS.clients.partnerSync,
        keyPrefix: 'gw_live_erp',
        keyHash: sha256(rawPartnerLiveKey),
        expiresAt: null,
        lastUsedAt: twoHoursAgo,
        revokedAt: null,
      },
    }),
  ]);

  // 6. Rate Limit Policies
  await Promise.all([
    prisma.rateLimitPolicy.upsert({
      where: { id: IDS.policies.webPolicy },
      update: { maxRequests: 120, windowSeconds: 60 },
      create: {
        id: IDS.policies.webPolicy,
        clientId: IDS.clients.webApp,
        maxRequests: 120,
        windowSeconds: 60,
      },
    }),
    prisma.rateLimitPolicy.upsert({
      where: { id: IDS.policies.partnerPolicy },
      update: { maxRequests: 600, windowSeconds: 3600 },
      create: {
        id: IDS.policies.partnerPolicy,
        clientId: IDS.clients.partnerSync,
        maxRequests: 600,
        windowSeconds: 3600,
      },
    }),
  ]);

  // 7. Request Logs
  await Promise.all([
    prisma.requestLog.upsert({
      where: { id: IDS.logs.log1 },
      update: {},
      create: {
        id: IDS.logs.log1,
        clientId: IDS.clients.webApp,
        routeId: IDS.routes.getUsers,
        statusCode: 200,
        latencyMs: 42,
        method: 'GET',
        requestPath: '/v1/users?page=1',
      },
    }),
    prisma.requestLog.upsert({
      where: { id: IDS.logs.log2 },
      update: {},
      create: {
        id: IDS.logs.log2,
        clientId: IDS.clients.partnerSync,
        routeId: IDS.routes.createInvoice,
        statusCode: 201,
        latencyMs: 118,
        method: 'POST',
        requestPath: '/v1/invoices',
      },
    }),
    prisma.requestLog.upsert({
      where: { id: IDS.logs.log3 },
      update: {},
      create: {
        id: IDS.logs.log3,
        clientId: IDS.clients.partnerSync,
        routeId: IDS.routes.legacyExport,
        statusCode: 404,
        latencyMs: 9,
        method: 'GET',
        requestPath: '/v1/invoices/export',
      },
    }),
  ]);

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
