export enum UserRole {
  user = 'user',
  admin = 'admin',
  superAdmin = 'superAdmin',
}

export enum UserStatus {
  active = 'active',
  inactive = 'inactive',
  pending = 'pending',
}

export enum UserGender {
  male = 'male',
  female = 'female',
  other = 'other',
}

export enum SubjectEnum {
  registration = 'Verify Your Email',
  resetPassword = 'Reset Your Password',
}

export enum OTPSubject {
  ConfirmEmail = 'Verify your email',
  ForgetPassword = 'Verify your email',
}

export enum SignatureEnumLevels {
  admin = 'admin',
  Bearer = 'Bearer',
  superAdmin = 'superAdmin',
}

export enum TokenEnum {
  access = "access",
  refresh = "refresh",
  resetPassword = "resetPassword",
}