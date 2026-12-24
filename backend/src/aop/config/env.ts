import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

// Real environment variables win over .env. In e2e tests, test/setup-env.ts has already loaded .env.test.
loadDotenv({ quiet: true });

const booleanString = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3005),

  DATABASE_URL: z.url({ message: 'DATABASE_URL must be a postgres:// URL' }),
  DATABASE_SSL: booleanString,
  DATABASE_LOGGING: booleanString,

  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z
    .string()
    .regex(/^\d+[smhd]$/, 'JWT_EXPIRES_IN looks like 15m, 12h or 7d')
    .default('1d'),

  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),

  COOKIE_SECURE: booleanString,
  COOKIE_DOMAIN: z
    .string()
    .optional()
    .transform((value) => value || undefined),
});

export type Env = z.infer<typeof EnvSchema>;

function loadEnv(): Env {
  const parsed = EnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const problems = parsed.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`).join('\n');
    throw new Error(`Invalid environment variables:\n${problems}\nSee .env.example.`);
  }

  return parsed.data;
}

/** Validated once at startup: the app refuses to boot with a missing or weak setting. */
export const env = loadEnv();

export const isProduction = env.NODE_ENV === 'production';
