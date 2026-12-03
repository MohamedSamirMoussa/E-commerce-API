import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Types } from 'mongoose';

import { UserRepository } from '../../DB/Repositories/user.repository';
import { TokenService } from '../Service/token.service';

export type ResetPasswordPayload = {
  id: string;
  jti: string;
  purpose: 'reset_password';
};

@Injectable()
export class ResetPasswordGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers.authorization;

    if (typeof token !== 'string' || !token.trim()) {
      throw new UnauthorizedException('Reset token is required');
    }

    const { user, decode } = await this.tokenService.decodeResetToken(
      token.trim(),
    );

    request.loggedUser = {
      user,
      reset_password: decode,
    };

    return true;
  }
}
