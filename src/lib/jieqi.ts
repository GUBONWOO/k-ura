import { Solar } from 'lunar-javascript';

/** 12절(節) → 월지(月支). 중기는 월 경계가 아니라서 쓰지 않는다. */
const JIE_BRANCH: Record<string, number> = {
  立春: 2, LI_CHUN: 2,
  惊蛰: 3, JING_ZHE: 3,
  清明: 4, QING_MING: 4,
  立夏: 5, LI_XIA: 5,
  芒种: 6, MANG_ZHONG: 6,
  小暑: 7, XIAO_SHU: 7,
  立秋: 8, LI_QIU: 8,
  白露: 9, BAI_LU: 9,
  寒露: 10, HAN_LU: 10,
  立冬: 11, LI_DONG: 11,
  大雪: 0, DA_XUE: 0,
  小寒: 1, XIAO_HAN: 1,
};

export interface Jie {
  /** UTC 밀리초 */
  ms: number;
  branch: number;
  /** 베이징 시각 기준 연도 (입춘이면 그 해가 새 간지 연도) */
  year: number;
}

const BEIJING_OFFSET_MS = 8 * 3600 * 1000;
const tableCache = new Map<number, Jie[]>();

function tableOf(year: number): Jie[] {
  const cached = tableCache.get(year);
  if (cached) return cached;
  const table = Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable();
  const list: Jie[] = [];
  for (const [name, s] of Object.entries(table)) {
    const branch = JIE_BRANCH[name];
    if (branch === undefined) continue;
    const ms =
      Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) -
      BEIJING_OFFSET_MS;
    list.push({ ms, branch, year: s.getYear() });
  }
  tableCache.set(year, list);
  return list;
}

/** 해당 연도 전후의 절 목록 (UTC 오름차순, 중복 제거) */
export function jiesAround(year: number): Jie[] {
  const seen = new Map<number, Jie>();
  for (const y of [year - 1, year, year + 1]) {
    for (const j of tableOf(y)) {
      // 같은 절이 여러 표에 나오면 초 단위 차이만 있으므로 분 단위로 합친다
      seen.set(Math.round(j.ms / 60000), j);
    }
  }
  return [...seen.values()].sort((a, b) => a.ms - b.ms);
}

/** 순간(UTC ms) 기준으로 직전 절과 직전 입춘을 찾는다 */
export function findJie(utcMs: number): { month: Jie; ipchun: Jie } {
  const year = new Date(utcMs + 9 * 3600 * 1000).getUTCFullYear();
  const list = jiesAround(year);
  let month: Jie | undefined;
  let ipchun: Jie | undefined;
  for (const j of list) {
    if (j.ms > utcMs) break;
    month = j;
    if (j.branch === 2) ipchun = j;
  }
  if (!month || !ipchun) throw new Error('절기 데이터를 찾지 못했습니다');
  return { month, ipchun };
}

export interface Period {
  /** 시작 순간 (UTC ms, 포함) */
  startMs: number;
  /** 끝 순간 (UTC ms, 미포함) = 다음 절 시작 */
  endMs: number;
  branch: number;
}

/** 지금이 속한 사주 달(절~다음 절)과 사주 해(입춘~다음 입춘) */
export function periodsAt(utcMs: number): { month: Period; year: Period; yearMonths: Period[] } {
  const y = new Date(utcMs + 9 * 3600 * 1000).getUTCFullYear();
  const list = [...jiesAround(y - 1), ...jiesAround(y + 1)]
    .filter((j, i, arr) => arr.findIndex((k) => Math.abs(k.ms - j.ms) < 60000) === i)
    .sort((a, b) => a.ms - b.ms);
  const mi = list.findLastIndex((j) => j.ms <= utcMs);
  const month: Period = { startMs: list[mi].ms, endMs: list[mi + 1].ms, branch: list[mi].branch };
  const yi = list.findLastIndex((j) => j.ms <= utcMs && j.branch === 2);
  const yearMonths: Period[] = [];
  for (let k = 0; k < 12; k++) {
    yearMonths.push({ startMs: list[yi + k].ms, endMs: list[yi + k + 1].ms, branch: list[yi + k].branch });
  }
  const year: Period = { startMs: yearMonths[0].startMs, endMs: yearMonths[11].endMs, branch: 2 };
  return { month, year, yearMonths };
}
