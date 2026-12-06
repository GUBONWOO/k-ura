import type { Ymd } from './types';

export type EraKey = 'taisho' | 'showa' | 'heisei' | 'reiwa';

export const ERAS: { key: EraKey; start: Ymd; ja: string; ko: string }[] = [
  { key: 'taisho', start: { y: 1912, m: 7, d: 30 }, ja: '大正', ko: '다이쇼' },
  { key: 'showa', start: { y: 1926, m: 12, d: 25 }, ja: '昭和', ko: '쇼와' },
  { key: 'heisei', start: { y: 1989, m: 1, d: 8 }, ja: '平成', ko: '헤이세이' },
  { key: 'reiwa', start: { y: 2019, m: 5, d: 1 }, ja: '令和', ko: '레이와' },
];

const num = (v: Ymd) => v.y * 10000 + v.m * 100 + v.d;

export const eraByKey = (key: EraKey) => ERAS.find((e) => e.key === key)!;

/** 날짜가 속한 연호 (다이쇼 이전이면 null) */
export function eraOf(date: Ymd): EraKey | null {
  let found: EraKey | null = null;
  for (const e of ERAS) if (num(date) >= num(e.start)) found = e.key;
  return found;
}

/** 연도만 알 때: 그 해 1월 1일 기준이 아니라 연도에 걸친 마지막 연호 */
export function eraOfYear(year: number): EraKey | null {
  return eraOf({ y: year, m: 12, d: 31 });
}

export const toGregorian = (key: EraKey, eraYear: number) => eraByKey(key).start.y + eraYear - 1;
export const toEraYear = (key: EraKey, year: number) => year - eraByKey(key).start.y + 1;

/** 연호와 날짜가 맞는지 (예: 昭和64年3月은 없음) */
export function isValidEraDate(key: EraKey, date: Ymd): boolean {
  return eraOf(date) === key;
}
