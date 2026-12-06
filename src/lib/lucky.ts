import { HADO_NUMBERS } from './constants';
import { seededRandom } from './random';
import type { Saju, Ymd } from './types';

export interface DailyLucky {
  element: number;
  colorIndex: number[];
  numbers: number[];
  itemIndex: number;
  foodIndex: number;
}

/** 용신 오행을 바탕으로 날마다 조금씩 달라지는 행운 정보 */
export function dailyLucky(saju: Saju, date: Ymd, personKey: string): DailyLucky {
  const rnd = seededRandom(`lucky|${date.y}-${date.m}-${date.d}|${personKey}`);
  // 용신이 둘이면 날마다 번갈아 쓴다 (첫 번째 용신에 가중치)
  const element = saju.yongsin.length > 1 && rnd.next() < 0.35 ? saju.yongsin[1] : saju.yongsin[0];
  const [a, b] = HADO_NUMBERS[element];
  let third = rnd.int(1, 9);
  while (third === a || third === b) third = rnd.int(1, 9);
  return {
    element,
    colorIndex: rnd.next() < 0.5 ? [0, 1] : [1, 0],
    numbers: [a, b, third].sort((x, y) => x - y),
    itemIndex: rnd.int(0, 2),
    foodIndex: rnd.int(0, 2),
  };
}
