import { z } from 'zod';

export const verifyEmailSchema = z.object({
  email: z.email('Invalid email address'),
  otp: z.string().length(6, 'Verification code must be 6 digits'),
});

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;
