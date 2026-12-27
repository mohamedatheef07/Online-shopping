import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

interface RateEntry {
  count: number;
  resetAt: number;
}

/**
 * Simple sliding-window in-memory rate limiter for sensitive endpoints
 * (e.g. login, register, forgot-password, reset-password).
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly store = new Map<string, RateEntry>();
  private readonly maxRequests = 20;
  private readonly windowMs = 60 * 1000; // 1 minute

  canActivate(context: ExecutionContext): boolean {
    if (process.env.NODE_ENV === 'test') {
      return true;
    }

    const req = context.switchToHttp().getRequest();
    const ip = req.ip || req.headers?.['x-forwarded-for'] || 'unknown';
    const path = req.route?.path || req.url || 'global';
    const key = `${ip}:${path}`;
    const now = Date.now();

    const entry = this.store.get(key);
    if (!entry || entry.resetAt <= now) {
      this.store.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }

    if (entry.count >= this.maxRequests) {
      throw new HttpException(
        'Too many requests. Please wait a minute and try again.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    entry.count += 1;
    return true;
  }
}
