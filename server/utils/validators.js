import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Valid email required'),
    password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  })
  .strip();

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
});

export const itineraryGenerateSchema = z.object({
  citySlug: z.string().trim().min(1, 'City is required'),
  days: z.coerce.number().int().min(1).max(14),
  travelers: z.coerce.number().int().min(1).max(20).default(2),
  tier: z.enum(['budget', 'mid', 'luxury']).default('mid'),
});

export const itinerarySaveSchema = z.object({
  title: z.string().trim().min(2).max(120),
  stateSlug: z.string().trim().min(1),
  citySlug: z.string().trim().min(1),
  cityName: z.string().trim().min(1),
  days: z.coerce.number().int().min(1).max(14),
  travelers: z.coerce.number().int().min(1).max(20).default(2),
  tier: z.enum(['budget', 'mid', 'luxury']).default('mid'),
  budgetSummary: z.record(z.any()).optional().default({}),
  dayPlan: z.array(z.any()).min(1),
});

export const chatSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(1000),
  language: z.enum(['auto', 'en', 'hi']).optional().default('auto'),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(2000),
});

export const stateBodySchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/),
  hindiNames: z.array(z.string()).optional().default([]),
  tagline: z.string().optional().default(''),
  region: z.string().optional().default('India'),
  capital: z.string().optional().default(''),
  bestTimeToVisit: z.string().optional().default('October to March'),
  languages: z.array(z.string()).optional().default(['Hindi', 'English']),
  description: z.string().trim().min(10),
  highlights: z.array(z.string()).optional().default([]),
  wikiTitle: z.string().optional().default(''),
  imageOverride: z.string().optional().default(''),
  coordinates: z.object({
    lat: z.coerce.number(),
    lng: z.coerce.number(),
  }),
  budgetBandsPerPersonPerDayINR: z
    .object({
      budget: z.coerce.number().min(500).default(1800),
      mid: z.coerce.number().min(1000).default(4200),
      luxury: z.coerce.number().min(2000).default(9500),
    })
    .optional(),
});

export const cityBodySchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/),
  stateSlug: z.string().trim().min(2),
  hindiNames: z.array(z.string()).optional().default([]),
  tagline: z.string().optional().default(''),
  description: z.string().trim().min(10),
  bestTimeToVisit: z.string().optional().default('October to March'),
  coordinates: z.object({
    lat: z.coerce.number(),
    lng: z.coerce.number(),
  }),
  wikiTitle: z.string().optional().default(''),
  imageOverride: z.string().optional().default(''),
  highlights: z.array(z.string()).optional().default([]),
  safetyTips: z.array(z.string()).optional().default([]),
});

export const attractionBodySchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/),
  citySlug: z.string().trim().min(2),
  stateSlug: z.string().trim().min(2),
  category: z.string().optional().default('heritage'),
  hindiNames: z.array(z.string()).optional().default([]),
  description: z.string().trim().min(10),
  entryFeeText: z.string().optional().default('Indicative: confirm at counter'),
  openingHoursText: z.string().optional().default('Indicative: daytime'),
  bestTime: z.string().optional().default('Morning'),
  durationHours: z.coerce.number().min(0.25).max(12).optional().default(1.5),
  coordinates: z.object({
    lat: z.coerce.number(),
    lng: z.coerce.number(),
  }),
  wikiTitle: z.string().optional().default(''),
  imageOverride: z.string().optional().default(''),
  tags: z.array(z.string()).optional().default([]),
});

export const dishBodySchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/),
  stateSlug: z.string().trim().min(2),
  citySlug: z.string().optional().default(''),
  hindiNames: z.array(z.string()).optional().default([]),
  diet: z.string().optional().default('Veg'),
  description: z.string().trim().min(5),
  whereToTry: z.string().optional().default(''),
  wikiTitle: z.string().optional().default(''),
  imageOverride: z.string().optional().default(''),
});

export const transportBodySchema = z.object({
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/),
  citySlug: z.string().trim().min(2),
  stateSlug: z.string().trim().min(2),
  cityName: z.string().trim().min(2),
  overview: z.string().optional().default(''),
  nearestAirport: z.string().optional().default(''),
  nearestRailway: z.string().optional().default(''),
  localModes: z
    .array(
      z.object({
        mode: z.string().min(1),
        notes: z.string().optional().default(''),
        fareMin: z.coerce.number().nullable().optional().default(null),
        fareMax: z.coerce.number().nullable().optional().default(null),
        fareVerified: z.boolean().optional().default(false),
      })
    )
    .optional()
    .default([]),
  intercityRoutes: z
    .array(
      z.object({
        toCity: z.string().min(1),
        approxDistanceKm: z.coerce.number().nullable().optional().default(null),
        approxDurationText: z.string().optional().default(''),
        modes: z.array(z.string()).optional().default([]),
        fareEstimate: z.coerce.number().nullable().optional().default(null),
        fareVerified: z.boolean().optional().default(false),
      })
    )
    .optional()
    .default([]),
  lastVerified: z.string().nullable().optional().default(null),
  sourceLinks: z.array(z.string()).optional().default([]),
  disclaimer: z
    .string()
    .optional()
    .default('Indicative estimate – confirm locally before travelling.'),
});

export function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
    }
    req.body = parsed.data;
    return next();
  };
}
