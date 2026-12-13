import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

@Injectable()
export class CsrfOriginGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (SAFE_METHODS.has(request.method.toUpperCase())) {
      return true;
    }

    const allowedOrigin = new URL(
      this.configService.getOrThrow<string>('FRONTEND_ORIGIN'),
    ).origin;

    const secFetchSite = request.headers['sec-fetch-site'];
    if (secFetchSite === 'cross-site') {
      throw new ForbiddenException(
        'Cross-site state-changing request rejected',
      );
    }

    const originHeader = request.headers.origin;
    if (typeof originHeader === 'string' && originHeader.length > 0) {
      if (originHeader !== allowedOrigin) {
        throw new ForbiddenException(
          'Cross-origin state-changing request rejected',
        );
      }
      return true;
    }

    const refererHeader = request.headers.referer;
    if (typeof refererHeader === 'string' && refererHeader.length > 0) {
      try {
        const refererOrigin = new URL(refererHeader).origin;
        if (refererOrigin !== allowedOrigin) {
          throw new ForbiddenException(
            'Cross-origin state-changing request rejected',
          );
        }
        return true;
      } catch (err) {
        if (err instanceof ForbiddenException) {
          throw err;
        }
        throw new ForbiddenException('Invalid request referer');
      }
    }

    const cookieName =
      this.configService.get<string>('COOKIE_NAME') ?? 'erp.sid';
    const cookieHeader = request.headers.cookie ?? '';
    const hasSession =
      Boolean(
        (request as { session?: { user?: { userId?: string } } }).session?.user
          ?.userId,
      ) || cookieHeader.includes(`${cookieName}=`);

    if (hasSession) {
      throw new ForbiddenException(
        'Origin or Referer header required for state-changing requests',
      );
    }

    return true;
  }
}
