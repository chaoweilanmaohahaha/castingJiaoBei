import type { Mode, Outcome, Verdict } from './types';
import type { Terms } from './terms';

export interface OutcomeCopy {
  line: string;
  advice: string;
}

const LINES: Record<Outcome, string[]> = {
  sheng: [
    '阴阳相济，一平一凸，老爷点头了。',
    '{sheng}落地，此事有允。',
    '一杯落定，神明应了。',
    '杯象分明，可向前行。',
    '诚心所问，已有回音。',
    '气顺杯正，此事可行。',
  ],
  xiao: [
    '两平面朝天，老爷笑而不答。',
    '笑杯当前，问话还没问到点子上。',
    '神明一笑，时机或未到。',
    '杯象不明，所问尚欠分明。',
    '笑而不语，且再想想怎么问。',
  ],
  yin: [
    '两凸朝上，气色沉滞，此事不允。',
    '{yin}落地，神明摇头。',
    '杯象沉重，所问之事暂不相合。',
    '此杯不吉，宜止步三思。',
    '{yin}已现，所求未得应允。',
  ],
  li: ['双杯自立，此象罕见，神明有感。', '一杯立于案上，谓之{li}，当心存敬畏。'],
};

const ADVICE: Record<Outcome, string[]> = {
  sheng: ['可依所问之事，安心去办。', '心中所愿已得回应，放手去做。'],
  xiao: ['把问题说得更具体些，重新禀明后再掷。', '先厘清心中所求，再来问杯。', '稍候片刻，换一种问法。'],
  yin: ['此事暂不宜行，可换个方向再问。', '先缓一缓，改日再来请示。', '反省所问之事，勿强求。'],
  li: ['此乃异象，不妨静心自省，或改日再问。'],
};

export function fill(text: string, terms: Terms): string {
  return text
    .replaceAll('{sheng}', terms.sheng)
    .replaceAll('{xiao}', terms.xiao)
    .replaceAll('{yin}', terms.yin)
    .replaceAll('{li}', terms.li);
}

export function outcomeCopy(outcome: Outcome, terms: Terms, pick: (n: number) => number): OutcomeCopy {
  const lines = LINES[outcome];
  const advice = ADVICE[outcome];
  return {
    line: fill(lines[Math.floor(pick(lines.length)) % lines.length], terms),
    advice: fill(advice[Math.floor(pick(advice.length)) % advice.length], terms),
  };
}

export interface VerdictCopy {
  title: string;
  line: string;
  stamp: string;
}

export function verdictCopy(verdict: Verdict, mode: Mode, terms: Terms): VerdictCopy {
  switch (verdict) {
    case 'granted':
      return mode === 'triple'
        ? { title: `三${terms.sheng} · 允杯`, line: `连得三${terms.sheng}，所求之事确有回应。`, stamp: '允' }
        : { title: `${terms.sheng} · 允`, line: '老爷已允，所问之事可行。', stamp: '允' };
    case 'denied':
      return { title: `${terms.yin} · 不允`, line: '此事未得应允，宜止步或另作打算。', stamp: '不允' };
    case 'unclear':
      return { title: `${terms.xiao} · 不明`, line: '老爷笑而不答，请把问题说清后再问。', stamp: '不明' };
    case 'no-answer':
      return { title: '三掷不允 · 止', line: '连问不成，视为神明不应，改日再来。', stamp: '止' };
    case 'li':
      return { title: `${terms.li} · 异象`, line: '杯自立于案，神明显灵，心存敬畏。', stamp: '异象' };
  }
}

export function verdictTone(verdict: Verdict): Outcome {
  switch (verdict) {
    case 'granted':
      return 'sheng';
    case 'denied':
      return 'yin';
    case 'unclear':
      return 'xiao';
    case 'no-answer':
      return 'yin';
    case 'li':
      return 'li';
  }
}

export function modeLabel(mode: Mode, terms: Terms): string {
  return mode === 'triple' ? `三${terms.sheng}` : '单杯问事';
}

export const QUESTION_TEMPLATES: { chip: string; text: string }[] = [
  { chip: '问运程', text: '今年运程是否顺遂？' },
  { chip: '问出行', text: '此次出行是否平安？' },
  { chip: '问婚嫁', text: '这门亲事是否合适？' },
  { chip: '问生意', text: '这笔生意是否可做？' },
  { chip: '问择日', text: '此事是否宜今日定夺？' },
  { chip: '问身体', text: '近日身体是否安好？' },
];
