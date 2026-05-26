import { initTRPC, TRPCError } from '@trpc/server';
import { auth } from '@/lib/auth';
import { polarClient } from '@/lib/polar';

/**
 * This context creator accepts `headers` so it can be reused in both
 * the RSC server caller (where you pass `next/headers`) and the
 * API route handler (where you pass the request headers).
 */
export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await auth.api.getSession({
    headers: opts.headers
  });
  return { session, headers: opts.headers };
};

// Avoid exporting the entire t-object
// since it's not very descriptive.
// For instance, the use of a t variable
// is common in i18n libraries.
const t = initTRPC
  .context<Awaited<ReturnType<typeof createTRPCContext>>>()
  .create({
    /**
     * @see https://trpc.io/docs/server/data-transformers
     */
    // transformer: superjson,
  });

// Base router and procedure helpers
export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;
export const baseProcedure = t.procedure;

export const protectedProcedure = baseProcedure.use(async (opts) => {
  const { ctx } = opts;
  if (!ctx.session || !ctx.session.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be logged in to access this resource'
    });
  }
  return opts.next({
    ctx: {
      session: ctx.session,
      user: ctx.session.user
    }
  });
});

export const premiumProcedure = protectedProcedure.use(async (opts) => {
  const { ctx } = opts;
  try {
    const customerState = await polarClient.customers.getStateExternal({
      externalId: ctx.user.id
    });
    const isPro = !!customerState?.activeSubscriptions?.some(
      (sub) => sub.status === 'active' || sub.status === 'trialing'
    );
    if (!isPro) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Active paid subscription required'
      });
    }
  } catch {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Active paid subscription required'
    });
  }
  return opts.next();
});
