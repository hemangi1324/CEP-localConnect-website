import { z } from 'zod';

export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['worker', 'provider', 'organizer']),
  bio: z.string().optional(),
  location: z.string().optional(),
  skills: z.array(z.string()).optional(),
  profileImage: z.string().optional(),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const UpdateProfileSchema = z.object({
  skills: z.preprocess(
    (val) => (typeof val === 'string' ? val.split(',').map(s => s.trim()).filter(Boolean) : val),
    z.array(z.string()).min(1, 'Please enter at least one skill')
  ),
  preferredRole: z.string().min(2, 'Please specify your preferred role'),
  experience: z.string().min(10, 'Please describe your experience (min 10 characters)'),
  bio: z.string().optional(),
  location: z.string().optional(),
  resume: z.string().optional(), // base64
});

export const CreateJobSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  requiredSkills: z.array(z.string()),
  hourlyRate: z.number().positive('Hourly rate must be positive'),
  location: z.string(),
  category: z.enum(['Mentorship & Guidance Roles', 'Advisory & Consulting Roles', 'Educational & Institutional Roles', 'Administrative & Coordination Roles', 'Social Impact & Governance Roles','Health & Wellness', 'Supervisor', 'other']),
  duration: z.enum(['one-time', 'recurring']).optional(),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const CreateCampaignSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  cause: z.string(),
  targetVolunteers: z.number().positive(),
  duration: z.string(),
  location: z.string(),
  image: z.string().optional(),
  status: z.enum(['active', 'paused', 'completed']).default('active'),
});

export const ApplicationSchema = z.object({
  jobId: z.string(),
  coverLetter: z.string().optional(),
});

export const VolunteerApplicationSchema = z.object({
  campaignId: z.string(),
  message: z.string().optional(),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
export type CreateJobInput = z.infer<typeof CreateJobSchema>;
export type CreateCampaignInput = z.infer<typeof CreateCampaignSchema>;
export type ApplicationInput = z.infer<typeof ApplicationSchema>;
export type VolunteerApplicationInput = z.infer<typeof VolunteerApplicationSchema>;
