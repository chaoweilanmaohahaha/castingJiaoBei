import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { applyThrow, createSession, type RollSides } from './logic';
import type { Mode, Outcome, Session, Settings } from './types';

export type Screen = 'setup' | 'altar';

interface GameState {
  screen: Screen;
  session: Session | null;
  history: Session[];
  lastUsername: string;
  lastMode: Mode;
  settings: Settings;
  startSession: (input: { username: string; question: string; mode: Mode }) => void;
  recordThrow: (outcome: Outcome, sides: RollSides) => void;
  askAgain: () => void;
  abandon: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  clearHistory: () => void;
}

export const DEFAULT_SETTINGS: Settings = {
  region: 'chaoshan',
  liEnabled: false,
  sound: true,
  motion: true,
};

const HISTORY_LIMIT = 100;

function newId(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

export const useGame = create<GameState>()(
  persist(
    (set) => ({
      screen: 'setup',
      session: null,
      history: [],
      lastUsername: '',
      lastMode: 'single',
      settings: DEFAULT_SETTINGS,
      startSession: ({ username, question, mode }) =>
        set({
          screen: 'altar',
          lastUsername: username,
          lastMode: mode,
          session: createSession({
            id: newId(),
            username: username.trim(),
            question: question.trim(),
            mode,
            now: Date.now(),
          }),
        }),
      recordThrow: (outcome, sides) =>
        set((state) => {
          if (!state.session || state.session.status === 'ended') return state;
          const next = applyThrow(state.session, outcome, sides, Date.now());
          if (next.status !== 'ended') return { session: next };
          return { session: next, history: [next, ...state.history].slice(0, HISTORY_LIMIT) };
        }),
      askAgain: () => set({ screen: 'setup', session: null }),
      abandon: () => set({ screen: 'setup', session: null }),
      updateSettings: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'diu-shengbei-store',
      version: 1,
      partialize: (s) => ({
        screen: s.screen,
        session: s.session,
        history: s.history,
        lastUsername: s.lastUsername,
        lastMode: s.lastMode,
        settings: s.settings,
      }),
    },
  ),
);
