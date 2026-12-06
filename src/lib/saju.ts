import { BRANCH_ELEMENT, BRANCH_MAIN_STEM, mod, stemElement } from './constants';
import { lunarToSolar } from './lunar';
import { addDays, dayPillar, hourPillar, yearMonthPillars } from './pillars';
import { resolveBirthTime } from './time';
import type { BirthInput, Pillar, RelationType, Saju, SinsalKey, Strength, Ymd } from './types';

/** 십신 번호 0~9: 비견 겁재 식신 상관 편재 정재 편관 정관 편인 정인 */
export function sipsin(dayStem: number, otherStem: number): number {
  const rel = mod(stemElement(otherStem) - stemElement(dayStem), 5);
  const same = dayStem % 2 === otherStem % 2;
  return rel * 2 + (same ? 0 : 1);
}
export const sipsinOfBranch = (dayStem: number, branch: number) => sipsin(dayStem, BRANCH_MAIN_STEM[branch]);
/** 십신 그룹 0~4: 비겁 식상 재성 관성 인성 */
export const sipsinGroup = (s: number) => Math.floor(s / 2);

/** 입력 → 양력 날짜 (음력 변환 포함). 잘못된 날짜면 null */
export function solarDateOf(input: BirthInput): Ymd | null {
  if (input.country === 'KR' && input.calendar === 'lunar') {
    return lunarToSolar(input.year, input.month, input.day, input.isLeapMonth);
  }
  const t = new Date(Date.UTC(input.year, input.month - 1, input.day));
  if (t.getUTCFullYear() !== input.year || t.getUTCMonth() + 1 !== input.month || t.getUTCDate() !== input.day) return null;
  return { y: input.year, m: input.month, d: input.day };
}

// ---- 지지 관계 ----
const SIX_HAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
const HYEONG = [[0, 3], [2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7]];
const HAE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
const SAMHAP_GROUP = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3]; // 申子辰·巳酉丑·寅午戌·亥卯未 묶음 번호
const hasPair = (list: number[][], a: number, b: number) =>
  list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

/** 두 지지의 가장 강한 관계 (충 > 형 > 육합 > 삼합 > 해) */
export function branchRelation(a: number, b: number): RelationType | null {
  if (a === b) return null;
  if (mod(a - b, 12) === 6) return 'chung';
  if (hasPair(HYEONG, a, b)) return 'hyeong';
  if (hasPair(SIX_HAP, a, b)) return 'hap';
  if (SAMHAP_GROUP[a] === SAMHAP_GROUP[b]) return 'samhap';
  if (hasPair(HAE, a, b)) return 'hae';
  return null;
}

// ---- 신살 ----
/** 삼합 그룹별 [도화, 역마, 화개] */
const SAMHAP_SINSAL: Record<number, [number, number, number]> = {
  0: [9, 2, 4], // 申子辰 → 酉 寅 辰
  1: [6, 11, 1], // 巳酉丑 → 午 亥 丑
  2: [3, 8, 10], // 寅午戌 → 卯 申 戌
  3: [0, 5, 7], // 亥卯未 → 子 巳 未
};
/** 천을귀인 (일간 기준) */
export const NOBLE: number[][] = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [5, 3], [5, 3]];

export function dohwaBranches(p: { year: Pillar; day: Pillar }): number[] {
  return [SAMHAP_SINSAL[SAMHAP_GROUP[p.year.branch]][0], SAMHAP_SINSAL[SAMHAP_GROUP[p.day.branch]][0]];
}

function findSinsal(pillars: Saju['pillars'], dayMaster: number): SinsalKey[] {
  const list: { pos: string; branch: number }[] = [
    { pos: 'year', branch: pillars.year.branch },
    { pos: 'month', branch: pillars.month.branch },
    { pos: 'day', branch: pillars.day.branch },
  ];
  if (pillars.hour) list.push({ pos: 'hour', branch: pillars.hour.branch });
  const result = new Set<SinsalKey>();
  const keys: SinsalKey[] = ['dohwa', 'yeokma', 'hwagae'];
  for (const basePos of ['year', 'day']) {
    const base = list.find((x) => x.pos === basePos)!;
    const targets = SAMHAP_SINSAL[SAMHAP_GROUP[base.branch]];
    targets.forEach((t, i) => {
      if (list.some((x) => x.pos !== basePos && x.branch === t)) result.add(keys[i]);
    });
  }
  if (list.some((x) => NOBLE[dayMaster].includes(x.branch))) result.add('noble');
  return [...result];
}

