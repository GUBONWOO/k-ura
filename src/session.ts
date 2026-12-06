import { useMemo } from 'react';
import { calcSaju } from './lib/saju';
import type { BirthInput, Saju } from './lib/types';

const KEY = 'ura.birth';

/** 1차: 탭을 닫으면 사라지는 sessionStorage. 이후 회원 ID + 서버 DB로 교체 */
export function loadBirth(): BirthInput | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as BirthInput) : null;
  } catch {
    return null;
  }
}

export function saveBirth(input: BirthInput) {
  sessionStorage.setItem(KEY, JSON.stringify(input));
}

export function useSaju(): { input: BirthInput; saju: Saju } | null {
  return useMemo(() => {
    const input = loadBirth();
    if (!input) return null;
    const saju = calcSaju(input);
    return saju ? { input, saju } : null;
  }, []);
}
