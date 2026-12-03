import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService, JwtSignOptions, JwtVerifyOptions } from '@nestjs/jwt';
import { SignatureEnumLevels, TokenEnum, UserRole } from '../enums';
import { UserDocument } from '../types';
import { randomUUID } from 'crypto';
import { Token, TokenRepository, UserRepository } from '../../DB';
import { JwtPayload } from 'jsonwebtoken';
import { Types } from 'mongoose';
@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userRepository: UserRepository,
    private readonly tokenRepository: TokenRepository,
  ) {}

  generateToken({
    payload,
    secret = process.env.ACCESS_TOKEN_SIGNATURE,
    options = { expiresIn: Number(process.env.ACCESS_TOKEN_TIME_OUT) },
  }: {
    payload: object;
    secret?: string;
    options?: JwtSignOptions;
  }) {
    if (!secret) {
      throw new Error('SIGNATURE is missing');
    }
    return this.jwtService.sign(payload, { secret, ...options });
  }

  async verifyToken(
    token: string,
    options?: JwtVerifyOptions,
    secret: string = process.env.ACCESS_TOKEN_SIGNATURE as string,
  ) {
    if (!secret) {
      throw new Error('SIGNATURE is missing');
    }

    return this.jwtService.verify(token, {
      ...options,
      secret,
    });
  }

  detectSignature(role: UserRole = UserRole.user) {
    let signatureLevel: SignatureEnumLevels = SignatureEnumLevels.Bearer;

    switch (role) {
      case UserRole.admin:
        signatureLevel = SignatureEnumLevels.admin;
        break;
      case UserRole.superAdmin:
        signatureLevel = SignatureEnumLevels.superAdmin;
        break;
      default:
        signatureLevel = SignatureEnumLevels.Bearer;
        break;
    }

    return signatureLevel;
  }

  getSignature(
    signatureLevel: SignatureEnumLevels = SignatureEnumLevels.Bearer,
  ) {
    let signatures: {
      access_signature: string;
      refresh_signature: string;
    } = {
      access_signature: '',
      refresh_signature: '',
    };

    switch (signatureLevel) {
      case SignatureEnumLevels.admin:
        signatures.access_signature = process.env
          .ADMIN_ACCESS_TOKEN_SIGNATURE as string;
        signatures.refresh_signature = process.env
          .ADMIN_REFRESH_TOKEN_SIGNATURE as string;
        break;

      case SignatureEnumLevels.superAdmin:
        signatures.access_signature = process.env
          .SUPER_ACCESS_TOKEN_SIGNATURE as string;
        signatures.refresh_signature = process.env
          .SUPER_REFRESH_TOKEN_SIGNATURE as string;
        break;

      default:
        signatures.access_signature = process.env
          .ACCESS_TOKEN_SIGNATURE as string;
        signatures.refresh_signature = process.env
          .REFRESH_TOKEN_SIGNATURE as string;
        break;
    }

    return signatures;
  }

  async createLoginCredentials(user: UserDocument) {
    const signatureLevel = await this.detectSignature(user.role);

    const signature = await this.getSignature(signatureLevel);
    const jwtid = randomUUID();
    const accessToken = await this.generateToken({
      payload: { userId: user._id, role: user.role },
      secret: signature.access_signature,
      options: { expiresIn: Number(process.env.ACCESS_TOKEN_TIME_OUT), jwtid },
    });
    const refreshToken = await this.generateToken({
      payload: { userId: user._id, role: user.role },
      secret: signature.refresh_signature,
      options: { expiresIn: Number(process.env.REFRESH_TOKEN_TIME_OUT), jwtid },
    });

    return { accessToken, refreshToken };
  }

  async decodeToken({
    authorization,
    tokenType = TokenEnum.access,
  }: {
    authorization: string;
    tokenType?: TokenEnum;
  }) {
    const [bearerKey, token] = authorization.split(' ');
    if (!bearerKey || !token) {
      throw new NotAcceptableException('Missing token parts');
    }
    const signatures = await this.getSignature(
      bearerKey as SignatureEnumLevels,
    );

    const decode = await this.verifyToken(
      token,
      undefined,
      tokenType === TokenEnum.refresh
        ? signatures.refresh_signature
        : signatures.access_signature,
    );

    if (!decode.userId || !decode.iat) {
      throw new BadRequestException('Invalid payload');
    }

    const oldToken = await this.tokenRepository.findOne({
      jti: decode.jti as string,
    });

    if (oldToken) {
      throw new BadRequestException('Invalid or Old token');
    }

    const user = await this.userRepository.findOne({
      _id: decode.userId,
    });

    if (!user) {
      throw new BadRequestException('Not register account');
    }

    if ((user.changedCredentialsAt?.getTime() || 0) > decode.iat * 1000) {
      throw new NotAcceptableException('invalid or old credentials');
    }

    return {
      user,
      decode,
    };
  }

  async decodeResetToken(token: string) {
    const secret = process.env.RESET_PASSWORD_SIGNATURE;

    if (!secret) {
      throw new InternalServerErrorException(
        'RESET_PASSWORD_SIGNATURE is missing',
      );
    }

    let decode: JwtPayload;

    try {
      decode = await this.verifyToken(token, { algorithms: ['HS256'] }, secret);
    } catch {
      throw new UnauthorizedException('Invalid or expired reset token');
    }

    if (
      decode?.purpose !== 'reset_password' ||
      typeof decode.id !== 'string' ||
      !Types.ObjectId.isValid(decode.id) ||
      typeof decode.jti !== 'string' ||
      !decode.jti.trim()
    ) {
      throw new UnauthorizedException('Invalid reset token payload');
    }

    const user = await this.userRepository.findOne({
      _id: new Types.ObjectId(decode.id),
      isVerified: true,
      resetPasswordTokenId: decode.jti,
    });

    console.log({ user: user, decode: decode });

    if (!user) {
      throw new UnauthorizedException('Invalid or already used reset token');
    }

    return { user, decode };
  }

  async createRevokeToken(decode: JwtPayload) {
    if (!decode.jti) {
      throw new BadRequestException('Token jti is missing');
    }

    if (!decode.userId) {
      throw new BadRequestException('Token user id is missing');
    }

    const refreshLifetime = Number(process.env.REFRESH_TOKEN_TIME_OUT);

    if (!Number.isSafeInteger(refreshLifetime) || refreshLifetime <= 0) {
      throw new InternalServerErrorException(
        'REFRESH_TOKEN_TIME_OUT must be positive seconds',
      );
    }

    const expiresIn = Math.max(
      decode.exp ?? 0,
      Math.floor(Date.now() / 1000) + refreshLifetime,
    );
    
    const result = await this.tokenRepository.create({
      jti: decode.jti,
      expiresIn,
      userId: decode.userId,
    });

    return result;
  }
}
