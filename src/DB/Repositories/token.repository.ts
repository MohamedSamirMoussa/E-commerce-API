import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { Token, TokenDocument } from '../Models';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class TokenRepository extends BaseRepository<TokenDocument> {
  constructor(
    @InjectModel(Token.name) private readonly tokenModel: Model<TokenDocument>,
  ) {
    super(tokenModel);
  }
}
