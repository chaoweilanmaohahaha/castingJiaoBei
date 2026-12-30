import { describe, expect, it } from 'vitest';
import { fill, modeLabel, outcomeCopy, verdictCopy } from './copy';
import { REGIONS } from './terms';

describe('copy', () => {
  it('fills regional placeholders', () => {
    expect(fill('{sheng}落地，{yin}已现，{li}为异', REGIONS.mintai)).toBe('圣筊落地，阴筊已现，立筊为异');
  });

  it('picks readable copy for every outcome', () => {
    const pick = () => 0;
    for (const terms of Object.values(REGIONS)) {
      for (const outcome of ['sheng', 'xiao', 'yin', 'li'] as const) {
        const copy = outcomeCopy(outcome, terms, pick);
        expect(copy.line.length).toBeGreaterThan(0);
        expect(copy.advice.length).toBeGreaterThan(0);
        expect(copy.line).not.toContain('{');
        expect(copy.advice).not.toContain('{');
      }
    }
  });

  it('labels verdicts with the active region terms', () => {
    expect(verdictCopy('granted', 'single', REGIONS.chaoshan).title).toBe('圣杯 · 允');
    expect(verdictCopy('granted', 'triple', REGIONS.mintai).title).toBe('三圣筊 · 允杯');
    expect(verdictCopy('denied', 'single', REGIONS.minnan).title).toBe('哭杯 · 不允');
    expect(verdictCopy('li', 'single', REGIONS.chaoshan).stamp).toBe('异象');
  });

  it('names the modes using the active region terms', () => {
    expect(modeLabel('single', REGIONS.chaoshan)).toBe('单杯问事');
    expect(modeLabel('triple', REGIONS.chaoshan)).toBe('三圣杯');
    expect(modeLabel('triple', REGIONS.mintai)).toBe('三圣筊');
  });
});
