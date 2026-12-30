import { describe, expect, it } from 'vitest';
import {
  applyThrow,
  computeStats,
  createSession,
  deriveSides,
  looksYesNo,
  MAX_THROWS,
  outcomeFromSides,
  pickOutcome,
} from './logic';
import type { Mode, Outcome, Session } from './types';

function newSession(mode: Mode): Session {
  return createSession({ id: 't', username: '', question: '此事是否可行？', mode, now: 1000 });
}

function throwOnce(session: Session, outcome: Outcome, at: number): Session {
  return applyThrow(session, outcome, deriveSides(outcome, 0.3), at);
}

function sequence(mode: Mode, outcomes: Outcome[]): Session {
  let s = newSession(mode);
  outcomes.forEach((o, i) => {
    s = throwOnce(s, o, 2000 + i);
  });
  return s;
}

describe('pickOutcome', () => {
  it('splits 50 / 25 / 25 when 立杯 is off', () => {
    expect(pickOutcome(0.0, false)).toBe('sheng');
    expect(pickOutcome(0.4999, false)).toBe('sheng');
    expect(pickOutcome(0.5, false)).toBe('xiao');
    expect(pickOutcome(0.7499, false)).toBe('xiao');
    expect(pickOutcome(0.75, false)).toBe('yin');
    expect(pickOutcome(0.9999, false)).toBe('yin');
  });

  it('never returns 立杯 when disabled', () => {
    for (let i = 0; i < 100; i += 1) {
      expect(pickOutcome(i / 100, false)).not.toBe('li');
    }
  });

  it('reserves a tiny slice for 立杯 when enabled and keeps the rest proportional', () => {
    expect(pickOutcome(0.0005, true)).toBe('li');
    expect(pickOutcome(0.0011, true)).toBe('sheng');
    expect(pickOutcome(0.5, true)).toBe('sheng');
    expect(pickOutcome(0.5007, true)).toBe('xiao');
    expect(pickOutcome(0.751, true)).toBe('yin');
    expect(pickOutcome(0.9999, true)).toBe('yin');
  });

  it('produces the expected long-run distribution', () => {
    const counts: Record<Outcome, number> = { sheng: 0, xiao: 0, yin: 0, li: 0 };
    const n = 40000;
    for (let i = 0; i < n; i += 1) {
      counts[pickOutcome((i + 0.5) / n, true)] += 1;
    }
    expect(counts.sheng / n).toBeCloseTo(0.4995, 2);
    expect(counts.xiao / n).toBeCloseTo(0.24975, 2);
    expect(counts.yin / n).toBeCloseTo(0.24975, 2);
    expect(counts.li / n).toBeCloseTo(0.001, 3);
  });
});

describe('sides', () => {
  it('maps every outcome back to itself through its landed faces', () => {
    for (const outcome of ['sheng', 'xiao', 'yin', 'li'] as Outcome[]) {
      for (const coin of [0, 0.25, 0.5, 0.75, 0.99]) {
        const sides = deriveSides(outcome, coin);
        expect(outcomeFromSides(sides.left, sides.right)).toBe(outcome);
      }
    }
  });

  it('alternates which cup is flat for 圣杯', () => {
    expect(deriveSides('sheng', 0.2)).toEqual({ left: 'flat', right: 'convex' });
    expect(deriveSides('sheng', 0.8)).toEqual({ left: 'convex', right: 'flat' });
  });
});

describe('单杯问事', () => {
  it('settles on the very first throw', () => {
    expect(sequence('single', ['sheng'])).toMatchObject({ status: 'ended', verdict: 'granted' });
    expect(sequence('single', ['xiao'])).toMatchObject({ status: 'ended', verdict: 'unclear' });
    expect(sequence('single', ['yin'])).toMatchObject({ status: 'ended', verdict: 'denied' });
    expect(sequence('single', ['li'])).toMatchObject({ status: 'ended', verdict: 'li' });
  });

  it('ignores throws after the session ended', () => {
    const ended = sequence('single', ['sheng']);
    const again = throwOnce(ended, 'yin', 9999);
    expect(again).toBe(ended);
    expect(again.throws).toHaveLength(1);
  });
});

