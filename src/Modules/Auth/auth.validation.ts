import { z } from 'zod';
import { generalFields } from '../../Common';

export const emailField = z.strictObject({
  email: generalFields.email,
});

export const register = emailField
  .extend({
    firstName: generalFields.firstName,

    lastName: generalFields.lastName,

    password: generalFields.password,

    confirmPassword: generalFields.confirmPassword,

    age: generalFields.age.optional(),

    phone: generalFields.phone,
  })
  .superRefine((data, ctx) => {
    if (data.confirmPassword !== data.password) {
      ctx.addIssue({
        code: 'custom',
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }
  });

export const login = emailField.extend({
  password: generalFields.password,
});

export const verifyEmail = emailField.extend({
  otp: generalFields.otp,
});

export const forgetPassword = emailField;

export const resetPassword = z.strictObject({
  newPassword: generalFields.newPassword,
});
