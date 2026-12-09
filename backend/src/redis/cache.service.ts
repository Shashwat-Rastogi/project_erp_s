import { Inject, Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constants';

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);
  private hadOutage = false;

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {
    if (typeof this.redis.on === 'function') {
      this.redis.on('error', () => {
        this.hadOutage = true;
      });
      this.redis.on('close', () => {
        this.hadOutage = true;
      });
      this.redis.on('ready', () => {
        if (this.hadOutage) {
          this.hadOutage = false;
          void this.flushCachePrefix('erp:cache:*');
        }
      });
    }
  }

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
      this.hadOutage = true;
      this.logger.warn(
        `Redis cache read failed for ${key}: ${err instanceof Error ? err.message : String(err)}`,
      );
      return loader();
    }

    const fresh = await loader();
    try {
      await this.redis.set(key, JSON.stringify(fresh), 'EX', ttlSeconds);
    } catch (err) {
      this.hadOutage = true;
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
      this.hadOutage = true;
      this.logger.warn(
        `Redis cache delete failed for ${key}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  /**
   * Flush cached academic entries on Redis reconnect so mutations made during
   * an outage never leave stale data in Redis.
   */
  async flushCachePrefix(pattern = 'erp:cache:*'): Promise<number> {
    let cursor = '0';
    let deleted = 0;
    try {
      do {
        const [nextCursor, keys] = await this.redis.scan(
          cursor,
          'MATCH',
          pattern,
          'COUNT',
          100,
        );
        cursor = nextCursor;
        if (keys.length > 0) {
          deleted += await this.redis.del(...keys);
        }
      } while (cursor !== '0');
      if (deleted > 0) {
        this.logger.log(
          `Flushed ${deleted} cached key(s) matching ${pattern} after Redis recovery`,
        );
      }
    } catch (err) {
      this.logger.warn(
        `Failed to flush ${pattern} on Redis recovery: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
    return deleted;
  }
}
