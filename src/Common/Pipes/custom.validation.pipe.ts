import {
  ArgumentMetadata,
  BadRequestException,
  PipeTransform,
} from '@nestjs/common';
import z, { ZodType } from 'zod';

export const generalFields = {
  firstName: z.string().trim().min(2).max(25),

  lastName: z.string().trim().min(2).max(25),

  email: z.email(),

  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(64, 'Password must not exceed 64 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S+$/,
      'Password must contain uppercase, lowercase, number and special character, without spaces',
    ),

  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(64, 'Password must not exceed 64 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S+$/,
      'Password must contain uppercase, lowercase, number and special character, without spaces',
    ),

  confirmPassword: z.string().min(1, 'Please confirm your password'),

  age: z.number().int().nonnegative(),

  phone: z
    .string()
    .trim()
    .regex(/^01[0125]\d{8}$/, 'Enter a valid Egyptian mobile number'),

  otp: z.string().regex(/^\d{0,6}$/, 'OTP must be a 6 degit'),
  name: z.string().min(2).max(50),
  slug: z.string().min(2).max(50),
  image: {
    secure_url: z.string(),
    public_id: z.string(),
  },
};

export class CustomValidationPipe implements PipeTransform {
  constructor(private schema: ZodType) {}

  transform(value: any, metadata: ArgumentMetadata) {
    const { error, success } = this.schema.safeParse(value);

    if (!success)
      throw new BadRequestException({
        message: 'Validation Error',

        issues: error.issues.map((issue) => {
          return {
            path: issue.path,
            message: issue.message,
          };
        }),
      });

    return value;
  }
}
