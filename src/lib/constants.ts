import type { Country } from './types';

export const STEM_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const BRANCH_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const ELEMENT_HANJA = ['木', '火', '土', '金', '水'];

/** 오행: 0 목, 1 화, 2 토, 3 금, 4 수 */
export const stemElement = (s: number) => Math.floor(s / 2);
export const BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
/** 지지 본기 지장간 (십신 계산용) */
export const BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];

export const mod = (n: number, m: number) => ((n % m) + m) % m;

/** 오행 색 (캐릭터·차트 공통) */
export const ELEMENT_PALETTE = [
  { main: '#8FD0E6', shade: '#5FB2CF', light: '#DDF2F9', tint: '#E3F4F9', ink: '#1F6E84', dark: false },
  { main: '#FF8A80', shade: '#E85E55', light: '#FFD6CF', tint: '#FFECEA', ink: '#B8352C', dark: false },
  { main: '#FFD66B', shade: '#EBB232', light: '#FFF1C7', tint: '#FFF5D9', ink: '#8A6100', dark: false },
  { main: '#FFFFFF', shade: '#D9D2C6', light: '#F2E9DD', tint: '#EFEDE8', ink: '#5E5649', dark: false },
  { main: '#5A5E7C', shade: '#3C405A', light: '#8D92B2', tint: '#E9EAF2', ink: '#2E3250', dark: true },
];

/** 차트 막대 색 (흰색 대신 회색 계열) */
export const ELEMENT_BAR = ['#4FB0CF', '#F0625A', '#EBB232', '#A9A296', '#3C405A'];

export const LUCKY_COLOR_HEX = [
  ['#4CAF7A', '#7CC8E8'],
  ['#E8453C', '#FF9EB5'],
  ['#F5C542', '#E8D3B0'],
  ['#FFFFFF', '#C9CED6'],
  ['#2B2B33', '#2F3E6E'],
];
export const HADO_NUMBERS = [[3, 8], [2, 7], [5, 10], [4, 9], [1, 6]];
export const LUCKY_TIME = ['05:30–07:30', '11:30–13:30', '13:30–15:30', '17:30–19:30', '21:30–23:30'];

export interface City {
  id: string;
  country: Country;
  lon: number;
  ko: string;
  ja: string;
}

export const CITIES: City[] = [
  { id: 'kr-std', country: 'KR', lon: 127.5, ko: '잘 모르겠어요 (기본)', ja: 'わからない（標準）' },
  { id: 'kr-seoul', country: 'KR', lon: 126.98, ko: '서울', ja: 'ソウル' },
  { id: 'kr-incheon', country: 'KR', lon: 126.71, ko: '인천', ja: '仁川' },
  { id: 'kr-daejeon', country: 'KR', lon: 127.38, ko: '대전', ja: '大田' },
  { id: 'kr-gwangju', country: 'KR', lon: 126.85, ko: '광주', ja: '光州' },
  { id: 'kr-daegu', country: 'KR', lon: 128.6, ko: '대구', ja: '大邱' },
  { id: 'kr-busan', country: 'KR', lon: 129.08, ko: '부산', ja: '釜山' },
  { id: 'kr-jeju', country: 'KR', lon: 126.53, ko: '제주', ja: '済州' },
  { id: 'jp-tokyo', country: 'JP', lon: 139.69, ko: '도쿄', ja: '東京' },
  { id: 'jp-sapporo', country: 'JP', lon: 141.35, ko: '삿포로', ja: '札幌' },
  { id: 'jp-sendai', country: 'JP', lon: 140.87, ko: '센다이', ja: '仙台' },
  { id: 'jp-nagoya', country: 'JP', lon: 136.91, ko: '나고야', ja: '名古屋' },
  { id: 'jp-osaka', country: 'JP', lon: 135.5, ko: '오사카', ja: '大阪' },
  { id: 'jp-hiroshima', country: 'JP', lon: 132.46, ko: '히로시마', ja: '広島' },
  { id: 'jp-fukuoka', country: 'JP', lon: 130.4, ko: '후쿠오카', ja: '福岡' },
  { id: 'jp-naha', country: 'JP', lon: 127.68, ko: '나하 (오키나와)', ja: '那覇（沖縄）' },
];

export const DEFAULT_CITY: Record<Country, string> = { KR: 'kr-std', JP: 'jp-tokyo' };
export const ZONE: Record<Country, string> = { KR: 'Asia/Seoul', JP: 'Asia/Tokyo' };

export const cityById = (id: string) => CITIES.find((c) => c.id === id) ?? CITIES[0];

export const MIN_YEAR = 1900;
export const MAX_YEAR = 2049;
