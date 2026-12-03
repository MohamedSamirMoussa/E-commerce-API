import {
  Body,
  Controller,
  Headers,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  AuthGuard,
  AuthUser,
  CustomValidationPipe,
  ResetPasswordGuard,
  type ResetPasswordPayload,
  type UserDocument,
} from '../../Common';

import type { JwtPayload } from 'jsonwebtoken';
import {
  register,
  login,
  verifyEmail,
  forgetPassword,
  resetPassword,
} from './auth.validation';
import type {
  ForgetPasswordDtoType,
  LoginDtoType,
  RegisterDtoType,
  ResetPasswordDtoType,
  VerifyEmailDtoType,
} from './auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body(new CustomValidationPipe(register)) body: RegisterDtoType,
  ) {
    return await this.authService.register(body);
  }

  @Post('login')
  async login(@Body(new CustomValidationPipe(login)) body: LoginDtoType) {
    return await this.authService.login(body);
  }

  @Post('verify-email')
  async verifyEmail(
    @Body(new CustomValidationPipe(verifyEmail)) body: VerifyEmailDtoType,
  ) {
    return this.authService.verifyEmail(body);
  }

  @Post('forget-password')
  async forgetPassword(
    @Body(new CustomValidationPipe(forgetPassword)) body: ForgetPasswordDtoType,
  ) {
    return this.authService.forgetPassword(body);
  }

  @Post('verify-password')
  async verifyPassword(
    @Body(new CustomValidationPipe(verifyEmail)) body: VerifyEmailDtoType,
  ) {
    return this.authService.verifyPassword(body);
  }

  @Patch('reset-password')
  @UseGuards(ResetPasswordGuard)
  async resetPassword(
    @Body(new CustomValidationPipe(resetPassword)) body: ResetPasswordDtoType,
    @AuthUser() user: UserDocument,
    @AuthUser('reset_password') reset_password: ResetPasswordPayload,
  ) {
    return this.authService.resetPassword(body, user, reset_password);
  }

  @Post('refresh-token')
  async refreshToken(@Headers('authorization') authorization: string) {
    return this.authService.refreshToken(authorization);
  }

  @Patch('logout')
  @UseGuards(AuthGuard)
  async logout(@AuthUser('verifiedData') decode: JwtPayload) {
    return this.authService.logout(decode);
  }
}
