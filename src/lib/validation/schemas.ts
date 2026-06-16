import { z } from 'zod';

export const signUpSchema = z
  .object({
    email: z.string().email('Invalid email address'),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username must be at most 20 characters'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const rankedMatchSchema = z.object({
  date: z.coerce.date(),
  rank: z.string().min(1, 'Rank is required'),
  rrChange: z.coerce.number().int(),
  agentPlayed: z.string().min(1, 'Agent is required'),
  map: z.string().min(1, 'Map is required'),
  acs: z.coerce.number().int().optional(),
  killsPerRound: z.coerce.number().optional(),
  damagePerRound: z.coerce.number().optional(),
  kastPercent: z.coerce.number().optional(),
  firstBloodPercent: z.coerce.number().optional(),
  headshotPercent: z.coerce.number().optional(),
  mistakesMade: z.string().optional(),
  keyTakeaways: z.string().optional(),
  mentalState: z.string().optional(),
  areasToImprove: z.string().optional(),
});

export const reflectionSchema = z.object({
  whatWentWell: z.string().optional(),
  mistakesNotes: z.string().optional(),
  focusNext: z.string().optional(),
  goalsTomorrow: z.string().optional(),
});

export const checklistItemSchema = z.object({
  text: z.string().min(1, 'Checklist item text is required'),
  category: z.string().optional(),
});

export const deathmatchGameSchema = z.object({
  gameNumber: z.coerce.number().int().min(1).max(2),
  kills: z.coerce.number().int().min(0),
  deaths: z.coerce.number().int().min(0),
  score: z.coerce.number().int().min(0),
  weaponFocus: z.string().optional(),
  notes: z.string().optional(),
});

export const rangeBotChallengeSchema = z.object({
  attempt: z.coerce.number().int().min(1).max(3),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  weaponUsed: z.string().min(1, 'Weapon is required'),
  score: z.coerce.number().int().min(0).max(30),
});

export const movingBotChallengeSchema = z.object({
  attempt: z.coerce.number().int().min(1).max(3),
  weaponUsed: z.string().min(1, 'Weapon is required'),
  timeSeconds: z.coerce.number().positive(),
});

// Type exports
export type SignUpFormData = z.infer<typeof signUpSchema>;
export type SignInFormData = z.infer<typeof signInSchema>;
export type RankedMatchData = z.infer<typeof rankedMatchSchema>;
export type ReflectionData = z.infer<typeof reflectionSchema>;
export type ChecklistItemData = z.infer<typeof checklistItemSchema>;
export type DeathmatchGameData = z.infer<typeof deathmatchGameSchema>;
export type RangeBotChallengeData = z.infer<typeof rangeBotChallengeSchema>;
export type MovingBotChallengeData = z.infer<typeof movingBotChallengeSchema>;
