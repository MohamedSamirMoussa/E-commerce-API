import { Module } from '@nestjs/common';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { CategoryModel, CateGoryRepository } from '../../DB';

@Module({
  exports: [],
  imports: [CategoryModel],
  controllers: [CategoryController],
  providers: [CategoryService, CateGoryRepository],
})
export class CategoryModule {}
