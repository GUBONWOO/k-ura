export type Lang = 'ko' | 'ja';
export type Country = 'KR' | 'JP';
export type ZiMode = 'split' | 'whole';
export type Strength = 'strong' | 'weak' | 'balanced';
export type SinsalKey = 'dohwa' | 'yeokma' | 'hwagae' | 'noble';
export type RelationType = 'chung' | 'hyeong' | 'hap' | 'samhap' | 'hae';
export type Luck = 0 | 1 | 2; // 0 좋음, 1 보통, 2 주의

export interface BirthInput {
  name?: string;
  gender: 'M' | 'F';
  country: Country;
  calendar: 'solar' | 'lunar';
  isLeapMonth: boolean;
  /** 입력한 달력 기준 (음력이면 음력 날짜) */
  year: number;
  month: number;
  day: number;
  /** null = 태어난 시간 모름 */
  hour: number | null;
  minute: number | null;
  cityId: string;
  correction: boolean;
  ziMode: ZiMode;
}

export interface Pillar {
  stem: number; // 0~9 甲~癸
  branch: number; // 0~11 子~亥
}

export interface Ymd {
  y: number;
  m: number;
  d: number;
}

export interface SajuInfo {
  /** 양력 생년월일 (음력 입력이면 변환된 날짜) */
  solarDate: Ymd;
  /** 계산에 쓴 해 기준 시각 "HH:mm" (시간 모름이면 null) */
  solarTime: string | null;
  /** 시계 시각 대비 보정 분 (서머타임 포함) */
  correctionMin: number;
  dst: boolean;
  /** 입춘 전 출생이라 띠가 전년도 */
  beforeIpchun: boolean;
}

export interface Saju {
  pillars: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null };
  dayMaster: number;
  counts: number[];
  strength: Strength;
  strengthRatio: number;
  yongsin: number[];
  gisin: number[];
  sinsal: SinsalKey[];
  info: SajuInfo;
}
