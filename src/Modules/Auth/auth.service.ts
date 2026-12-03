import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UserRepository } from '../../DB';
import {
  SignatureEnumLevels,
  SubjectEnum,
  TokenEnum,
  TokenService,
  UserDocument,
} from '../../Common';
import {
  compareHash,
  decryption,
  encryption,
  generateOtp,
  hashed,
} from '../../Utils';
import { randomUUID } from 'node:crypto';
import { ResetPasswordPayload } from '../../Common/Guards/reset-password.guard';
import type { JwtPayload } from 'jsonwebtoken';
import {
  ForgetPasswordDtoType,
  LoginDtoType,
  RegisterDtoType,
  ResetPasswordDtoType,
  VerifyEmailDtoType,
} from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenService: TokenService,
  ) {}

  async register(body: RegisterDtoType) {
    const { firstName, lastName, email, password, phone, age } = body;

    const isEmailExists = await this.userRepository.findOne({ email });

    if (isEmailExists) throw new ConflictException('Email is already exists');
    const hashedPassword = await hashed(password as string);
    const encryptedPhone = await encryption(phone as string);
    const otp = generateOtp({ email, subject: SubjectEnum.registration });
    const encryptedOtp = await encryption(otp as string);
    await this.userRepository.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      phone: encryptedPhone,
      age,
      otp: encryptedOtp,
      otpExpiredAt: new Date(Date.now() + 10 * 60 * 1000), // 10min
    });

    return { message: 'User registered successfully' };
  }

  async login(body: LoginDtoType) {
    const { email, password } = body;

    const user = await this.userRepository.findOne(
      { email },
      {
        select: 'email password isVerified role',
      },
    );

    if (!user) throw new BadRequestException('User not found');
    if (!user.isVerified)
      throw new BadRequestException('Verify your account first');

    const MatchedPassword = await compareHash(
      password as string,
      user.password,
    );

    if (!MatchedPassword)
      throw new UnauthorizedException('Invalid credentials');

    const { accessToken, refreshToken } =
      await this.tokenService.createLoginCredentials(user);

    return { message: 'User logged successfully', accessToken, refreshToken };
  }

  async verifyEmail(body: VerifyEmailDtoType) {
    const { email, otp } = body;

    const user = await this.userRepository.findOne({ email });
    if (!user) throw new ConflictException('Register First');
    if (user.isVerified)
      throw new ConflictException('This account is already verified');

    const decryptedOtp = await decryption(user.otp as string);
    const expiredOtp = user.otpExpiredAt && user.otpExpiredAt < new Date();
    if (otp !== decryptedOtp) throw new BadRequestException("Otp isn't valid");
    if (expiredOtp) throw new BadRequestException('Otp expired');

    user.otpExpiredAt = undefined;
    user.isVerified = true;
    user.otp = undefined;
    user.save();

    return {
      message: 'Email verified successfully',
    };
  }

  /*
    1- Enter Email for searching first
    2- verify this email
    3- update old password with new password
  
  */

  async forgetPassword(body: ForgetPasswordDtoType) {
    const { email } = body;

    const user = await this.userRepository.findOne({ email });
    if (!user) throw new BadRequestException('User not found');
    if (!user.isVerified)
      throw new BadRequestException('Verify your account first');

    const otp = generateOtp({
      user,
      subject: SubjectEnum.resetPassword,
      email,
    });

    user.otp = await encryption(otp as string);
    user.otpExpiredAt = new Date(Date.now() + 5 * 60 * 1000); // 5min
    await user.save();

    return {
      message: 'Forget password otp sent',
    };
  }

  async verifyPassword(body: VerifyEmailDtoType) {
    const { email, otp } = body;

    const user = await this.userRepository.findOne({ email });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.isVerified) {
      throw new ConflictException("User isn't confirmed");
    }

    if (!user.otp) {
      throw new BadRequestException('OTP not found');
    }

    const decryptedOtp = await decryption(user.otp as string);
    if (otp !== decryptedOtp) throw new BadRequestException("Otp isn't valid");
    if (!user.otpExpiredAt || user.otpExpiredAt.getTime() <= Date.now()) {
      throw new BadRequestException('OTP expired');
    }

    const secret = process.env.RESET_PASSWORD_SIGNATURE;
    if (!secret) {
      throw new InternalServerErrorException(
        'RESET_PASSWORD_SIGNATURE is missing',
      );
    }

    const resetTokenId = randomUUID();

    const forgetPasswordToken = this.tokenService.generateToken({
      payload: {
        id: user._id.toString(),
        purpose: 'reset_password',
        jti: resetTokenId,
      },
      secret,
      options: {
        expiresIn: '5m',
        algorithm: 'HS256',
      },
    });

    const result = await user
      .updateOne({
        $set: {
          resetPasswordTokenId: resetTokenId,
        },
        $unset: {
          otp: 1,
          otpExpiredAt: 1,
        },
      })
      .where({
        otp: user.otp,
        otpExpiredAt: { $gt: new Date() },
        isVerified: true,
      })
      .exec();

    if (result.modifiedCount !== 1) {
      throw new BadRequestException('OTP expired or already used');
    }

    return {
      message: 'OTP verified successfully',
      token: forgetPasswordToken,
    };
  }

  async resetPassword(
    body: ResetPasswordDtoType,
    user: UserDocument,
    reset_password: ResetPasswordPayload,
  ) {
    const { newPassword } = body;
    const hashedPassword = await hashed(newPassword);

    const result = await user
      .updateOne(
        {
          $set: {
            password: hashedPassword,
          },
          $unset: {
            resetPasswordTokenId: 1,
          },
        },
        { runValidators: true },
      )
      .where({
        resetPasswordTokenId: reset_password.jti,
        isVerified: true,
      })
      .exec();

    if (result.modifiedCount !== 1) {
      throw new UnauthorizedException('Invalid or already used reset token');
    }

    return {
      message: 'Password reset successfully. Please log in.',
    };
  }

  async refreshToken(authorization?: string) {
    if (typeof authorization !== 'string' || !authorization.trim()) {
      throw new UnauthorizedException('Refresh token is required');
    }

    const token = authorization.trim();

    const levels = [
      SignatureEnumLevels.Bearer,
      SignatureEnumLevels.admin,
      SignatureEnumLevels.superAdmin,
    ];

    let matchedLevel: SignatureEnumLevels | undefined;

    for (const level of levels) {
      const signatures = this.tokenService.getSignature(level);

      if (!signatures.refresh_signature) continue;

      if (
        !signatures.access_signature ||
        signatures.access_signature === signatures.refresh_signature
      ) {
        throw new InternalServerErrorException(
          'Access and refresh signatures must be configured and different',
        );
      }

      try {
        await this.tokenService.verifyToken(
          token as string,
          { algorithms: ['HS256'] },
          signatures.refresh_signature,
        );

        matchedLevel = level;
        break;
      } catch {}
    }

    if (matchedLevel === undefined) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const { user, decode } = await this.tokenService.decodeToken({
      authorization: `${matchedLevel} ${token}`,
      tokenType: TokenEnum.refresh,
    });

    if (
      !user.isVerified ||
      user.isDeleted ||
      decode.role !== user.role ||
      this.tokenService.detectSignature(user.role) !== matchedLevel ||
      typeof decode.jti !== 'string' ||
      !decode.jti ||
      typeof decode.exp !== 'number'
    ) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const credentials = await this.tokenService.createLoginCredentials(user);

    try {
      await this.tokenService.createRevokeToken(decode);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new UnauthorizedException('Refresh token already used');
      }

      throw error;
    }

    return {
      message: 'Tokens refreshed successfully',
      ...credentials,
    };
  }

  async logout(decode: JwtPayload) {
    if (!decode?.jti || !decode?.userId) {
      throw new UnauthorizedException('Invalid session');
    }

    await this.tokenService.createRevokeToken(decode);

    return {
      message: 'Logged out successfully',
    };
  }
}
