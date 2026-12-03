import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { Category, CategoryDocument } from '../Models';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ProjectionType, QueryFilter, QueryOptions } from 'mongoose';

@Injectable()
export class CateGoryRepository extends BaseRepository<CategoryDocument> {
  constructor(
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
  ) {
    super(categoryModel);
  }

  async findAllWithBrands(
    filters: QueryFilter<CategoryDocument>,
    project?: ProjectionType<CategoryDocument>,
    options?: QueryOptions<CategoryDocument>,
  ) {
    return this.categoryModel.find(filters, project, options);
  }
}
