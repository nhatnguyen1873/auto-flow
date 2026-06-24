import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { polar, checkout, portal } from '@polar-sh/better-auth';

import { prisma } from '@/lib/prisma';
import { polarClient } from '@/lib/polar';
import { env } from '@/lib/env';

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql' // or "mysql", "postgresql", ...etc
  }),
  baseURL: env.BETTER_AUTH_URL,
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60 // Cache duration in seconds
    }
  },
  emailAndPassword: {
    enabled: true
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET
    }
  },
  user: {
    deleteUser: {
      enabled: true,
      afterDelete: async (user) => {
        await polarClient.customers.deleteExternal({
          externalId: user.id
        });
      }
    }
  },
  plugins: [
    polar({
      client: polarClient,
      createCustomerOnSignUp: true,
      use: [
        checkout({
          products: [
            {
              productId: 'c7680593-c2d1-4d56-b311-58ecf84a9c09',
              slug: 'Auto-Flow' // Custom slug for easy reference in Checkout URL, e.g. /checkout/Auto-Flow
            }
          ],
          authenticatedUsersOnly: true,
          successUrl: env.POLAR_SUCCESS_URL,
          returnUrl: env.POLAR_RETURN_URL
        }),
        portal({ returnUrl: env.POLAR_RETURN_URL })
      ]
    })
  ]
});
