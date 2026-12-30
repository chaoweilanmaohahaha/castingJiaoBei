import { useId } from 'react';
import type { Ref } from 'react';

const CRESCENT = 'M 22 8 A 58 42 0 0 1 22 92 A 26 42 0 0 0 22 8 Z';
const SERIF = "'Songti SC', 'STSong', 'Noto Serif SC', 'SimSun', serif";

export interface CupProps {
  ref?: Ref<HTMLDivElement>;
  label: string;
}

export function Cup({ ref, label }: CupProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const flatId = `cup-flat-${uid}`;
  const convexId = `cup-convex-${uid}`;

  return (
    <div className="cup" ref={ref} role="img" aria-label={label}>
      <div className="cup__face cup__face--flat">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id={`${flatId}-g`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f6d79c" />
              <stop offset="0.5" stopColor="#dcaa61" />
              <stop offset="1" stopColor="#b27d3b" />
            </linearGradient>
            <radialGradient id={`${flatId}-h`} cx="0.64" cy="0.32" r="0.8">
              <stop offset="0" stopColor="#fff3d6" stopOpacity="0.65" />
              <stop offset="0.55" stopColor="#fff3d6" stopOpacity="0" />
              <stop offset="1" stopColor="#4d2a0b" stopOpacity="0.32" />
            </radialGradient>
          </defs>
          <path d={CRESCENT} fill={`url(#${flatId}-g)`} stroke="#6f4419" strokeWidth="2" strokeLinejoin="round" />
          <path d={CRESCENT} fill={`url(#${flatId}-h)`} />
          <path d="M 34 20 A 44 32 0 0 1 34 80" fill="none" stroke="#6f4419" strokeOpacity="0.3" strokeWidth="1.6" />
          <text
            x="63"
            y="57"
            textAnchor="middle"
            fontSize="21"
            fontFamily={SERIF}
            fontWeight="700"
            fill="#6f4419"
            fillOpacity="0.66"
          >
            圣
          </text>
        </svg>
      </div>
      <div className="cup__face cup__face--convex">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <radialGradient id={`${convexId}-g`} cx="0.68" cy="0.36" r="0.78">
              <stop offset="0" stopColor="#edc07e" />
              <stop offset="0.4" stopColor="#c08a48" />
              <stop offset="0.8" stopColor="#8a5a27" />
              <stop offset="1" stopColor="#5f3a15" />
            </radialGradient>
          </defs>
          <path d={CRESCENT} fill={`url(#${convexId}-g)`} stroke="#4f2e0e" strokeWidth="2" strokeLinejoin="round" />
          <path
            d="M 36 26 A 40 30 0 0 1 36 68"
            fill="none"
            stroke="#ffe7bd"
            strokeOpacity="0.42"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path d="M 70 22 A 48 36 0 0 1 70 78" fill="none" stroke="#3d240b" strokeOpacity="0.28" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}
