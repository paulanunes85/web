import { handlers } from '@/lib/auth';
import {
  authRateLimiter,
  getClientIp,
  rateLimitResponse,
} from '@/lib/rate-limit';

/**
 * Wrap a NextAuth handler with IP-based rate limiting.
 * Only POST requests are rate-limited (sign-in, sign-out, callback);
 * GET requests (CSRF token, session checks) are left unrestricted.
 */
function withRateLimit(
  handler: (req: Request) => Promise<Response>,
): (req: Request) => Promise<Response> {
  return async (req: Request) => {
    const ip = getClientIp(req);
    const result = authRateLimiter.check(ip);

    if (!result.success) {
      return rateLimitResponse(result.resetAt);
    }

    return handler(req);
  };
}

const GET = handlers.GET as (req: Request) => Promise<Response>;
const POST = withRateLimit(handlers.POST as (req: Request) => Promise<Response>);

export { GET, POST };