describe('三圣杯', () => {
  it('grants on three consecutive 圣杯', () => {
    const s = sequence('triple', ['sheng', 'sheng', 'sheng']);
    expect(s.status).toBe('ended');
    expect(s.verdict).toBe('granted');
    expect(s.throws).toHaveLength(3);
  });

  it('keeps going and tracks streaks while undecided', () => {
    const s = sequence('triple', ['sheng', 'sheng']);
    expect(s.status).toBe('active');
    expect(s.shengStreak).toBe(2);
    expect(s.verdict).toBeNull();
  });

  it('resets the 圣杯 streak when 笑杯 or 阴杯 appears', () => {
    const s = sequence('triple', ['sheng', 'sheng', 'xiao']);
    expect(s.status).toBe('active');
    expect(s.shengStreak).toBe(0);
    expect(s.failStreak).toBe(1);
  });

  it('stops after three consecutive non-圣杯 throws', () => {
    expect(sequence('triple', ['xiao', 'yin', 'xiao'])).toMatchObject({ status: 'ended', verdict: 'no-answer' });
    expect(sequence('triple', ['sheng', 'sheng', 'yin', 'yin', 'yin'])).toMatchObject({
      status: 'ended',
      verdict: 'no-answer',
    });
  });

  it('clears the failure count once a 圣杯 lands', () => {
    const s = sequence('triple', ['xiao', 'yin', 'sheng', 'xiao']);
    expect(s.status).toBe('active');
    expect(s.failStreak).toBe(1);
    expect(s.shengStreak).toBe(0);
  });

  it('never runs forever even with alternating results', () => {
    const s = sequence('triple', ['sheng', 'xiao', 'sheng', 'xiao', 'sheng', 'xiao', 'sheng', 'xiao', 'sheng', 'xiao']);
    expect(s.status).toBe('ended');
    expect(s.verdict).toBe('no-answer');
    expect(s.throws).toHaveLength(MAX_THROWS);
  });

  it('treats 立杯 as an immediate omen', () => {
    const s = sequence('triple', ['sheng', 'li']);
    expect(s.status).toBe('ended');
    expect(s.verdict).toBe('li');
    expect(s.throws).toHaveLength(2);
  });
});

describe('computeStats', () => {
  it('aggregates throws, verdicts and streaks across sessions', () => {
    const history: Session[] = [
      sequence('triple', ['sheng', 'sheng', 'sheng']),
      sequence('single', ['yin']),
      sequence('triple', ['sheng', 'sheng', 'xiao', 'sheng']),
    ];
    const stats = computeStats(history);
    expect(stats.sessions).toBe(3);
    expect(stats.totalThrows).toBe(8);
    expect(stats.sheng).toBe(6);
    expect(stats.xiao).toBe(1);
    expect(stats.yin).toBe(1);
    expect(stats.li).toBe(0);
    expect(stats.granted).toBe(1);
    expect(stats.longestShengStreak).toBe(3);
    expect(stats.shengRate).toBeCloseTo(6 / 8, 5);
  });

  it('handles an empty history', () => {
    expect(computeStats([])).toMatchObject({ sessions: 0, totalThrows: 0, shengRate: 0, longestShengStreak: 0 });
  });
});

describe('looksYesNo', () => {
  it('accepts clear yes/no questions', () => {
    expect(looksYesNo('今年运程是否顺遂？')).toBe(true);
    expect(looksYesNo('这笔生意可做吗')).toBe(true);
    expect(looksYesNo('能不能成')).toBe(true);
  });

  it('rejects open-ended questions', () => {
    expect(looksYesNo('今年运程如何？')).toBe(false);
    expect(looksYesNo('我该怎么办')).toBe(false);
    expect(looksYesNo('   ')).toBe(false);
  });
});
