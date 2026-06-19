import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const env = createEnv({
  server: {
    APP_URL: z.url(),
    DATABASE_URL: z.url(),
    DIRECT_URL: z.url(),
    BETTER_AUTH_SECRET: z.string(),
    BETTER_AUTH_URL: z.url(),
    SENTRY_AUTH_TOKEN: z.string(),
    POLAR_SERVER: z.enum(['production', 'sandbox']),
    POLAR_ACCESS_TOKEN: z.string(),
    POLAR_SUCCESS_URL: z.url(),
    POLAR_RETURN_URL: z.url(),
    CREDENTIAL_ENCRYPTION_SECRET: z.string().min(1),
    INNGEST_DEV: z.string(),
    STRIPE_WEBHOOK_SECRET: z.string().min(1),
    GOOGLE_CLIENT_ID: z.string().min(1),
    GOOGLE_CLIENT_SECRET: z.string().min(1)
  },
  experimental__runtimeEnv: {}
});
