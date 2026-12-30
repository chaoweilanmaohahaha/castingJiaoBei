import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../game/store';
import { REGIONS } from '../game/terms';
import { MAX_FAILS, SHENG_TO_WIN, deriveSides, displayName, pickOutcome } from '../game/logic';
import { modeLabel, outcomeCopy, verdictCopy, verdictTone } from '../game/copy';
import { random } from '../game/rng';
import {
  IDLE_POSE,
  buildFlightKeyframes,
  landingPose,
  normalizePose,
  poseTransform,
  type RestPose,
  type Role,
} from '../game/pose';
import type { Face, Session } from '../game/types';
import { outcomeSfx, playSfx } from '../audio/sfx';
import { downloadShareCard } from '../share/card';
import { useEffectiveMotion } from '../hooks/useEffectiveMotion';
import { AltarDecor } from './AltarDecor';
import { Cup } from './Cup';
import { OutcomeStamp } from './OutcomeStamp';
import { Sequence } from './Sequence';
import { TopBar } from './TopBar';
import { IconArrowUp, IconDownload } from './icons';

interface AltarScreenProps {
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function faceLabel(face: Face): string {
  if (face === 'flat') return '平面朝天（阳）';
  if (face === 'convex') return '凸面朝天（阴）';
  return '直立';
}

function initialPose(session: Session, role: Role): RestPose {
  const last = session.throws[session.throws.length - 1];
  if (!last) return IDLE_POSE[role];
  return landingPose(role, role === 'left' ? last.left : last.right);
}

export function AltarScreen(props: AltarScreenProps) {
  const session = useGame((s) => s.session);
  if (!session) return null;
  return <AltarInner key={session.id} session={session} {...props} />;
}

function AltarInner({ session, onOpenHistory, onOpenSettings }: AltarScreenProps & { session: Session }) {
  const region = useGame((s) => s.settings.region);
  const recordThrow = useGame((s) => s.recordThrow);
  const abandon = useGame((s) => s.abandon);
  const askAgain = useGame((s) => s.askAgain);
  const terms = REGIONS[region];
  const motionOn = useEffectiveMotion();

  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const restRef = useRef<{ left: RestPose; right: RestPose }>({
    left: initialPose(session, 'left'),
    right: initialPose(session, 'right'),
  });
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const chargeRef = useRef(0);
  const chargeRaf = useRef<number | null>(null);
  const chargeStart = useRef<number | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const [throwing, setThrowing] = useState(false);
  const [charging, setCharging] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    const rest = restRef.current;
    if (leftRef.current) leftRef.current.style.transform = poseTransform(rest.left);
    if (rightRef.current) rightRef.current.style.transform = poseTransform(rest.right);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (chargeRaf.current !== null) cancelAnimationFrame(chargeRaf.current);
    };
  }, []);

  const throws = session.throws;
  const last = throws.length > 0 ? throws[throws.length - 1] : undefined;
  const ended = session.status === 'ended';
  const verdict = session.verdict;

  const copy = useMemo(() => (last ? outcomeCopy(last.outcome, terms, random) : null), [last, terms]);
  const vcopy = ended && verdict ? verdictCopy(verdict, session.mode, terms) : null;

  const setChargeVisual = (value: number) => {
    btnRef.current?.style.setProperty('--charge', value.toFixed(3));
  };

  const stopCharge = useCallback(() => {
    if (chargeRaf.current !== null) {
      cancelAnimationFrame(chargeRaf.current);
      chargeRaf.current = null;
    }
    chargeStart.current = null;
    setCharging(false);
  }, []);

  const resetCharge = useCallback(() => {
    stopCharge();
    chargeRef.current = 0;
    setChargeVisual(0);
  }, [stopCharge]);

  const beginCharge = useCallback(() => {
    if (busyRef.current) return;
    const state = useGame.getState();
    if (!state.session || state.session.status !== 'active') return;
    chargeStart.current = performance.now();
    setCharging(true);
    const tick = (now: number) => {
      if (chargeStart.current === null) return;
      const p = Math.min(1, (now - chargeStart.current) / 750);
      chargeRef.current = p;
      setChargeVisual(p);
      if (p < 1) chargeRaf.current = requestAnimationFrame(tick);
    };
    chargeRaf.current = requestAnimationFrame(tick);
  }, []);

  const performThrow = useCallback(async () => {
    if (busyRef.current) return;
    const state = useGame.getState();
    const current = state.session;
    if (!current || current.status !== 'active') return;
    busyRef.current = true;

    const outcome = pickOutcome(random(), state.settings.liEnabled);
    const sides = deriveSides(outcome, random());
    const toL = normalizePose(landingPose('left', sides.left));
    const toR = normalizePose(landingPose('right', sides.right));
    const from = restRef.current;
    const charged = chargeRef.current;

    setThrowing(true);
    resetCharge();

    try {
      const leftEl = leftRef.current;
      const rightEl = rightRef.current;

      if (!motionOn || !leftEl || !rightEl) {
        if (leftEl) leftEl.style.transform = poseTransform(toL);
        if (rightEl) rightEl.style.transform = poseTransform(toR);
        playSfx('clackSoft');
        await wait(380);
      } else {
        const duration = 1480 - Math.round(140 * charged);
        const lift = 64 + 36 * charged;
        const animL = leftEl.animate(
          buildFlightKeyframes(from.left, toL, { lift, turns: 2, direction: 1 }),
          { duration, fill: 'both', easing: 'linear' },
        );
        const animR = rightEl.animate(
          buildFlightKeyframes(from.right, toR, { lift: lift * 1.06, turns: 2, direction: -1 }),
          { duration, fill: 'both', easing: 'linear', delay: 70 },
        );
        const landAt = duration * 0.58;
        const timers = [
          window.setTimeout(() => playSfx('clack'), landAt),
          window.setTimeout(() => playSfx('clackSoft'), landAt + 70),
          window.setTimeout(() => playSfx('clackSoft'), landAt + duration * 0.2),
          window.setTimeout(() => playSfx('clackSoft'), duration + 40),
        ];
        await Promise.allSettled([animL.finished, animR.finished]);
        timers.forEach((id) => window.clearTimeout(id));
        leftEl.style.transform = poseTransform(toL);
        rightEl.style.transform = poseTransform(toR);
        animL.cancel();
        animR.cancel();
      }

      if (!mountedRef.current) return;
      restRef.current = { left: toL, right: toR };
      recordThrow(outcome, sides);
      playSfx(outcomeSfx(outcome));
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setThrowing(false);
    }
  }, [motionOn, recordThrow, resetCharge]);

  const handleBtnDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    beginCharge();
  };

  const handleBtnUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (chargeStart.current === null) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    stopCharge();
    void performThrow();
  };

  const handleBtnCancel = () => {
    resetCharge();
  };

  const handleBtnClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) {
      chargeRef.current = 0;
      void performThrow();
    }
  };

  const handleStageDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (busyRef.current || ended) return;
    swipeStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleStageUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || busyRef.current || ended) return;
    const dy = e.clientY - start.y;
    const dx = e.clientX - start.x;
    if (dy < -40 && Math.abs(dx) < 90) {
      chargeRef.current = 0;
      void performThrow();
    }
  };

  const handleStageCancel = () => {
    swipeStart.current = null;
  };

  const handleAbandon = () => {
    if (busyRef.current) return;
    if (session.status === 'active' && session.throws.length > 0) {
      const ok = window.confirm('放弃本局？已掷的杯不记入记录。');
      if (!ok) return;
    }
    playSfx('ui');
    abandon();
  };

  const handleShare = async () => {
    if (!ended || !verdict || !vcopy) return;
    setSharing(true);
    try {
      await downloadShareCard({ session, terms, verdict: vcopy, verdictKey: verdict });
      setShared(true);
      window.setTimeout(() => setShared(false), 2200);
    } catch {
      setShared(false);
    } finally {
      setSharing(false);
    }
  };

  const shengDots = Array.from({ length: SHENG_TO_WIN }, (_, i) => i < session.shengStreak);
  const failDots = Array.from({ length: MAX_FAILS }, (_, i) => i < session.failStreak);
  const omen = last?.outcome === 'li';

  return (
    <main className="altar">
      <TopBar onBack={handleAbandon} onOpenHistory={onOpenHistory} onOpenSettings={onOpenSettings} />

      <header className="question-card">
        <div className="question-card__meta">
          <span className="question-card__who">「{displayName(session.username)}」问</span>
          <span className="tag">{modeLabel(session.mode, terms)}</span>
        </div>
        <h1 className="question-card__text">{session.question}</h1>
      </header>

      <div className="streak-bar">
        {session.mode === 'triple' ? (
          <>
            <div className="streak">
              <span className="streak__label">连{terms.sheng}</span>
              <span className="streak__dots" aria-label={`已连得${session.shengStreak}个${terms.sheng}`}>
                {shengDots.map((on, i) => (
                  <i key={i} className={`streak__dot ${on ? 'streak__dot--on' : ''}`} />
                ))}
              </span>
              <span className="streak__count">
                {session.shengStreak}/{SHENG_TO_WIN}
              </span>
            </div>
            <div className="streak streak--fail">
              <span className="streak__label">不允</span>
              <span className="streak__dots" aria-label={`已连续不允${session.failStreak}次`}>
                {failDots.map((on, i) => (
                  <i key={i} className={`streak__dot streak__dot--fail ${on ? 'streak__dot--on' : ''}`} />
                ))}
              </span>
            </div>
          </>
        ) : (
          <span className="streak__single">一掷定音 · 见{terms.sheng}即允</span>
        )}
      </div>

      <div
        className={`altar-scene ${omen ? 'altar-scene--omen' : ''} ${throwing || last ? 'altar-scene--active' : ''}`}
        onPointerDown={handleStageDown}
        onPointerUp={handleStageUp}
        onPointerCancel={handleStageCancel}
      >
        <AltarDecor />
        <Cup ref={leftRef} label="左杯" />
        <Cup ref={rightRef} label="右杯" />
      </div>

      <p className="orientation">
        {last && !throwing ? (
          <>
            <span>左杯 · {faceLabel(last.left)}</span>
            <i aria-hidden="true" />
            <span>右杯 · {faceLabel(last.right)}</span>
          </>
        ) : null}
      </p>

      <section className="result-panel" aria-live="polite" aria-atomic="true">
        {ended && vcopy && verdict ? (
          <motion.div
            key="ended"
            className={`ended is-${verdictTone(verdict)}`}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          >
            <div className="ended__head">
              <div className="stamp__seal stamp__seal--final">
                <span>{vcopy.stamp}</span>
              </div>
              <div className="ended__text">
                <h2 className="ended__title">{vcopy.title}</h2>
                <p className="ended__line">{vcopy.line}</p>
              </div>
            </div>
            <div className="ended__seq">
              <Sequence throws={throws} terms={terms} />
              <span className="ended__count">共掷 {throws.length} 杯</span>
            </div>
            <div className="ended__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  playSfx('ui');
                  askAgain();
                }}
              >
                再问一事
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => void handleShare()} disabled={sharing}>
                <IconDownload width={17} height={17} />
                {shared ? '已保存' : sharing ? '生成中…' : '保存结果图'}
              </button>
            </div>
          </motion.div>
        ) : throwing ? (
          <p className="placeholder placeholder--throwing">杯落案上，静候回音…</p>
        ) : last && copy ? (
          <div className="result-stack">
            <OutcomeStamp
              key={last.index}
              outcome={last.outcome}
              terms={terms}
              line={copy.line}
              advice={copy.advice}
              animate={motionOn}
            />
            <div className="result-seq">
              <Sequence throws={throws} terms={terms} />
              <span className="result-seq__label">已掷 {throws.length} 杯</span>
            </div>
          </div>
        ) : (
          <div className="placeholder">
            <p className="placeholder__main">双手捧杯，轻抛落案</p>
            <p className="placeholder__sub">点击下方「{terms.action}」，或在香案上向上滑动抛杯</p>
          </div>
        )}
      </section>

      {ended ? null : (
        <footer className="throw-footer">
          <button
            ref={btnRef}
            type="button"
            className={`throw-btn ${charging ? 'throw-btn--charging' : ''} ${throwing ? 'throw-btn--busy' : ''}`}
            onPointerDown={handleBtnDown}
            onPointerUp={handleBtnUp}
            onPointerCancel={handleBtnCancel}
            onClick={handleBtnClick}
            disabled={throwing}
            aria-label={`${terms.action}：点击抛杯，长按可蓄力`}
          >
            <span className="throw-btn__ring" aria-hidden="true" />
            <span className="throw-btn__label">{throwing ? '杯落…' : terms.action}</span>
          </button>
          <p className="throw-hint">
            <IconArrowUp width={14} height={14} />
            点击{terms.action} · 长按蓄力 · 上滑亦可
          </p>
          <button type="button" className="link-btn" onClick={handleAbandon} disabled={throwing}>
            放弃本局
          </button>
        </footer>
      )}
    </main>
  );
}
