import { Navigate } from 'react-router-dom';
import { Character } from '../components/Character';
import { characterName, gzHanja, gzReading, pad2 } from '../components/format';
import { useLang } from '../i18n';
import { BRANCH_ELEMENT, BRANCH_HANJA, ELEMENT_PALETTE, STEM_HANJA, stemElement } from '../lib/constants';
import { sipsin, sipsinOfBranch } from '../lib/saju';
import type { Pillar } from '../lib/types';
import { useSaju } from '../session';

export function SajuPage() {
  const data = useSaju();
  const { t, lang, c } = useLang();
  if (!data) return <Navigate to="/" replace />;
  const { input, saju } = data;
  const { pillars, dayMaster: dm, info } = saju;
  // 메인 캐릭터는 일주(나 자신) 기준. 띠(년주)는 따로 표시
  const myChar = characterName(pillars.day, c, lang);
  const tti = lang === 'ko' ? c.animal[pillars.year.branch] : c.branchReading[pillars.year.branch];

  const columns: { key: string; label: string; p: Pillar | null }[] = [
    { key: 'hour', label: t('saju.hourCol'), p: pillars.hour },
    { key: 'day', label: t('saju.dayCol'), p: pillars.day },
    { key: 'month', label: t('saju.monthCol'), p: pillars.month },
    { key: 'year', label: t('saju.yearCol'), p: pillars.year },
  ];

  const notes: string[] = [];
  if (input.calendar === 'lunar') {
    notes.push(t('saju.lunarConverted', { date: t('dateFormat', info.solarDate as unknown as Record<string, number>) }));
  }
  if (info.solarTime) {
    const min = info.correctionMin;
    notes.push(t('saju.solarTime', { time: info.solarTime, min: min > 0 ? `+${min}` : String(min) }));
  } else {
    notes.push(t('saju.noTime'));
  }
  if (info.dst) notes.push(t('saju.dst'));
  if (info.beforeIpchun) notes.push(t('saju.beforeIpchun', { gz: gzHanja(pillars.year) }));

  return (
    <div className="stack">
      <section className="card hero" style={{ background: ELEMENT_PALETTE[stemElement(pillars.day.stem)].tint }}>
        <Character branch={pillars.day.branch} element={stemElement(pillars.day.stem)} boar={lang === 'ja'} size={190} label={myChar} />
        <div className="hero-text">
          <p className="eyebrow">{input.name ? t('saju.titleNamed', { name: input.name }) : t('saju.title')}</p>
          <h1 className="hero-title">{t('saju.youAre', { character: myChar })}</h1>
          <p className="hero-tags">
            <span className="chip">{t('saju.ilju', { gz: gzHanja(pillars.day), reading: gzReading(pillars.day, c) })}</span>
            <span className="chip">{t('saju.tti', { animal: tti, gz: gzHanja(pillars.year) })}</span>
          </p>
          <p className="muted small">
            {t('dateFormat', info.solarDate as unknown as Record<string, number>)}
            {input.hour !== null && ` ${pad2(input.hour)}:${pad2(input.minute ?? 0)}`}
          </p>
        </div>
      </section>

      <section className="card">
        <div className="pillars" role="table" aria-label={t('saju.title')}>
          <div className="prow head" role="row">
            <span role="columnheader" />
            {columns.map((col) => <span key={col.key} role="columnheader">{col.label}</span>)}
          </div>
          <div className="prow" role="row">
            <span className="rowlabel" role="rowheader">{t('saju.stemRow')}</span>
            {columns.map((col) => (
              <span key={col.key} role="cell">
                {col.p ? <Glyph hanja={STEM_HANJA[col.p.stem]} reading={c.stemReading[col.p.stem]} el={stemElement(col.p.stem)} me={col.key === 'day'} /> : <span className="glyph empty">{t('saju.unknown')}</span>}
              </span>
            ))}
          </div>
          <div className="prow" role="row">
            <span className="rowlabel" role="rowheader">{t('saju.branchRow')}</span>
            {columns.map((col) => (
              <span key={col.key} role="cell">
                {col.p ? <Glyph hanja={BRANCH_HANJA[col.p.branch]} reading={c.branchReading[col.p.branch]} el={BRANCH_ELEMENT[col.p.branch]} /> : <span className="glyph empty">?</span>}
              </span>
            ))}
          </div>
          <div className="prow small" role="row">
            <span className="rowlabel" role="rowheader">{t('saju.sipsinRow')}</span>
            {columns.map((col) => (
              <span key={col.key} role="cell" className="sipsin">
                {col.p ? (
                  <>
                    <b>{col.key === 'day' ? t('saju.me') : c.sipsin[sipsin(dm, col.p.stem)]}</b>
                    <span>{c.sipsin[sipsinOfBranch(dm, col.p.branch)]}</span>
                  </>
                ) : '-'}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">{t('saju.personality')}</h2>
        <p className="keyword">
          <span className={`chip el-${stemElement(dm)}`}>{t('saju.dayMaster')} {STEM_HANJA[dm]}</span>
          {c.dayMaster[dm].keyword}
        </p>
        <p className="body">{c.dayMaster[dm].text}</p>
        <p className="body">{c.dayBranch[pillars.day.branch]}</p>
      </section>

      <section className="card">
        <h2 className="section-title">{t('saju.sinsal')}</h2>
        {saju.sinsal.length === 0 ? (
          <p className="body">{t('saju.noSinsal')}</p>
        ) : (
          <ul className="list">
            {saju.sinsal.map((k) => (
              <li key={k}>
                <span className="chip strong">{c.sinsal[k].name}</span>
                <span>{c.sinsal[k].text}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card note">
        <h2 className="section-title small">{t('saju.calcNote')}</h2>
        <ul>{notes.map((n) => <li key={n}>{n}</li>)}</ul>
      </section>
    </div>
  );
}

function Glyph({ hanja, reading, el, me = false }: { hanja: string; reading: string; el: number; me?: boolean }) {
  return (
    <span className={`glyph el-${el}${me ? ' me' : ''}`}>
      <span className="hanja">{hanja}</span>
      <span className="reading">{reading}</span>
    </span>
  );
}
