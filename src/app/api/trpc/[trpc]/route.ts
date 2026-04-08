import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from '@cineboard/api';
import { createContext } from '@cineboard/api/trpc';
import { auth } from '@/lib/auth';
import {
  trpcAuthRateLimiter,
  getClientIp,
  rateLimitResponse,
} from '@/lib/rate-limit';

/**
 * tRPC procedure paths that are subject to auth rate limiting.
 * These correspond to public mutations on the `auth` router that accept
 * credentials / registration data and are attractive brute-force targets.
 */
const RATE_LIMITED_PROCEDURES = new Set<string>([
  'auth.register',
  'auth.verifyCredentials',
]);

/**
 * Extract the tRPC procedure path from the request URL.
 *
 * For GET/POST batch calls the path segment after `/api/trpc/` may contain
 * a comma-separated list of procedure names (batching). We return all of
 * them so each can be checked against the rate-limited set.
 */
function extractProcedurePaths(req: Request): string[] {
  const url = new URL(req.url);
  // The pathname looks like /api/trpc/<procedureName> or /api/trpc/<a>,<b>
  const trpcPath = url.pathname.replace(/^\/api\/trpc\//, '');
  if (!trpcPath) return [];
  return trpcPath.split(',');
}

/**
 * Returns `true` when the incoming request targets at least one
 * rate-limited auth procedure.
 */
function isAuthProcedure(req: Request): boolean {
  const paths = extractProcedurePaths(req);
  return paths.some((p) => RATE_LIMITED_PROCEDURES.has(p));
}

const handler = async (req: Request): Promise<Response> => {
  // Apply rate limiting only to auth-related mutations
  if (isAuthProcedure(req)) {
    const ip = getClientIp(req);
    const result = trpcAuthRateLimiter.check(ip);

    if (!result.success) {
      return rateLimitResponse(result.resetAt);
    }
  }

  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req,
    router: appRouter,
    createContext: async () => createContext(await auth()),
  });
};

export { handler as GET, handler as POST };
