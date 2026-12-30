import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { QUESTION_TEMPLATES, modeLabel } from '../game/copy';
import { displayName, looksYesNo } from '../game/logic';
import { useGame } from '../game/store';
import type { Mode } from '../game/types';
import { REGIONS } from '../game/terms';
import { playSfx } from '../audio/sfx';
import { TopBar } from './TopBar';

interface SetupScreenProps {
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export function SetupScreen({ onOpenHistory, onOpenSettings }: SetupScreenProps) {
  const lastUsername = useGame((s) => s.lastUsername);
  const lastMode = useGame((s) => s.lastMode);
  const region = useGame((s) => s.settings.region);
  const startSession = useGame((s) => s.startSession);
  const terms = REGIONS[region];

  const [username, setUsername] = useState(lastUsername);
  const [question, setQuestion] = useState('');
  const [mode, setMode] = useState<Mode>(lastMode);

  const trimmed = question.trim();
  const ready = trimmed.length > 0;
  const clearQuestion = useMemo(() => looksYesNo(trimmed), [trimmed]);
  const name = displayName(username);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ready) return;
    playSfx('ui');
    startSession({ username, question: trimmed, mode });
  };

  return (
    <main className="setup">
      <TopBar onOpenHistory={onOpenHistory} onOpenSettings={onOpenSettings} />

      <section className="setup__hero">
        <div className="hero__seal" aria-hidden="true">
          <span>圣</span>
          <span>杯</span>
        </div>
        <h1 className="hero__title">丢圣杯</h1>
        <p className="hero__subtitle">
          {terms.label} · {terms.action}问事
        </p>
      </section>

      <form className="setup__card" onSubmit={submit} noValidate>
        <label className="field">
          <span className="field__label">
            用户名 <span className="field__optional">可留空</span>
          </span>
          <input
            className="input"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="留空则以「弟子」相称"
            maxLength={16}
            autoComplete="off"
          />
        </label>

        <label className="field">
          <span className="field__label">所问之事</span>
          <textarea
            className="textarea"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="例：今年运程是否顺遂？"
            rows={2}
            maxLength={80}
          />
          <span className={`field__hint ${trimmed ? (clearQuestion ? 'field__hint--ok' : 'field__hint--warn') : ''}`}>
            {trimmed
              ? clearQuestion
                ? '问得明白，可入坛问杯。'
                : '建议以「是否……」「……吗」发问，老爷才好应答。'
              : '一事一问 · 以是非问句为佳'}
          </span>
        </label>

        <div className="chips" aria-label="快捷问题">
          {QUESTION_TEMPLATES.map((t) => (
            <button
              key={t.chip}
              type="button"
              className="chip"
              title={t.text}
              aria-label={`填入问题：${t.text}`}
              onClick={() => {
                playSfx('ui');
                setQuestion(t.text);
              }}
            >
              {t.chip}
            </button>
          ))}
        </div>

        <fieldset className="modes">
          <legend className="field__label">问杯方式</legend>
          <div className="modes__grid">
            {(['single', 'triple'] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                className={`mode-card ${mode === m ? 'mode-card--active' : ''}`}
                onClick={() => {
                  playSfx('ui');
                  setMode(m);
                }}
              >
                <span className="mode-card__title">{modeLabel(m, terms)}</span>
                <span className="mode-card__desc">
                  {m === 'single'
                    ? `一掷定音，见${terms.sheng}即允。`
                    : `连得三${terms.sheng}方为允杯，连三不成则止。`}
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <button type="submit" className="btn btn--primary btn--block" disabled={!ready}>
          入坛问杯
        </button>
        <p className="setup__summary">
          {terms.action}时以「{name}」相称 · {modeLabel(mode, terms)}
        </p>
      </form>

      <p className="setup__note">净手诚心 · 一事一问 · 连问不过三</p>
    </main>
  );
}
