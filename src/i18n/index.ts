import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import { ja } from './ja';
import { ko } from './ko';
import { ja as jaContent } from '../content/ja';
import { ko as koContent } from '../content/ko';
import type { Lang } from '../lib/types';

const LANG_KEY = 'ura.lang';

/** 기본은 일본어. 사용자가 고른 언어만 기억한다 (개인정보 아님) */
export function savedLang(): Lang {
  const v = localStorage.getItem(LANG_KEY);
  return v === 'ko' ? 'ko' : 'ja';
}

i18n.use(initReactI18next).init({
  resources: { ja: { translation: ja }, ko: { translation: ko } },
  lng: savedLang(),
  fallbackLng: 'ja',
  interpolation: { escapeValue: false },
  returnObjects: true,
});
document.documentElement.lang = i18n.language;

export function setLang(lang: Lang) {
  localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang;
  i18n.changeLanguage(lang);
}

/** 화면 문구(t) + 운세 문구 DB(c) + 현재 언어 */
export function useLang() {
  const { t, i18n: inst } = useTranslation();
  const lang: Lang = inst.language === 'ko' ? 'ko' : 'ja';
  const c = lang === 'ko' ? koContent : jaContent;
  return { t, lang, c };
}

export default i18n;
