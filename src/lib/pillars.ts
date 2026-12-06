import { mod } from './constants';
import { findJie } from './jieqi';
import type { Pillar, Ymd } from './types';

export const pillarFromIndex = (i: number): Pillar => ({ stem: mod(i, 10), branch: mod(i, 12) });

/** 60갑자 번호 (甲子 = 0) */
export const ganzhiIndex = (p: Pillar) => {
  for (let i = 0; i < 60; i++) if (i % 10 === p.stem && i % 12 === p.branch) return i;
  return -1;
};

/** 그레고리력 날짜의 율리우스 일수 */
export function jdn({ y, m, d }: Ymd): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

/** 일주: 2000-01-01 = 戊午(54) */
export const dayPillar = (date: Ymd): Pillar => pillarFromIndex(mod(jdn(date) + 49, 60));

/** 년주·월주: 출생 순간(UTC) 기준 입춘·절기 */
export function yearMonthPillars(utcMs: number): { year: Pillar; month: Pillar; sajuYear: number } {
  const { month, ipchun } = findJie(utcMs);
  const sajuYear = ipchun.year;
  const year = pillarFromIndex(mod(sajuYear - 4, 60));
  // 오호둔: 인월 천간 = (연간 % 5) * 2 + 2
  const base = mod((year.stem % 5) * 2 + 2, 10);
  const stem = mod(base + mod(month.branch - 2, 12), 10);
  return { year, month: { stem, branch: month.branch }, sajuYear };
}

/** 시주: 오서둔. dayStem은 그 시진이 속한 날의 천간 */
export function hourPillar(dayStem: number, hour: number): Pillar {
  const branch = Math.floor((hour + 1) / 2) % 12;
  return { stem: mod((dayStem % 5) * 2 + branch, 10), branch };
}

export function addDays(date: Ymd, n: number): Ymd {
  const t = new Date(Date.UTC(date.y, date.m - 1, date.d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
