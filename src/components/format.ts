import { BRANCH_HANJA, STEM_HANJA, stemElement } from '../lib/constants';
import type { Content } from '../content/types';
import type { Lang, Pillar, Ymd } from '../lib/types';

export const gzHanja = (p: Pillar) => STEM_HANJA[p.stem] + BRANCH_HANJA[p.branch];
export const gzReading = (p: Pillar, c: Content) => c.stemReading[p.stem] + c.branchReading[p.branch];

/** "빨간 양" / "赤いヒツジ" */
export const characterName = (p: Pillar, c: Content, lang: Lang) =>
  c.colorAdj[stemElement(p.stem)] + (lang === 'ko' ? ' ' : '') + c.animal[p.branch];

export const elementLabel = (el: number, c: Content, lang: Lang) =>
  lang === 'ko' ? `${c.element[el]}(${'木火土金水'[el]})` : c.element[el];

export const pad2 = (n: number) => String(n).padStart(2, '0');
export const ymdText = (d: Ymd, fmt: (o: Record<string, number>) => string) => fmt({ y: d.y, m: d.m, d: d.d });
