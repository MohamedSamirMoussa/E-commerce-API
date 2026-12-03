import {
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
  Virtual,
} from '@nestjs/mongoose';

import { IUser } from '../../Common/interfaces/user.interface';
import { UserGender, UserRole } from '../../Common/enums/user.enum';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
  },
})
export class User implements IUser {
  @Prop({
    type: String,
    required: true,
    minlength: 3,
    maxlength: 25,
    lowercase: true,
    trim: true,
  })
  firstName!: string;

  @Prop({
    type: String,
    required: true,
    minlength: 3,
    maxlength: 25,
    lowercase: true,
    trim: true,
  })
  lastName!: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email!: string;

  @Prop({
    type: String,
    required: true,
    select: false,
  })
  password!: string;

  @Prop({
    type: String,
    default: UserGender.male,
    enum: Object.values(UserGender),
  })
  gender!: UserGender;

  @Prop({
    type: String,
    default: UserRole.user,
    enum: Object.values(UserRole),
  })
  role!: UserRole;

  @Prop({
    type: Number,
    min: [18, 'Age must be at least 18'],
    default: 18,
  })
  age: number | undefined;

  @Prop({ type: String })
  otp: string | undefined;

  @Prop({
    type: Boolean,
    default: false,
  })
  isDeleted: boolean | undefined;

  @Prop({
    type: Boolean,
    default: false,
  })
  isVerified: boolean | undefined;

  @Prop({
    type: Date,
  })
  otpExpiredAt: Date | undefined;
  @Prop({
    type: Date,
  })
  changedCredentialsAt: Date | undefined;

  @Prop({
    type: String,
    trim: true,
  })
  phone: string | undefined;

  @Prop({ type: String, select: false })
  resetPasswordTokenId?: string;

  @Virtual({
    get: function (this: User) {
      return `${this.firstName} ${this.lastName}`;
    },
  })
  fullname: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index(
  { phone: 1 },
  {
    unique: true,
    partialFilterExpression: {
      phone: { $type: 'string' },
    },
  },
);

export const UserModel = MongooseModule.forFeature([
  {
    name: User.name,
    schema: UserSchema,
  },
]);
