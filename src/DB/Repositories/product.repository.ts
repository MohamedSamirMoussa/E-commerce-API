import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ProjectionType, QueryFilter, QueryOptions } from 'mongoose';
import { Product, ProductDocument } from '../Models';

@Injectable()
export class ProductRepository extends BaseRepository<ProductDocument> {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {
    super(productModel);
  }

  async findAllWithBrands(
    filters: QueryFilter<ProductDocument>,
    project?: ProjectionType<ProductDocument>,
    options?: QueryOptions<ProductDocument>,
  ) {
    return this.productModel.find(filters, project, options);
  }
}
