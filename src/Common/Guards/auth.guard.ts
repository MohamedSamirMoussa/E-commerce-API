import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  NotAcceptableException,
} from '@nestjs/common';
import { UserRepository } from '../../DB/Repositories';
import { TokenService } from '../Service/token.service';
import { TokenEnum } from '../enums';
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly userRepository: UserRepository,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const {
      headers: { authorization },
    } = request;

    if (!authorization) throw new NotAcceptableException('Unauthorized');

    const { user, decode } = await this.tokenService.decodeToken({
      authorization,
      tokenType: TokenEnum.access,
    });

    const findUser = await this.userRepository.findOne({ _id: user._id });

    if (!findUser) throw new BadRequestException('Please Sign up');

    request.loggedUser = {
      user,
      verifiedData: decode,
    };

    return true;
  }
}
