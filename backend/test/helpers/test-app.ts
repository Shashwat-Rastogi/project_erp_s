import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { PrismaService } from '../../src/prisma/prisma.service';
import { REDIS_CLIENT } from '../../src/redis/redis.module';
import Redis from 'ioredis';

export async function createSecurityTestApp(): Promise<{
  app: INestApplication;
  prisma: PrismaService;
  redis: Redis;
}> {
  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  })
    // Allow rapid automated security test bursts without triggering 429 rate limits.
    .overrideGuard(ThrottlerGuard)
    .useValue({ canActivate: () => true })
    .compile();

  const app = moduleFixture.createNestApplication();
  configureApp(app, { sessionPrefix: 'erp:test:sess:' });
  await app.init();

  const prisma = app.get(PrismaService);
  const redis = app.get<Redis>(REDIS_CLIENT);
  return { app, prisma, redis };
}
