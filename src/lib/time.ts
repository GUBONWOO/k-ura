import { DateTime } from 'luxon';
import { ZONE, cityById } from './constants';
import type { Country, Ymd } from './types';

export interface ResolvedTime {
  /** 출생 순간 UTC ms (시간 모름이면 현지 정오) */
  utcMs: number;
  /** 해 기준 날짜·시각 (시간 모름이면 시각 null) */
  solarDate: Ymd;
  solarHour: number | null;
  solarMinute: number | null;
  correctionMin: number;
  dst: boolean;
}

export function resolveBirthTime(
  date: Ymd,
  hour: number | null,
  minute: number | null,
  country: Country,
  cityId: string,
  correction: boolean,
): ResolvedTime {
  const zone = ZONE[country];
  if (hour === null) {
    const noon = DateTime.fromObject({ year: date.y, month: date.m, day: date.d, hour: 12 }, { zone });
    return { utcMs: noon.toMillis(), solarDate: date, solarHour: null, solarMinute: null, correctionMin: 0, dst: false };
  }
  const local = DateTime.fromObject(
    { year: date.y, month: date.m, day: date.d, hour, minute: minute ?? 0 },
    { zone },
  );
  const utcMs = local.toMillis();
  const dst = local.isInDST;
  const solarOffsetMin = correction
    ? cityById(cityId).lon * 4
    : local.offset - (dst ? 60 : 0);
  const solar = new Date(utcMs + Math.round(solarOffsetMin * 60000));
  return {
    utcMs,
    solarDate: { y: solar.getUTCFullYear(), m: solar.getUTCMonth() + 1, d: solar.getUTCDate() },
    solarHour: solar.getUTCHours(),
    solarMinute: solar.getUTCMinutes(),
    correctionMin: Math.round(solarOffsetMin - local.offset),
    dst,
  };
}

/** 오늘 날짜 (한국·일본 공통 UTC+9) */
export function todayYmd(): Ymd {
  const now = DateTime.now().setZone('Asia/Tokyo');
  return { y: now.year, m: now.month, d: now.day };
}
