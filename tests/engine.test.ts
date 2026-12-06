import { describe, expect, it } from 'vitest';
import { Solar } from 'lunar-javascript';
import { BRANCH_HANJA, STEM_HANJA } from '../src/lib/constants';
import { dayPillar, hourPillar, yearMonthPillars } from '../src/lib/pillars';
import { calcSaju } from '../src/lib/saju';
import { lunarToSolar } from '../src/lib/lunar';
import { isValidEraDate, toGregorian } from '../src/lib/era';
import { dailyFortune } from '../src/lib/fortune';
import { seededRandom } from '../src/lib/random';
import type { BirthInput, Pillar } from '../src/lib/types';

const gz = (p: Pillar | null) => (p ? STEM_HANJA[p.stem] + BRANCH_HANJA[p.branch] : '--');

const base: BirthInput = {
  gender: 'M', country: 'KR', calendar: 'solar', isLeapMonth: false,
  year: 1990, month: 5, day: 15, hour: 12, minute: 0,
  cityId: 'kr-std', correction: true, ziMode: 'split',
};

describe('만세력 기둥', () => {
  it('2000-01-01 일주는 戊午', () => {
    expect(gz(dayPillar({ y: 2000, m: 1, d: 1 }))).toBe('戊午');
  });

  it('lunar-javascript 팔자와 무작위 500건 일치 (베이징 시각, 1~22시)', () => {
    const rnd = seededRandom('cross-check');
    for (let i = 0; i < 500; i++) {
      const y = rnd.int(1901, 2048);
      const m = rnd.int(1, 12);
      const d = rnd.int(1, 28);
      const h = rnd.int(1, 22);
      const mi = rnd.int(0, 59);
      const ec = Solar.fromYmdHms(y, m, d, h, mi, 0).getLunar().getEightChar();
      const utcMs = Date.UTC(y, m - 1, d, h, mi) - 8 * 3600 * 1000;
      const ym = yearMonthPillars(utcMs);
      const day = dayPillar({ y, m, d });
      const hour = hourPillar(day.stem, h);
      const label = `${y}-${m}-${d} ${h}:${mi}`;
      expect(`${label} ${gz(ym.year)} ${gz(ym.month)} ${gz(day)} ${gz(hour)}`).toBe(
        `${label} ${ec.getYear()} ${ec.getMonth()} ${ec.getDay()} ${ec.getTime()}`,
      );
    }
  });

  it('입춘 직전은 전년도 띠 (2027 입춘 = KST 2/4 10:46)', () => {
    const before = calcSaju({ ...base, year: 2027, month: 2, day: 4, hour: 10, minute: 40 })!;
    const after = calcSaju({ ...base, year: 2027, month: 2, day: 4, hour: 10, minute: 50 })!;
    expect(gz(before.pillars.year)).toBe('丙午');
    expect(before.info.beforeIpchun).toBe(true);
    expect(gz(after.pillars.year)).toBe('丁未');
    expect(gz(after.pillars.month)).toBe('壬寅');
  });
});

describe('시간 보정', () => {
  it('한국 07:10 → 보정 06:40 → 卯시', () => {
    const s = calcSaju({ ...base, hour: 7, minute: 10 })!;
    expect(s.info.solarTime).toBe('06:40');
    expect(BRANCH_HANJA[s.pillars.hour!.branch]).toBe('卯');
  });

  it('보정 끄면 07:10 → 辰시', () => {
    const s = calcSaju({ ...base, hour: 7, minute: 10, correction: false })!;
    expect(BRANCH_HANJA[s.pillars.hour!.branch]).toBe('辰');
  });

  it('1988 서머타임: 시계 12:00 → 해 기준 10:30', () => {
    const s = calcSaju({ ...base, year: 1988, month: 7, day: 1 })!;
    expect(s.info.dst).toBe(true);
    expect(s.info.solarTime).toBe('10:30');
  });

  it('1958 한국 표준시(UTC+8:30): 시계 12:00 → 해 기준 12:00', () => {
    const s = calcSaju({ ...base, year: 1958, month: 3, day: 1 })!;
    expect(s.info.solarTime).toBe('12:00');
  });

  it('일본 도쿄: 시계 12:00 → 해 기준 12:18 (+18분 45초)', () => {
    const s = calcSaju({ ...base, country: 'JP', cityId: 'jp-tokyo' })!;
    expect(s.info.solarTime).toBe('12:18');
  });
});

