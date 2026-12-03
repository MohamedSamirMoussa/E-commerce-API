import { Module } from '@nestjs/common';
import { BrandController } from './brand.controller';
import { BrandService } from './brand.service';
import {
  BrandModel,
  BrandRepository,
} from '../../DB';


@Module({
  imports: [BrandModel],
  controllers: [BrandController],
  providers: [
    BrandService,
    BrandRepository,
  ],
  exports: [],
})
export class BrandModule {}
