import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from '../auth.service';
import { UserRole } from '@prisma/client';

export const ROLES_KEY = 'roles';

export function Roles(...roles: UserRole[]) {
  return (target: any, key?: string, descriptor?: any) => {
    const reflector = new Reflector();
    if (descriptor) {
      Reflect.defineMetadata(ROLES_KEY, roles, descriptor.value);
      return descriptor;
    }
    Reflect.defineMetadata(ROLES_KEY, roles, target);
    return target;
  };
}

export const Public = () =>
  (target: any, key?: string, descriptor?: any) => {
    const decoratorTarget = descriptor ? descriptor.value : target;
    Reflect.defineMetadata('isPublic', true, decoratorTarget);
    return descriptor || target;
  };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    if (!token) throw new UnauthorizedException('Authentication required');

    const user = await this.authService.validateSession(token);
    if (!user) throw new UnauthorizedException('Invalid or expired session');

    request.user = user;

    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (requiredRoles && requiredRoles.length > 0) {
      if (!requiredRoles.includes(user.role)) {
        throw new ForbiddenException('You do not have permission to access this resource');
      }
    }

    return true;
  }

  private extractToken(request: any): string | null {
    // Check Authorization header: Bearer <token>
    const authHeader = request.headers?.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.slice(7);
    }
    // Check cookie
    const cookieToken = request.cookies?.['session_token'];
    if (cookieToken) return cookieToken;
    return null;
  }
}
