import { Navigate } from 'react-router-dom';
import { elementLabel } from '../components/format';
import { useLang } from '../i18n';
import { ELEMENT_BAR, ELEMENT_HANJA } from '../lib/constants';
import { useSaju } from '../session';

export function OhaengPage() {
  const data = useSaju();
  const { t, lang, c } = useLang();
  if (!data) return <Navigate to="/" replace />;
  const { saju } = data;
  const total = saju.counts.reduce((a, b) => a + b, 0);
  const max = Math.max(...saju.counts);
  const most = saju.counts.map((n, i) => (n === max ? i : -1)).filter((i) => i >= 0);
  const missing = saju.counts.map((n, i) => (n === 0 ? i : -1)).filter((i) => i >= 0);
  const pct = Math.round(saju.strengthRatio * 100);
  const strengthLabel = t(`ohaeng.${saju.strength}`);

  return (
    <div className="stack">
      <section className="card">
        <h1 className="page-title">{t('ohaeng.title')}</h1>
        <p className="muted">{t('ohaeng.lead', { n: total })}</p>
        <ul className="bars">
          {saju.counts.map((n, el) => (
            <li key={el}>
              <span className={`chip el-${el}`}>{ELEMENT_HANJA[el]}</span>
              <span className="bar-track">
                <span className="bar-fill" style={{ width: `${(n / Math.max(total, 1)) * 100}%`, background: ELEMENT_BAR[el] }} />
              </span>
              <span className="bar-value">{t('ohaeng.count', { n })}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 className="section-title">{t('ohaeng.most')}</h2>
        {most.map((el) => (
          <p key={el} className="body">
            <span className={`chip el-${el}`}>{elementLabel(el, c, lang)}</span> {c.excess[el]}
          </p>
        ))}
        <h2 className="section-title">{t('ohaeng.lack')}</h2>
        {missing.length === 0 ? (
          <p className="body">{t('ohaeng.noLack')}</p>
        ) : (
          missing.map((el) => (
            <p key={el} className="body">
              <span className={`chip el-${el}`}>{elementLabel(el, c, lang)}</span> {c.lack[el]}
            </p>
          ))
        )}
      </section>

      <section className="card">
        <h2 className="section-title">{t('ohaeng.strengthTitle')}</h2>
        <div className="meter" aria-hidden="true">
          <span className="meter-fill" style={{ width: `${pct}%` }} />
          <span className="meter-mark" style={{ left: '42%' }} />
          <span className="meter-mark" style={{ left: '55%' }} />
        </div>
        <div className="meter-labels" aria-hidden="true">
          <span>{t('ohaeng.weak')}</span>
          <span>{t('ohaeng.balanced')}</span>
          <span>{t('ohaeng.strong')}</span>
        </div>
        <p className="keyword">
          <span className="chip strong">{strengthLabel}</span>
          {t('ohaeng.strengthScale', { pct })}
        </p>
        <p className="body">{c.strength[saju.strength]}</p>
      </section>

      <section className="card">
        <h2 className="section-title">{t('ohaeng.yongsinTitle')}</h2>
        <ul className="list">
          {saju.yongsin.map((el) => (
            <li key={el}>
              <span className={`chip el-${el}`}>{elementLabel(el, c, lang)}</span>
              <span>{c.yongsin[el]}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
