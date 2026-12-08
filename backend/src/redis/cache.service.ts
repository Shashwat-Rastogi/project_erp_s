import { Inject, Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constants';

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async getOrSet<T>(
    key: string,
    ttlSeconds: number,
    loader: () => Promise<T>,
  ): Promise<T> {
    try {
      const cached = await this.redis.get(key);
      if (cached !== null) {
        return JSON.parse(cached) as T;
      }
    } catch (err) {
      this.logger.warn(
        `Redis cache read failed for ${key}: ${err instanceof Error ? err.message : String(err)}`,
      );
      return loader();
    }

    const fresh = await loader();
    try {
      await this.redis.set(key, JSON.stringify(fresh), 'EX', ttlSeconds);
    } catch (err) {
      this.logger.warn(
        `Redis cache write failed for ${key}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    return fresh;
  }

  async del(key: string): Promise<void> {
    try {
      await this.redis.del(key);
    } catch (err) {
      this.logger.warn(
        `Redis cache delete failed for ${key}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }
}
