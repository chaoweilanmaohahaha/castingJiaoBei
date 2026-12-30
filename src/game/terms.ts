import type { Region } from './types';

export interface Terms {
  label: string;
  action: string;
  sheng: string;
  xiao: string;
  yin: string;
  yinAlias: string;
  li: string;
  vessel: string;
}

export const REGIONS: Record<Region, Terms> = {
  chaoshan: {
    label: '潮汕',
    action: '跋杯',
    sheng: '圣杯',
    xiao: '笑杯',
    yin: '阴杯',
    yinAlias: '稳杯',
    li: '立杯',
    vessel: '圣杯',
  },
  mintai: {
    label: '闽台',
    action: '掷筊',
    sheng: '圣筊',
    xiao: '笑筊',
    yin: '阴筊',
    yinAlias: '',
    li: '立筊',
    vessel: '筊杯',
  },
  minnan: {
    label: '闽南',
    action: '掷杯',
    sheng: '圣杯',
    xiao: '笑杯',
    yin: '哭杯',
    yinAlias: '阴杯',
    li: '立杯',
    vessel: '杯珓',
  },
};

export const REGION_ORDER: Region[] = ['chaoshan', 'mintai', 'minnan'];

export function regionSummary(terms: Terms): string {
  const yin = terms.yinAlias ? `${terms.yin}（亦称${terms.yinAlias}）` : terms.yin;
  return `${terms.action} · ${terms.sheng} / ${terms.xiao} / ${yin}`;
}
