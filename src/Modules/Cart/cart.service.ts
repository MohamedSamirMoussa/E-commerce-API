import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CartDocument, CartRepository, ProductRepository } from '../../DB';
import { UserDocument } from '../../Common';
import { Types } from 'mongoose';

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productRepository: ProductRepository,
  ) {}

  async addToCart(
    productId: string,
    user: Partial<UserDocument>,
    quantity: number,
  ) {
    const userId = new Types.ObjectId(String(user._id));
    const cartId = new Types.ObjectId(String(user._id));
    const productIdObj = new Types.ObjectId(String(productId));

    const product = await this.productRepository.findOne({
      _id: productIdObj,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const stock = Number(product.stock);

    if (quantity > stock) {
      throw new BadRequestException(
        `Requested quantity exceeds available stock. Available stock: ${stock}`,
      );
    }

    await this.cartRepository.ensureCart(cartId);

    let cart = await this.cartRepository.addItemIfMissing(
      userId,
      productIdObj,
      quantity,
    );

    if (!cart) {
      cart = await this.cartRepository.increaseItemQuantity(
        userId,
        productIdObj,
        quantity,
        stock,
      );
    }
    if (!cart) {
      throw new BadRequestException(
        'Requested quantity exceeds available stock',
      );
    }

    return {
      message: 'Product added to cart successfully',
      cart,
    };
  }

  async getCart(user: Partial<UserDocument>) {
    const userId = new Types.ObjectId(String(user._id));
    const cart = await this.cartRepository.findOne(
      { userId },
      {
        populate: [
          {
            path: 'items.productId',
            select: 'title slug price stock images',
          },
        ],
      },
    );
    return cart;
  }
}
