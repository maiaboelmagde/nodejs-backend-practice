import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(3, 'Name must be at least 3 characters')
      .max(20, 'Name cannot exceed 20 characters')
      .regex(/^[a-zA-Z0-9_]+$/, 'Name can only contain letters, numbers, and underscores'),
    
    email: z
      .string()
      .email('Invalid email address')
      .trim()
      .toLowerCase(),
    
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    
    confirmPassword: z.string(),
  })
  // Cross-field validation to ensure passwords match
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'], // Attaches the error specifically to the confirmPassword field
  });

// Optional: Export the inferred TypeScript type
export type RegisterInput = z.infer<typeof registerSchema>;


export const loginSchema = z.object({
    email: z.string().email("Invalid email address").trim().toLowerCase(),
    password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
