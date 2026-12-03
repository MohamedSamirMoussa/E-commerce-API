import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { Cart, CartDocument, Category, CategoryDocument } from '../Models';
import { InjectModel } from '@nestjs/mongoose';
import {
  Model,
  mongo,
  ProjectionType,
  QueryFilter,
  QueryOptions,
  Types,
} from 'mongoose';

@Injectable()
export class CartRepository extends BaseRepository<CartDocument> {
  constructor(
    @InjectModel(Cart.name)
    private readonly cartModel: Model<CartDocument>,
  ) {
    super(cartModel);
  }

  async ensureCart(userId: Types.ObjectId) {
    try {
      await this.cartModel.updateOne(
        { userId },
        {
          $setOnInsert: { items: [] },
        },
        { upsert: true },
      );
    } catch (error) {
      if (error instanceof mongo.MongoServerError && error.code === 11000)
        return;

      throw error;
    }
  }

  addItemIfMissing(
    userId: Types.ObjectId,
    productId: Types.ObjectId,
    quantity: number,
  ) {
    return this.cartModel
      .findOneAndUpdate(
        {
          userId,
          'items.productId': { $ne: productId },
        },
        {
          $push: {
            items: { productId, quantity },
          },
        },
        { returnDocument: 'after' },
      )
      .populate({
        path: 'items.productId',
        select: 'title slug price stock images',
      })
      .exec();
  }

  increaseItemQuantity(
    userId: Types.ObjectId,
    productId: Types.ObjectId,
    quantity: number,
    stock: number,
  ) {
    return this.cartModel
      .findOneAndUpdate(
        {
          userId,
          items: {
            $elemMatch: {
              productId,
              quantity: { $lte: stock - quantity },
            },
          },
        },
        {
          $inc: { 'items.$.quantity': quantity },
        },
        { returnDocument: 'after' },
      )
      .populate({
        path: 'items.productId',
        select: 'title slug price stock images',
      })
      .exec();
  }
}
