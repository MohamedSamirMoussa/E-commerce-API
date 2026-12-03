import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserModel, UserRepository } from '../../DB';
import { AuthModule } from '../Auth/auth.module';

@Module({
  imports: [UserModel, AuthModule],
  controllers: [UserController],
  providers: [UserService, UserRepository],
})
export class UserModule {}
