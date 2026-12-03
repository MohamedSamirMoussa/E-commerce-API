import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { Auth, AuthGuard, AuthUser, type UserDocument, UserRole } from '../../Common';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('')
  @Auth([UserRole.admin, UserRole.superAdmin])
  async getAllUsers(@AuthUser('user') user: UserDocument) {
    console.log('gi 2');

    return await this.userService.getAllUsers();
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async getSingleUser(
    @AuthUser('user') user: UserDocument,
    @Param('id') id: string,
  ) {
    return this.userService.getSingleUser(id);
  }
}
