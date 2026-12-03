import {
  applyDecorators,
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '../Guards/auth.guard';
import { RoleGuard } from '../Guards/role.guard';

export const AuthUser = createParamDecorator(
  (data: 'user' | 'reset_password' | 'verifiedData' | undefined, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();
    const loggedUser = request.loggedUser;

    const value = data ? loggedUser?.[data] : loggedUser?.user;

    if (!value) {
      throw new UnauthorizedException(
        'Required authentication data is missing',
      );
    }

    return value;
  },
);

export const Roles = (roles: string[]) => SetMetadata('roles', roles);

export function Auth(roles: string[]) {
  return applyDecorators(UseGuards(AuthGuard, RoleGuard), Roles(roles));
}
