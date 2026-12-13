import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const sessionUser = request.session?.user;
    if (!sessionUser?.userId) {
      throw new UnauthorizedException('Authentication required');
    }

    const dbUser = await this.prisma.user.findUnique({
      where: { id: sessionUser.userId },
      select: { isActive: true },
    });

    if (!dbUser || !dbUser.isActive) {
      await new Promise<void>((resolve) => {
        if (typeof request.session?.destroy === 'function') {
          request.session.destroy(() => resolve());
        } else {
          resolve();
        }
      });
      throw new UnauthorizedException('Account is inactive');
    }

    return true;
  }
}
