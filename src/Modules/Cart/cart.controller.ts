import { Body, Controller, Get, Post } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartDocument } from '../../DB';
import { Auth, AuthUser, UserDocument, UserRole } from '../../Common';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('items')
  @Auth([UserRole.admin, UserRole.user, UserRole.superAdmin])
  async addToCart(
    @Body('productId') productId: string,
    @Body('quantity') quantity: number,
    @AuthUser() user: Partial<UserDocument>,
  ) {
    return this.cartService.addToCart(productId, user, quantity);
  }

  @Get()
  @Auth([UserRole.admin, UserRole.user, UserRole.superAdmin])
  async getCart(@AuthUser() user: Partial<UserDocument>) {
    return this.cartService.getCart(user);
  }
}
