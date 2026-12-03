import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
  },
  toObject: {
    virtuals: true,
  },
})
export class Token {
  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  jti: string;

  @Prop({
    type: Number,
    required: true,
  })
  expiresIn: number;
  @Prop({
    type: Types.ObjectId,
    required: true,
    ref: 'User',
  })
  userId: Types.ObjectId;
}

export const TokenSchema = SchemaFactory.createForClass(Token);
export type TokenDocument = HydratedDocument<Token>;
export const TokenModel = MongooseModule.forFeature([
  {
    name: Token.name,
    schema: TokenSchema,
  },
]);
