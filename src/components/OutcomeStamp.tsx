import { motion } from 'framer-motion';
import type { Terms } from '../game/terms';
import type { Outcome } from '../game/types';

interface OutcomeStampProps {
  outcome: Outcome;
  terms: Terms;
  line: string;
  advice: string;
  animate: boolean;
}

export function OutcomeStamp({ outcome, terms, line, advice, animate }: OutcomeStampProps) {
  return (
    <div className={`stamp is-${outcome}`}>
      <motion.div
        className="stamp__seal"
        initial={animate ? { scale: 1.7, opacity: 0, rotate: -16 } : false}
        animate={{ scale: 1, opacity: 1, rotate: -5 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
      >
        <span>{terms[outcome]}</span>
      </motion.div>
      <div className="stamp__text">
        <p className="stamp__line">{line}</p>
        <p className="stamp__advice">{advice}</p>
      </div>
    </div>
  );
}