// ---- 계산 본체 ----
export function calcSaju(input: BirthInput): Saju | null {
  const solarDate = solarDateOf(input);
  if (!solarDate) return null;
  const t = resolveBirthTime(solarDate, input.hour, input.minute, input.country, input.cityId, input.correction);
  const { year, month, sajuYear } = yearMonthPillars(t.utcMs);

  let dayDate = t.solarDate;
  let hour: Pillar | null = null;
  if (t.solarHour !== null) {
    if (t.solarHour === 23) {
      const next = addDays(t.solarDate, 1);
      hour = hourPillar(dayPillar(next).stem, 23);
      if (input.ziMode === 'whole') dayDate = next;
    } else {
      hour = hourPillar(dayPillar(t.solarDate).stem, t.solarHour);
    }
  }
  const day = dayPillar(dayDate);
  const pillars = { year, month, day, hour };
  const dm = day.stem;

  // 오행 개수
  const chars: { el: number; weight: number; isDayStem?: boolean }[] = [
    { el: stemElement(year.stem), weight: 1 },
    { el: BRANCH_ELEMENT[year.branch], weight: 1 },
    { el: stemElement(month.stem), weight: 1 },
    { el: BRANCH_ELEMENT[month.branch], weight: 3 },
    { el: stemElement(day.stem), weight: 0, isDayStem: true },
    { el: BRANCH_ELEMENT[day.branch], weight: 1.5 },
  ];
  if (hour) chars.push({ el: stemElement(hour.stem), weight: 1 }, { el: BRANCH_ELEMENT[hour.branch], weight: 1 });
  const counts = [0, 0, 0, 0, 0];
  chars.forEach((c) => counts[c.el]++);

  // 신강·신약: 비겁(같은 오행) + 인성(나를 생하는 오행)
  const me = stemElement(dm);
  const support = [me, mod(me + 4, 5)];
  let sup = 0;
  let total = 0;
  for (const c of chars) {
    if (c.isDayStem) continue;
    total += c.weight;
    if (support.includes(c.el)) sup += c.weight;
  }
  const ratio = total ? sup / total : 0.5;
  const strength: Strength = ratio >= 0.55 ? 'strong' : ratio <= 0.42 ? 'weak' : 'balanced';

  // 용신 (억부 단순화): 후보 중 적게 가진 오행 순
  const drain = [mod(me + 1, 5), mod(me + 2, 5), mod(me + 3, 5)];
  const byFew = (list: number[]) => [...list].sort((a, b) => counts[a] - counts[b] || a - b);
  let yongsin: number[];
  let gisin: number[];
  if (strength === 'strong') {
    yongsin = byFew(drain).slice(0, 2);
    gisin = support;
  } else if (strength === 'weak') {
    yongsin = byFew(support);
    gisin = byFew(drain).reverse().slice(0, 2);
  } else {
    const all = byFew([0, 1, 2, 3, 4]);
    yongsin = all.slice(0, 2);
    gisin = [all[4]];
  }

  return {
    pillars,
    dayMaster: dm,
    counts,
    strength,
    strengthRatio: ratio,
    yongsin,
    gisin,
    sinsal: findSinsal(pillars, dm),
    info: {
      solarDate,
      solarTime:
        t.solarHour === null ? null : `${String(t.solarHour).padStart(2, '0')}:${String(t.solarMinute).padStart(2, '0')}`,
      correctionMin: t.correctionMin,
      dst: t.dst,
      beforeIpchun: sajuYear !== solarDate.y,
    },
  };
}

/** 입력값으로 만드는 고정 키 (시드용) */
export const birthKey = (i: BirthInput) =>
  [i.calendar, i.isLeapMonth ? 1 : 0, i.year, i.month, i.day, i.hour ?? 'x', i.minute ?? 'x', i.gender, i.country].join('-');
