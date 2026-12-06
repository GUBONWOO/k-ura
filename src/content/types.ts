import type { RelationType, SinsalKey } from '../lib/types';

/** 운세 문구 DB. 모든 배열은 계산 엔진의 숫자 코드 순서를 따른다. */
export interface Content {
  stemReading: string[]; // 10
  branchReading: string[]; // 12
  element: string[]; // 5 (짧은 이름)
  colorAdj: string[]; // 5
  animal: string[]; // 12
  sipsin: string[]; // 10
  sipsinGroup: string[]; // 5
  dayMaster: { keyword: string; text: string }[]; // 10
  dayBranch: string[]; // 12
  strength: { strong: string; weak: string; balanced: string };
  excess: string[]; // 5
  lack: string[]; // 5
  yongsin: string[]; // 5
  sinsal: Record<SinsalKey, { name: string; text: string }>;
  /** [십신 그룹 5][길흉 3][변형] */
  dailyKeyword: string[][][];
  daily: string[][][];
  /** 이달의 운세 [그룹][길흉] 키워드 1개, 본문 2개 */
  monthKeyword: string[][];
  month: string[][][];
  /** 올해 운세 */
  yearKeyword: string[][];
  year: string[][][];
  /** 분야별 [money, love, work, study, health][길흉][변형] */
  category: string[][][];
  /** 이달·올해용 분야별 상세 문단 [분야][길흉][변형], {when} = 이달/올해 */
  categoryDetail: string[][][];
  /** 십신 그룹별 행동 포인트 3개 */
  advice: string[][];
  /** 월지별 절기 이름 (子=대설 …) */
  jieName: string[];
  /** {when} 자리에 오늘/이달/올해가 들어간다 */
  relation: Record<RelationType, string>;
  caution: string[];
  tip: string[];
  luckyColor: string[][]; // [오행][2]
  direction: string[]; // 5
  timeName: string[]; // 5
  item: string[][]; // [오행][3]
  food: string[][]; // [오행][3]
}
