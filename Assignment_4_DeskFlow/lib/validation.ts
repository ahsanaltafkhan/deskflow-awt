import { z } from 'zod';

const email = z.string().trim().min(1, 'Email is required').email('Enter a valid email address');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    companyName: z.string().trim().min(2, 'Company name must be at least 2 characters'),
    name: z.string().trim().min(2, 'Your name must be at least 2 characters'),
    email,
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });

export const ticketSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120, 'Title is too long'),
  description: z.string().trim().min(1, 'Description is required').max(5000),
  priority: z.enum(['low', 'medium', 'high'], { message: 'Choose a priority' }),
});

export const commentSchema = z.object({
  body: z.string().trim().min(1, 'Comment cannot be empty').max(2000, 'Comment is too long'),
});

export type FieldErrors = Record<string, string[] | undefined>;
export const toFieldErrors = (e: z.ZodError): FieldErrors => e.flatten().fieldErrors as FieldErrors;
