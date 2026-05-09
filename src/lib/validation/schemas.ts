/**
 * Zod schemas mirroring the backend Pydantic contracts.
 *
 * Used by React Hook Form via @hookform/resolvers/zod. If a constraint
 * changes server-side, change it here in the same PR.
 */
import { z } from 'zod';
import { containsPii } from './pii';
import { SYMPTOM_MAX_CHARS, SYMPTOM_MIN_CHARS, FEEDBACK_TEXT_MAX } from '@/config/constants';

const usernameRegex = /^[A-Za-z0-9_.-]+$/;

export const RegisterSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username is too long')
    .regex(/^\S+$/, 'Username cannot contain spaces — try underscore (e.g. usman_uzair)')
    .regex(usernameRegex, 'Use only letters, digits, underscore, dash, or dot'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long')
    .regex(/[A-Za-z]/, 'Password must include at least one letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
  age: z
    .number({ invalid_type_error: 'Age must be a number' })
    .int('Age must be a whole number')
    .min(0, 'Age cannot be negative')
    .max(120, 'Age looks too high')
    .optional()
    .nullable(),
  sex: z.enum(['Male', 'Female', 'Other']).optional().nullable(),
  language_pref: z.enum(['English', 'Urdu']).default('English'),
});
export type RegisterFormValues = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  username_or_email: z.string().trim().min(3, 'Enter your username or email'),
  password: z.string().min(1, 'Enter your password'),
});
export type LoginFormValues = z.infer<typeof LoginSchema>;

export const SymptomSchema = z.object({
  text: z
    .string()
    .min(SYMPTOM_MIN_CHARS, `Please describe your symptoms (at least ${SYMPTOM_MIN_CHARS} chars)`)
    .max(SYMPTOM_MAX_CHARS, `Keep it under ${SYMPTOM_MAX_CHARS} characters`)
    .refine((v) => !containsPii(v), {
      message: 'Please remove personal info (email, phone, CNIC, card number)',
    }),
  age: z.number().int().min(0).max(120).optional().nullable(),
  sex: z.enum(['Male', 'Female', 'Other']).optional().nullable(),
  duration: z.string().max(50).optional().nullable(),
  severity: z.enum(['mild', 'moderate', 'severe']).optional().nullable(),
  pregnancy: z.boolean().default(false),
  chronic_disease: z.string().max(200).optional().nullable(),
});
export type SymptomFormValues = z.infer<typeof SymptomSchema>;

export const FeedbackSchema = z.object({
  log_id: z.number().int().positive(),
  helpfulness_rating: z.number().int().min(1).max(5),
  feedback_text: z.string().max(FEEDBACK_TEXT_MAX).optional().nullable(),
});
export type FeedbackFormValues = z.infer<typeof FeedbackSchema>;

export const UpdateProfileSchema = z.object({
  age: z.number().int().min(0).max(120).optional().nullable(),
  sex: z.enum(['Male', 'Female', 'Other']).optional().nullable(),
  language_pref: z.enum(['English', 'Urdu']).optional().nullable(),
});
export type UpdateProfileFormValues = z.infer<typeof UpdateProfileSchema>;

export const KbItemSchema = z.object({
  name_en: z.string().min(2).max(100),
  name_ur: z.string().max(100).optional().nullable(),
  specialist_type: z.string().max(50).optional().nullable(),
  triage_category: z.enum(['self_care', 'see_gp', 'urgent_care']).optional().nullable(),
  care_tips_en: z.string().optional().nullable(),
  care_tips_ur: z.string().optional().nullable(),
  red_flags: z.string().optional().nullable(),
});
export type KbItemFormValues = z.infer<typeof KbItemSchema>;
