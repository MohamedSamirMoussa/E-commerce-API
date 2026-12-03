import { UserGender, UserRole } from '../enums';

export interface IUser {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  gender: UserGender;
  role: UserRole;
  age?: number;
  phone?: string;
  isDeleted?: boolean;
  isVerified?: boolean;
  otp?: string;
  otpExpiredAt: Date | undefined;
  resetPasswordTokenId?: string | undefined;
  changedCredentialsAt?: Date | undefined;
}
