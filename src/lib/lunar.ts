import KoreanLunarCalendar from 'korean-lunar-calendar';
import type { Ymd } from './types';

/** 한국 음력(KASI) → 양력. 존재하지 않는 날짜면 null */
export function lunarToSolar(y: number, m: number, d: number, leap: boolean): Ymd | null {
  const cal = new KoreanLunarCalendar();
  if (!cal.setLunarDate(y, m, d, leap)) return null;
  const s = cal.getSolarCalendar();
  // 되돌려서 같은 음력 날짜가 나오는지 확인 (31일, 없는 윤달 등 거르기)
  const back = new KoreanLunarCalendar();
  if (!back.setSolarDate(s.year, s.month, s.day)) return null;
  const l = back.getLunarCalendar();
  if (l.year !== y || l.month !== m || l.day !== d || Boolean(l.intercalation) !== leap) return null;
  return { y: s.year, m: s.month, d: s.day };
}
