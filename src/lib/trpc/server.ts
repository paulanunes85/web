import { appRouter } from '@cineboard/api';
import { createCallerFactory, createContext } from '@cineboard/api/trpc';
import { auth } from '@/lib/auth';

const createCaller = createCallerFactory(appRouter);

export async function createServerCaller() {
  const session = await auth();
  const ctx = createContext(session);
  return createCaller(ctx);
}
