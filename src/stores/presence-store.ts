import { create } from 'zustand';

interface PresenceUser {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  activeProductionId: string | null;
}

interface PresenceState {
  activeUsers: Map<string, PresenceUser>;
  setPresence: (userId: string, user: PresenceUser) => void;
  removePresence: (userId: string) => void;
  clearPresence: () => void;
}

export const usePresenceStore = create<PresenceState>((set) => ({
  activeUsers: new Map(),
  setPresence: (userId, user) =>
    set((state) => {
      const next = new Map(state.activeUsers);
      next.set(userId, user);
      return { activeUsers: next };
    }),
  removePresence: (userId) =>
    set((state) => {
      const next = new Map(state.activeUsers);
      next.delete(userId);
      return { activeUsers: next };
    }),
  clearPresence: () => set({ activeUsers: new Map() }),
}));
