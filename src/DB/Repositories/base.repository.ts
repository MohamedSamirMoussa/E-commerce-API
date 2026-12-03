import { Injectable } from '@nestjs/common';
import {
  Model,
  MongooseOptions,
  MongooseUpdateQueryOptions,
  QueryOptions,
  UpdateOneModel,
  UpdateQuery,
} from 'mongoose';

@Injectable()
export class BaseRepository<T> {
  constructor(private readonly model: Model<T>) {}

  async create(data: Partial<T>): Promise<T> {
    return this.model.create(data);
  }

  async findAll(filter?: Partial<T>, options?: MongooseOptions): Promise<T[]> {
    return this.model.find(filter, null, options);
  }

  async findOne(
    filter: Partial<T>,
    options?: QueryOptions<T>,
  ): Promise<T | null> {
    return this.model.findOne(filter, null, options);
  }

  async updateOne(
    filter: Partial<T>,
    update: UpdateQuery<T>,
    options?: MongooseUpdateQueryOptions<T>,
  ) {
    return this.model.updateOne(filter, update, options);
  }

  async findOneAndUpdate(
    filter: Partial<T>,
    update: UpdateQuery<T>,
    options?: MongooseUpdateQueryOptions<T>,
  ): Promise<T | null> {
    return this.model.findOneAndUpdate(filter, update, options);
  }

  async findOneAndDelete(
    filter: Partial<T>,
    options?: MongooseOptions,
  ): Promise<T | null> {
    return this.model.findOneAndDelete(filter, options);
  }

  async count(filter?: Partial<T>): Promise<number> {
    return this.model.countDocuments(filter);
  }
}
