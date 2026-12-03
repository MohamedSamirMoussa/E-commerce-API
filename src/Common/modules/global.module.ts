import { Global, Module } from '@nestjs/common';
import {
  BrandModel,
  BrandRepository,
  CategoryModel,
  CateGoryRepository,
  ProductModel,
  ProductRepository,
  TokenModel,
  TokenRepository,
  UserModel,
  UserRepository,
} from '../../DB';
import { JwtService } from '@nestjs/jwt';
import { CloudinaryService, TokenService } from '../Service';

@Global()
@Module({
  imports: [UserModel, TokenModel, BrandModel, CategoryModel, ProductModel],
  exports: [
    UserRepository,
    JwtService,
    TokenRepository,
    TokenService,
    TokenModel,
    UserModel,
    CloudinaryService,
    BrandRepository,
    CateGoryRepository,
    ProductRepository,
  ],
  controllers: [],
  providers: [
    UserRepository,
    JwtService,
    TokenRepository,
    TokenService,
    CloudinaryService,
    BrandRepository,
    CateGoryRepository,
    ProductRepository
  ],
})
export class GlobalModule {}
