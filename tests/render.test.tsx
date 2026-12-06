import { describe, expect, it, beforeAll } from 'vitest';
import type { BirthInput } from '../src/lib/types';
import { calcSaju } from '../src/lib/saju';
import { ja as jaContent } from '../src/content/ja';
import { ko as koContent } from '../src/content/ko';

// 브라우저 전역을 흉내 낸다 (i18n·세션이 사용)
const store = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const g = globalThis as Record<string, unknown>;
g.localStorage = store();
g.sessionStorage = store();
g.document = { documentElement: { lang: 'ja' } };

const birth: BirthInput = {
  name: 'さくら', gender: 'F', country: 'JP', calendar: 'solar', isLeapMonth: false,
  year: 1995, month: 3, day: 21, hour: 23, minute: 50,
  cityId: 'jp-tokyo', correction: true, ziMode: 'split',
};

const dayName = (lang: 'ja' | 'ko') => {
  const c = lang === 'ja' ? jaContent : koContent;
  const p = calcSaju(birth)!.pillars.day;
  return c.colorAdj[Math.floor(p.stem / 2)] + (lang === 'ko' ? ' ' : '') + c.animal[p.branch];
};

describe('화면 렌더링 (일본어·한국어)', () => {
  let render: (path: string) => string;
  let setLang: (l: 'ja' | 'ko') => void;

  beforeAll(async () => {
    const React = await import('react');
    const { renderToString } = await import('react-dom/server');
    const { MemoryRouter, Route, Routes } = await import('react-router-dom');
    const i18n = await import('../src/i18n');
    setLang = i18n.setLang;
    const { Layout } = await import('../src/components/Layout');
    const { InputPage } = await import('../src/pages/InputPage');
    const { SajuPage } = await import('../src/pages/SajuPage');
    const { OhaengPage } = await import('../src/pages/OhaengPage');
    const { FortunePage } = await import('../src/pages/FortunePage');
    const { LuckyPage } = await import('../src/pages/LuckyPage');
    const h = React.createElement;
    render = (path) =>
      renderToString(
        h(MemoryRouter, { initialEntries: [path] },
          h(Routes, null,
            h(Route, { element: h(Layout) },
              h(Route, { index: true, element: h(InputPage) }),
              h(Route, { path: 'saju', element: h(SajuPage) }),
              h(Route, { path: 'ohaeng', element: h(OhaengPage) }),
              h(Route, { path: 'fortune', element: h(FortunePage) }),
              h(Route, { path: 'lucky', element: h(LuckyPage) }),
            ),
          ),
        ),
      );
  });

  it('입력 화면은 일본어 기본 + 和暦', () => {
    const html = render('/');
    expect(html).toContain('鑑定する');
    expect(html).toContain('和暦');
    expect(html).toContain('昭和');
  });

  it('결과 4개 메뉴가 일본어로 그려진다', () => {
    (g.sessionStorage as Storage).setItem('ura.birth', JSON.stringify(birth));
    const saju = render('/saju');
    expect(saju).toContain('さくらさんの命式');
    expect(saju).toContain('い年生まれ（乙亥）'); // 띠는 년주(1995 乙亥)
    expect(saju).toContain(`あなたは${dayName('ja')}！`); // 메인 캐릭터는 일주
    expect(render('/ohaeng')).toContain('五行バランス');
    const day = render('/fortune');
    expect(day).toContain('今日の運勢');
    expect(day).toContain('学業運');
    expect(day).toContain('キャラクターは干支');
    const month = render('/fortune?p=month');
    expect(month).toContain('今月の運勢');
    expect(month).toContain('今月の吉日');
    expect(month).toContain('今月はこう過ごしましょう');
    expect(month).not.toContain('{when}');
    const year = render('/fortune?p=year');
    expect(year).toContain('年の運勢');
    expect(year).toContain('月ごとの流れ');
    expect(year).toContain('今年の好調な月');
    expect(year).not.toContain('{when}');
    expect(render('/lucky')).toContain('ラッキーカラー');
  });

  it('한국어로 바꾸면 한국어로 그려진다', () => {
    setLang('ko');
    const saju = render('/saju');
    expect(saju).toContain('さくら님의 사주');
    expect(saju).toContain('돼지띠 (乙亥년생)');
    expect(saju).toContain(`당신은 ${dayName('ko')}!`);
    expect(render('/fortune')).toContain('학업운');
    expect(render('/fortune?p=month')).toContain('이달의 운세');
    const yearKo = render('/fortune?p=year');
    expect(yearKo).toContain('월별 흐름');
    expect(yearKo).toContain('올해 이렇게 보내세요');
    expect(yearKo).not.toContain('{when');
    expect(yearKo).not.toContain('올해은');
    expect(yearKo).toContain('올해는');
    expect(render('/lucky')).toContain('행운의 색');
    expect(render('/ohaeng')).toContain('신강·신약');
  });
});
