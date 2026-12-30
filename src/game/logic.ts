import type { Face, Mode, Outcome, Session, ThrowRecord, Verdict } from './types';

export const SHENG_TO_WIN = 3;
export const MAX_FAILS = 3;
export const MAX_THROWS = 9;
export const LI_PROBABILITY = 0.001;

export interface RollSides {
  left: Face;
  right: Face;
}

export function pickOutcome(r: number, liEnabled: boolean): Outcome {
  const liP = liEnabled ? LI_PROBABILITY : 0;
  if (r < liP) return 'li';
  const t = (r - liP) / (1 - liP);
  if (t < 0.5) return 'sheng';
  if (t < 0.75) return 'xiao';
  return 'yin';
}

export function deriveSides(outcome: Outcome, coin: number): RollSides {
  switch (outcome) {
    case 'sheng':
      return coin < 0.5 ? { left: 'flat', right: 'convex' } : { left: 'convex', right: 'flat' };
    case 'xiao':
      return { left: 'flat', right: 'flat' };
    case 'yin':
      return { left: 'convex', right: 'convex' };
    case 'li':
      return { left: 'stand', right: 'stand' };
  }
}

export function outcomeFromSides(left: Face, right: Face): Outcome {
  if (left === 'stand' || right === 'stand') return 'li';
  if (left === 'flat' && right === 'flat') return 'xiao';
  if (left === 'convex' && right === 'convex') return 'yin';
  return 'sheng';
}

export function createSession(input: {
  id: string;
  username: string;
  question: string;
  mode: Mode;
  now: number;
}): Session {
  return {
    id: input.id,
    username: input.username,
    question: input.question,
    mode: input.mode,
    startedAt: input.now,
    throws: [],
    shengStreak: 0,
    failStreak: 0,
    status: 'active',
    verdict: null,
    endedAt: null,
  };
}

function finish(session: Session, verdict: Verdict, now: number): Session {
  return { ...session, status: 'ended', verdict, endedAt: now };
}

export function applyThrow(session: Session, outcome: Outcome, sides: RollSides, now: number): Session {
  if (session.status === 'ended') return session;

  const record: ThrowRecord = {
    index: session.throws.length + 1,
    outcome,
    left: sides.left,
    right: sides.right,
    at: now,
  };
  const throws = [...session.throws, record];
  const next: Session = { ...session, throws };

  if (outcome === 'li') return finish(next, 'li', now);

  if (session.mode === 'single') {
    const verdict: Verdict = outcome === 'sheng' ? 'granted' : outcome === 'xiao' ? 'unclear' : 'denied';
    return finish(next, verdict, now);
  }

  const shengStreak = outcome === 'sheng' ? session.shengStreak + 1 : 0;
  const failStreak = outcome === 'sheng' ? 0 : session.failStreak + 1;
  const updated: Session = { ...next, shengStreak, failStreak };

  if (shengStreak >= SHENG_TO_WIN) return finish(updated, 'granted', now);
  if (failStreak >= MAX_FAILS || throws.length >= MAX_THROWS) return finish(updated, 'no-answer', now);
  return updated;
}

export interface Stats {
  sessions: number;
  totalThrows: number;
  sheng: number;
  xiao: number;
  yin: number;
  li: number;
  granted: number;
  shengRate: number;
  longestShengStreak: number;
}

export function computeStats(history: Session[]): Stats {
  const stats: Stats = {
    sessions: history.length,
    totalThrows: 0,
    sheng: 0,
    xiao: 0,
    yin: 0,
    li: 0,
    granted: 0,
    shengRate: 0,
    longestShengStreak: 0,
  };

  const ordered = [...history].sort((a, b) => a.startedAt - b.startedAt);

  for (const session of ordered) {
    if (session.verdict === 'granted') stats.granted += 1;
    let streak = 0;
    for (const t of session.throws) {
      stats.totalThrows += 1;
      if (t.outcome === 'sheng') {
        stats.sheng += 1;
        streak += 1;
        if (streak > stats.longestShengStreak) stats.longestShengStreak = streak;
      } else {
        if (t.outcome === 'xiao') stats.xiao += 1;
        if (t.outcome === 'yin') stats.yin += 1;
        if (t.outcome === 'li') stats.li += 1;
        streak = 0;
      }
    }
  }

  stats.shengRate = stats.totalThrows === 0 ? 0 : stats.sheng / stats.totalThrows;
  return stats;
}

const YES_NO_MARKERS = /(是否|能否|可否|能不能|会不会|可不可以|该不该|要不要|有没有|是不是|好不好|行不行)/;
const YES_NO_ENDINGS = /(吗|么|嘛)\s*[？?。.！!]*$/;

export function looksYesNo(question: string): boolean {
  const t = question.trim();
  if (!t) return false;
  return YES_NO_MARKERS.test(t) || YES_NO_ENDINGS.test(t);
}

export function displayName(username: string): string {
  const trimmed = username.trim();
  return trimmed.length > 0 ? trimmed : '弟子';
}
