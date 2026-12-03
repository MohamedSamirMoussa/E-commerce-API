import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(context: ExecutionContext) {
    const {
      user: { role },
    } = context.switchToHttp().getRequest().loggedUser;

    const allowedRoles = this.reflector.get('roles', context.getHandler());


    if (allowedRoles.includes(role)) {
      return true;
    }

    throw new UnauthorizedException(
      'You are not authorized to access this resource',
    );
  }
}
