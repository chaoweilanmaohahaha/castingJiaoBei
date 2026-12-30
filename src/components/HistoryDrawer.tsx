import { useEffect, useMemo, useState } from 'react';
import { computeStats, displayName } from '../game/logic';
import { modeLabel, verdictCopy, verdictTone } from '../game/copy';
import { useGame } from '../game/store';
import { REGIONS } from '../game/terms';
import { formatDateTime } from '../utils/format';
import { playSfx } from '../audio/sfx';
import { Drawer } from './Drawer';
import { Sequence } from './Sequence';

interface HistoryDrawerProps {
  onClose: () => void;
}

export function HistoryDrawer({ onClose }: HistoryDrawerProps) {
  const history = useGame((s) => s.history);
  const clearHistory = useGame((s) => s.clearHistory);
  const region = useGame((s) => s.settings.region);
  const terms = REGIONS[region];
  const [confirming, setConfirming] = useState(false);
  const stats = useMemo(() => computeStats(history), [history]);

  useEffect(() => {
    if (!confirming) return;
    const timer = window.setTimeout(() => setConfirming(false), 3000);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  return (
    <Drawer title="问杯记录" onClose={onClose}>
      <section className="stats-grid" aria-label="统计">
        <div className="stat">
          <span className="stat__num">{stats.sessions}</span>
          <span className="stat__label">问事次数</span>
        </div>
        <div className="stat">
          <span className="stat__num">{stats.totalThrows}</span>
          <span className="stat__label">总掷杯数</span>
        </div>
        <div className="stat">
          <span className="stat__num">{Math.round(stats.shengRate * 100)}%</span>
          <span className="stat__label">{terms.sheng}率</span>
        </div>
        <div className="stat">
          <span className="stat__num">{stats.longestShengStreak}</span>
          <span className="stat__label">最长连{terms.sheng}</span>
        </div>
      </section>
      <p className="stats-line">
        {terms.sheng} {stats.sheng} · {terms.xiao} {stats.xiao} · {terms.yin} {stats.yin} · {terms.li} {stats.li} · 允杯{' '}
        {stats.granted}
      </p>

      {history.length === 0 ? (
        <p className="empty">尚无记录，先入坛问一杯吧。</p>
      ) : (
        <ol className="history-list">
          {history.map((s) => (
            <li key={s.id} className="history-item">
              <div className="history-item__top">
                <span className="history-item__time">{formatDateTime(s.startedAt)}</span>
                {s.verdict ? (
                  <span className={`history-item__verdict is-${verdictTone(s.verdict)}`}>
                    {verdictCopy(s.verdict, s.mode, terms).title}
                  </span>
                ) : (
                  <span className="history-item__verdict">未完成</span>
                )}
              </div>
              <p className="history-item__q">{s.question}</p>
              <div className="history-item__bottom">
                <span className="history-item__who">
                  「{displayName(s.username)}」· {modeLabel(s.mode, terms)}
                </span>
                <Sequence throws={s.throws} terms={terms} />
              </div>
            </li>
          ))}
        </ol>
      )}

      {history.length > 0 ? (
        <div className="history-clear">
          <button
            type="button"
            className={`btn btn--ghost btn--small ${confirming ? 'btn--danger' : ''}`}
            onClick={() => {
              playSfx('ui');
              if (confirming) {
                clearHistory();
                setConfirming(false);
              } else {
                setConfirming(true);
              }
            }}
          >
            {confirming ? '再点一次 · 确认清空' : '清空全部记录'}
          </button>
        </div>
      ) : null}
    </Drawer>
  );
}
