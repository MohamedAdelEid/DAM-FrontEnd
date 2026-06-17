import { z } from 'zod';

export const verifyResetOtpSchema = z.object({
  email: z.email('Invalid email address'),
  otp: z.string().length(6, 'Verification code must be 6 digits'),
});

export type VerifyResetOtpFormValues = z.infer<typeof verifyResetOtpSchema>;
