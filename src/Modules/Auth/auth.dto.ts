import z from 'zod';
import * as validators from './auth.validation';

export type RegisterDtoType = z.infer<typeof validators.register>;
export type LoginDtoType = z.infer<typeof validators.login>;
export type VerifyEmailDtoType = z.infer<typeof validators.verifyEmail>;
export type ForgetPasswordDtoType = z.infer<typeof validators.forgetPassword>;
export type ResetPasswordDtoType = z.infer<typeof validators.resetPassword>;
