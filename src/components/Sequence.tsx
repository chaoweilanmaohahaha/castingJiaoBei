import type { Terms } from '../game/terms';
import type { ThrowRecord } from '../game/types';

interface SequenceProps {
  throws: ThrowRecord[];
  terms: Terms;
}

export function Sequence({ throws, terms }: SequenceProps) {
  if (throws.length === 0) return null;
  return (
    <ol className="seq" aria-label="掷杯经过">
      {throws.map((t) => (
        <li key={t.index} className={`seq__badge is-${t.outcome}`} title={`第 ${t.index} 杯：${terms[t.outcome]}`}>
          {terms[t.outcome].slice(0, 1)}
        </li>
      ))}
    </ol>
  );
}
