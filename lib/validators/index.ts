import { z } from 'zod';

// ==========================================
// AUTH VALIDATORS
// ==========================================

export const RegisterSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name too long')
    .trim(),
  email: z
    .string()
    .email('Invalid email address')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;

// ==========================================
// POST VALIDATORS
// ==========================================

export const CreatePostSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title too long')
    .trim(),
  content: z
    .string()
    .min(10, 'Content must be at least 10 characters')
    .trim(),
  excerpt: z
    .string()
    .max(500, 'Excerpt too long')
    .trim()
    .optional(),
  published: z.boolean().default(false),
});

export const UpdatePostSchema = CreatePostSchema.partial();

export type CreatePostInput = z.infer<typeof CreatePostSchema>;
export type UpdatePostInput = z.infer<typeof UpdatePostSchema>;

// ==========================================
// VALIDATION HELPER
// Formats Zod errors into fieldErrors map
// ==========================================

export function parseFormData<T>(
  schema: z.ZodSchema<T>,
  data: unknown
):
  | { success: true; data: T }
  | { success: false; fieldErrors: Record<string, string[]>; message: string } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const fieldErrors: Record<string, string[]> = {};
  for (const [field, errors] of Object.entries(
    result.error.flatten().fieldErrors
  )) {
    if (errors) fieldErrors[field] = errors;
  }

  return {
    success: false,
    fieldErrors,
    message: 'Validation failed',
  };
}
