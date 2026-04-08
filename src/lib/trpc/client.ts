import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@cineboard/api';

export const trpc = createTRPCReact<AppRouter>();

/** Alias used by components */
export const api = trpc;