describe('자시 처리', () => {
  // 2000-01-01 戊午일, 다음 날 己未일. 시계 23:50 → 해 기준 23:20
  const night = { ...base, year: 2000, month: 1, day: 1, hour: 23, minute: 50 };
  it('야자시 구분: 일주 당일(戊午), 시주 다음 날 기준(甲子)', () => {
    const s = calcSaju({ ...night, ziMode: 'split' })!;
    expect(gz(s.pillars.day)).toBe('戊午');
    expect(gz(s.pillars.hour)).toBe('甲子');
  });
  it('정자시: 일주 다음 날(己未)', () => {
    const s = calcSaju({ ...night, ziMode: 'whole' })!;
    expect(gz(s.pillars.day)).toBe('己未');
    expect(gz(s.pillars.hour)).toBe('甲子');
  });
});

describe('달력 변환', () => {
  it('음력 2000-01-01 → 양력 2000-02-05', () => {
    expect(lunarToSolar(2000, 1, 1, false)).toEqual({ y: 2000, m: 2, d: 5 });
  });
  it('음력 2023 윤2월 1일 → 양력 2023-03-22', () => {
    expect(lunarToSolar(2023, 2, 1, true)).toEqual({ y: 2023, m: 3, d: 22 });
  });
  it('없는 윤달은 null', () => {
    expect(lunarToSolar(2023, 5, 1, true)).toBeNull();
  });
  it('和暦: 昭和64年1月7日은 있고 3月은 없음', () => {
    expect(toGregorian('showa', 64)).toBe(1989);
    expect(isValidEraDate('showa', { y: 1989, m: 1, d: 7 })).toBe(true);
    expect(isValidEraDate('showa', { y: 1989, m: 3, d: 1 })).toBe(false);
    expect(toGregorian('reiwa', 2)).toBe(2020);
  });
  it('2월 30일은 계산하지 않음', () => {
    expect(calcSaju({ ...base, month: 2, day: 30 })).toBeNull();
  });
});

describe('운세', () => {
  it('같은 날 같은 사람은 같은 결과, 점수 범위 유지', () => {
    const s = calcSaju(base)!;
    const a = dailyFortune(s, 'M', { y: 2026, m: 12, d: 6 }, 'k');
    const b = dailyFortune(s, 'M', { y: 2026, m: 12, d: 6 }, 'k');
    expect(a).toEqual(b);
    for (let d = 1; d <= 60; d++) {
      const f = dailyFortune(s, 'M', { y: 2027, m: 1 + Math.floor((d - 1) / 28), d: ((d - 1) % 28) + 1 }, 'k');
      expect(f.total).toBeGreaterThanOrEqual(35);
      expect(f.total).toBeLessThanOrEqual(97);
    }
  });
});

describe('이달·올해 운세 기간', () => {
  it('2026-12-06 낮: 이달은 입동(11/7)~12/6 己亥월, 올해는 2/4~2027/2/3 丙午년', async () => {
    const { periodFortunes } = await import('../src/lib/fortune');
    const s = calcSaju(base)!;
    const now = Date.UTC(2026, 11, 6, 3, 0); // KST 12:00
    const p = periodFortunes(s, 'M', now, 'k');
    expect(p.month.start).toEqual({ y: 2026, m: 11, d: 7 });
    expect(p.month.end).toEqual({ y: 2026, m: 12, d: 6 });
    expect(gz(p.month.pillar)).toBe('己亥');
    expect(p.year.start).toEqual({ y: 2026, m: 2, d: 4 });
    expect(p.year.end).toEqual({ y: 2027, m: 2, d: 3 });
    expect(gz(p.year.pillar)).toBe('丙午');
    expect(p.months).toHaveLength(12);
    expect(gz(p.months[0].pillar)).toBe('庚寅');
    expect(p.currentIndex).toBe(9);
  });
  it('대설(12/7) 이후는 庚子월', async () => {
    const { periodFortunes } = await import('../src/lib/fortune');
    const p = periodFortunes(calcSaju(base)!, 'M', Date.UTC(2026, 11, 8, 3, 0), 'k');
    expect(gz(p.month.pillar)).toBe('庚子');
    expect(p.month.start).toEqual({ y: 2026, m: 12, d: 7 });
  });
});
