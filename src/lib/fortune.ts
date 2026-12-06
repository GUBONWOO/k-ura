import { BRANCH_ELEMENT, stemElement } from './constants';
import { periodsAt, type Period } from './jieqi';
import { dayPillar, yearMonthPillars } from './pillars';
import { seededRandom } from './random';
import { NOBLE, branchRelation, dohwaBranches, sipsin, sipsinGroup } from './saju';
import type { Luck, Pillar, RelationType, Saju, Ymd } from './types';

export type FortuneKind = 'day' | 'month' | 'year';
export const CATEGORIES = ['money', 'love', 'work', 'study', 'health'] as const;
export type Category = (typeof CATEGORIES)[number];
export const luckOf = (score: number): Luck => (score >= 72 ? 0 : score <= 52 ? 2 : 1);

export interface Fortune {
  kind: FortuneKind;
  pillar: Pillar;
  /** 해당 기간 (한국·일본 날짜, 끝 날짜 포함) */
  start: Ymd;
  end: Ymd;
  sipsin: number;
  group: number;
  luck: Luck;
  total: number;
  scores: Record<Category, number>;
  relation: RelationType | null;
  noble: boolean;
  dohwa: boolean;
  /** 문구 선택용 시드 */
  seed: string;
}

const REL_SCORE: Record<RelationType, number> = { hap: 6, samhap: 4, chung: -9, hyeong: -6, hae: -3 };
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));
const ymdKey = (d: Ymd) => `${d.y}-${d.m}-${d.d}`;

/** UTC ms → 한국·일본 날짜 (UTC+9) */
export function ymdAt(ms: number): Ymd {
  const t = new Date(ms + 9 * 3600 * 1000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
/** 기간의 마지막 날 = 다음 절 시작일의 전날 */
const lastDay = (endMs: number) => ymdAt(endMs - 24 * 3600 * 1000);

/**
 * 원국과 어떤 시기의 간지(일진·월운·세운)를 비교해 점수를 낸다.
 * 기간이 길수록 개인별 변동 폭을 줄인다.
 */
function scoreFortune(
  saju: Saju, gender: 'M' | 'F', kind: FortuneKind, pillar: Pillar, start: Ymd, end: Ymd, personKey: string,
): Fortune {
  const dm = saju.dayMaster;
  const s = sipsin(dm, pillar.stem);
  const group = sipsinGroup(s);
  const favor = (el: number) => (saju.yongsin.includes(el) ? 1 : saju.gisin.includes(el) ? -1 : 0);
  const seed = `${kind}|${ymdKey(start)}|${personKey}`;
  const rnd = seededRandom(seed);
  const jitter = kind === 'day' ? 4 : 2;

  let score = 62 + 12 * favor(stemElement(pillar.stem)) + 10 * favor(BRANCH_ELEMENT[pillar.branch]);

  // 원국 지지와의 관계 (일지 영향이 가장 큼)
  const p = saju.pillars;
  const targets: { branch: number; w: number }[] = [
    { branch: p.day.branch, w: 1 },
    { branch: p.month.branch, w: 0.8 },
    { branch: p.year.branch, w: 0.6 },
  ];
  if (p.hour) targets.push({ branch: p.hour.branch, w: 0.6 });
  let relation: RelationType | null = null;
  let relationWeight = 0;
  let anyChung = false;
  let dayChung = false;
  for (const t of targets) {
    const r = branchRelation(pillar.branch, t.branch);
    if (!r) continue;
    score += REL_SCORE[r] * t.w;
    if (r === 'chung') {
      anyChung = true;
      if (t.branch === p.day.branch) dayChung = true;
    }
    const strength = Math.abs(REL_SCORE[r]) * t.w;
    if (strength > relationWeight) {
      relation = r;
      relationWeight = strength;
    }
  }

  const noble = NOBLE[dm].includes(pillar.branch);
  if (noble) score += 6;
  const dohwa = dohwaBranches(p).includes(pillar.branch);

  score += rnd.int(-jitter, jitter);
  const total = clamp(score, 35, 97);
  const luck = luckOf(total);

  const j = jitter + 1;
  const loveGroup = gender === 'M' ? 2 : 3;
  const scores = {
    money: clamp(total + (group === 2 ? 10 : 0) + (group === 0 ? -6 : 0) + rnd.int(-j, j), 30, 99),
    love: clamp(total + (group === loveGroup ? 10 : 0) + (dohwa ? 8 : 0) + (dayChung ? -8 : 0) + rnd.int(-j, j), 30, 99),
    work: clamp(total + (group === 3 ? 8 : 0) + (group === 1 ? 5 : 0) + rnd.int(-j, j), 30, 99),
    study: clamp(total + (group === 4 ? 10 : 0) + (group === 1 ? 4 : 0) + (noble ? 4 : 0) + (anyChung ? -5 : 0) + rnd.int(-j, j), 30, 99),
    health: clamp(total + (group === 4 ? 6 : 0) + (anyChung ? -8 : 0) + rnd.int(-j, j), 30, 99),
  };

  return { kind, pillar, start, end, sipsin: s, group, luck, total, scores, relation, noble, dohwa, seed };
}

/** 오늘의 운세: 오늘 일진 */
export function dailyFortune(saju: Saju, gender: 'M' | 'F', date: Ymd, personKey: string): Fortune {
  return scoreFortune(saju, gender, 'day', dayPillar(date), date, date, personKey);
}

function periodFortune(saju: Saju, gender: 'M' | 'F', kind: 'month' | 'year', period: Period, personKey: string): Fortune {
  const pillars = yearMonthPillars(period.startMs + 60000);
  const pillar = kind === 'month' ? pillars.month : pillars.year;
  return scoreFortune(saju, gender, kind, pillar, ymdAt(period.startMs), lastDay(period.endMs), personKey);
}

export interface PeriodFortunes {
  month: Fortune;
  year: Fortune;
  /** 올해(입춘~) 12개월 흐름 */
  months: Fortune[];
  /** 지금 몇 번째 달인지 (0 = 인월) */
  currentIndex: number;
}

/** 이달의 운세(절기 기준 월운)와 올해 운세(입춘 기준 세운) */
export function periodFortunes(saju: Saju, gender: 'M' | 'F', nowMs: number, personKey: string): PeriodFortunes {
  const { month, year, yearMonths } = periodsAt(nowMs);
  const months = yearMonths.map((m) => periodFortune(saju, gender, 'month', m, personKey));
  return {
    month: periodFortune(saju, gender, 'month', month, personKey),
    year: periodFortune(saju, gender, 'year', year, personKey),
    months,
    currentIndex: yearMonths.findIndex((m) => m.startMs === month.startMs),
  };
}
