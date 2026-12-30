export type Face = 'flat' | 'convex' | 'stand';

export type Outcome = 'sheng' | 'xiao' | 'yin' | 'li';

export type Mode = 'single' | 'triple';

export type Region = 'chaoshan' | 'mintai' | 'minnan';

export type Verdict = 'granted' | 'denied' | 'unclear' | 'no-answer' | 'li';

export type SessionStatus = 'active' | 'ended';

export interface ThrowRecord {
  index: number;
  outcome: Outcome;
  left: Face;
  right: Face;
  at: number;
}

export interface Session {
  id: string;
  username: string;
  question: string;
  mode: Mode;
  startedAt: number;
  throws: ThrowRecord[];
  shengStreak: number;
  failStreak: number;
  status: SessionStatus;
  verdict: Verdict | null;
  endedAt: number | null;
}

export interface Settings {
  region: Region;
  liEnabled: boolean;
  sound: boolean;
  motion: boolean;
}
