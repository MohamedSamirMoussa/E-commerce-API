import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TokenModel, TokenRepository, UserModel } from '../../DB';
import { UserRepository } from '../../DB/Repositories/user.repository';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TokenService } from '../../Common/Service/token.service';
import { JwtService } from '@nestjs/jwt';
import { LoggerMiddleware } from '../../Common';

@Module({
  exports: [],
  imports: [],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
