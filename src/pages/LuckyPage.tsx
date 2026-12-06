import { Navigate } from 'react-router-dom';
import { elementLabel } from '../components/format';
import { useLang } from '../i18n';
import { LUCKY_COLOR_HEX, LUCKY_TIME } from '../lib/constants';
import { dailyLucky } from '../lib/lucky';
import { birthKey } from '../lib/saju';
import { todayYmd } from '../lib/time';
import { useSaju } from '../session';

export function LuckyPage() {
  const data = useSaju();
  const { t, lang, c } = useLang();
  if (!data) return <Navigate to="/" replace />;
  const { input, saju } = data;
  const today = todayYmd();
  const l = dailyLucky(saju, today, birthKey(input));
  const el = l.element;

  return (
    <div className="stack">
      <section className="card">
        <p className="eyebrow">{t('dateFormat', today as unknown as Record<string, number>)}</p>
        <h1 className="page-title">{t('lucky.title')}</h1>
        <p className="muted">
          <span className={`chip el-${el}`}>{elementLabel(el, c, lang)}</span> {t('lucky.basedOn', { el: c.element[el] })}
        </p>
      </section>

      <div className="grid2">
        <section className="card tile">
          <h2 className="tile-title">{t('lucky.color')}</h2>
          <div className="swatches">
            {l.colorIndex.map((i) => (
              <span key={i} className="swatch">
                <span className="swatch-dot" style={{ background: LUCKY_COLOR_HEX[el][i] }} />
                {c.luckyColor[el][i]}
              </span>
            ))}
          </div>
        </section>

        <section className="card tile">
          <h2 className="tile-title">{t('lucky.number')}</h2>
          <div className="numbers">
            {l.numbers.map((n) => <span key={n} className="number">{n}</span>)}
          </div>
        </section>

        <section className="card tile">
          <h2 className="tile-title">{t('lucky.direction')}</h2>
          <p className="tile-value">{c.direction[el]}</p>
        </section>

        <section className="card tile">
          <h2 className="tile-title">{t('lucky.time')}</h2>
          <p className="tile-value">{LUCKY_TIME[el]}</p>
          <p className="muted small">{c.timeName[el]}</p>
        </section>

        <section className="card tile">
          <h2 className="tile-title">{t('lucky.item')}</h2>
          <p className="tile-value">{c.item[el][l.itemIndex]}</p>
        </section>

        <section className="card tile">
          <h2 className="tile-title">{t('lucky.food')}</h2>
          <p className="tile-value">{c.food[el][l.foodIndex]}</p>
        </section>
      </div>
    </div>
  );
}
