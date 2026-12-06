import { Navigate, useSearchParams } from 'react-router-dom';
import { Character } from '../components/Character';
import { characterName, gzHanja } from '../components/format';
import { useLang } from '../i18n';
import { stemElement } from '../lib/constants';
import { CATEGORIES, dailyFortune, luckOf, periodFortunes, type Fortune, type FortuneKind } from '../lib/fortune';
import { seededRandom } from '../lib/random';
import { birthKey } from '../lib/saju';
import { todayYmd } from '../lib/time';
import type { Pillar, Saju, Ymd } from '../lib/types';
import { useSaju } from '../session';

const KINDS: FortuneKind[] = ['day', 'month', 'year'];
const ymdNum = (d: Ymd) => d.y * 10000 + d.m * 100 + d.d;
function daysBetween(start: Ymd, end: Ymd): Ymd[] {
  const out: Ymd[] = [];
  for (let t = Date.UTC(start.y, start.m - 1, start.d); t <= Date.UTC(end.y, end.m - 1, end.d); t += 86400000) {
    const d = new Date(t);
    out.push({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() });
  }
  return out;
}

export function FortunePage() {
  const data = useSaju();
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  if (!data) return <Navigate to="/" replace />;
  const { input, saju } = data;
  const kind: FortuneKind = KINDS.includes(params.get('p') as FortuneKind) ? (params.get('p') as FortuneKind) : 'day';

  const key = birthKey(input);
  const periods = periodFortunes(saju, input.gender, Date.now(), key);
  const fortune = kind === 'day' ? dailyFortune(saju, input.gender, todayYmd(), key) : periods[kind];

  // 이달: 기간 안의 하루하루 운세 / 올해: 12개월 운세에서 좋은 때와 조심할 때를 고른다
  let picks: { good: Fortune[]; caution: Fortune[] } | null = null;
  if (kind !== 'day') {
    const pool = kind === 'month' ? daysBetween(fortune.start, fortune.end).map((d) => dailyFortune(saju, input.gender, d, key)) : periods.months;
    const sorted = [...pool].sort((a, b) => b.total - a.total);
    const byDate = (a: Fortune, b: Fortune) => ymdNum(a.start) - ymdNum(b.start);
    picks = {
      good: sorted.slice(0, kind === 'month' ? 3 : 2).sort(byDate),
      caution: sorted.slice(-2).filter((f) => f.luck !== 0).sort(byDate),
    };
  }

  return (
    <div className="stack">
      <div className="seg wide" role="tablist">
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={kind === k}
            className={kind === k ? 'on' : ''}
            onClick={() => setParams(k === 'day' ? {} : { p: k }, { replace: true })}
          >
            {t(`fortune.tabs.${k}`)}
          </button>
        ))}
      </div>
      <FortuneView f={fortune} saju={saju} picks={picks} />
      {kind === 'year' && <MonthFlow months={periods.months} current={periods.currentIndex} />}
    </div>
  );
}

function FortuneView({ f, saju, picks }: { f: Fortune; saju: Saju; picks: { good: Fortune[]; caution: Fortune[] } | null }) {
  const { t, lang, c } = useLang();
  const date = (d: Ymd) => t('dateFormat', d as unknown as Record<string, number>);
  const when = t(`fortune.when.${f.kind}`);
  const whenTopic = t(`fortune.whenTopic.${f.kind}`);
  const fill = (text: string) => text.replace(/\{whenTopic\}/g, whenTopic).replace(/\{when\}/g, when);
  const rnd = seededRandom(`${f.seed}|text`);

  const keyword =
    f.kind === 'day' ? rnd.pick(c.dailyKeyword[f.group][f.luck])
    : f.kind === 'month' ? c.monthKeyword[f.group][f.luck]
    : c.yearKeyword[f.group][f.luck];
  const body = rnd.pick((f.kind === 'day' ? c.daily : f.kind === 'month' ? c.month : c.year)[f.group][f.luck]);
  const showCaution = f.luck === 2 || f.relation === 'chung' || f.relation === 'hyeong';
  const extra = showCaution ? rnd.pick(c.caution) : rnd.pick(c.tip);
  const luckLabels = t('fortune.luck', { returnObjects: true }) as unknown as string[];

  const title =
    f.kind === 'day' ? t('fortune.dayTitle')
    : f.kind === 'month' ? t('fortune.monthTitle')
    : t('fortune.yearTitle', { gz: gzHanja(f.pillar) });
  const period = f.kind === 'day' ? date(f.start) : t('fortune.period', { start: date(f.start), end: date(f.end) });
  const me = saju.pillars.day;
  const long = f.kind !== 'day';
  const el = stemElement(f.pillar.stem);
  const favorKey = saju.yongsin.includes(el) ? 'favorGood' : saju.gisin.includes(el) ? 'favorBad' : 'favorNeutral';
  const short = (d: Ymd) => `${d.m}/${d.d}`;
  const pickLabel = (p: Fortune) =>
    p.kind === 'day' ? `${short(p.start)} (${gzHanja(p.pillar)})` : t('fortune.monthLabel', { m: p.start.m, range: `${short(p.start)}〜${short(p.end)}` });

  return (
    <>
      <section className="card">
        <p className="period">{period}</p>
        <h1 className="page-title">{title}</h1>
        {f.kind === 'month' && <p className="muted small">{t('fortune.monthNote', { jie: c.jieName[f.pillar.branch] })}</p>}
        {f.kind === 'year' && <p className="muted small">{t('fortune.yearNote')}</p>}

        <div className="score-row">
          <ScoreRing value={f.total} label={t('fortune.total')} point={t('fortune.point')} />
          <div className="score-text">
            <span className={`luck luck-${f.luck}`}>{luckLabels[f.luck]}</span>
            <p className="big-keyword">「{keyword}」</p>
          </div>
        </div>

        <p className="body">{body}</p>
        {long && <p className="body">{t(`fortune.${favorKey}`, { when, whenTopic, el: c.element[el] })}</p>}
        {f.relation && <p className="body">{fill(c.relation[f.relation])}</p>}
        {f.noble && <p className="body accent">{t('fortune.noble')}</p>}
        {f.dohwa && <p className="body accent">{t('fortune.dohwa')}</p>}

        {f.kind === 'day' && (
          <div className={`callout ${showCaution ? 'warn' : ''}`}>
            <b>{showCaution ? t('fortune.caution') : t('fortune.tip')}</b>
            <span>{extra}</span>
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="section-title">{t('fortune.meetTitle', { when })}</h2>
        <div className="meet">
          <CharBadge p={me} caption={t('fortune.me')} name={characterName(me, c, lang)} boar={lang === 'ja'} />
          <span className="meet-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28"><path d="M19 12H5m6-6l-6 6 6 6" fill="none" stroke="#9A93AB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <CharBadge p={f.pillar} caption={when} name={characterName(f.pillar, c, lang)} boar={lang === 'ja'} />
        </div>
        <p className="body">
          {t('fortune.meetText', { when, whenTopic, name: characterName(f.pillar, c, lang), gz: gzHanja(f.pillar), s: c.sipsin[f.sipsin] })}
        </p>
        <p className="muted small">{t('fortune.charNote')}</p>
      </section>

      <section className="card">
        <h2 className="section-title">{t('fortune.categoryTitle')}</h2>
        <ul className="cats">
          {CATEGORIES.map((k, i) => {
            const score = f.scores[k];
            const pool = long ? c.categoryDetail[i][luckOf(score)] : c.category[i][luckOf(score)];
            const text = seededRandom(`${f.seed}|${k}`).pick(pool);
            return (
              <li key={k}>
                <div className="cat-head">
                  <span className="bar-name">{t(`fortune.cat.${k}`)}</span>
                  <span className="bar-track"><span className="bar-fill" style={{ width: `${score}%` }} /></span>
                  <span className="bar-value">{score}{t('fortune.point')}</span>
                </div>
                <p className={long ? 'cat-text long' : 'cat-text'}>{fill(text)}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {long && (
        <section className="card">
          <h2 className="section-title">{t('fortune.adviceTitle', { when })}</h2>
          <ol className="advice">
            {c.advice[f.group].map((a) => <li key={a}>{a}</li>)}
          </ol>
        </section>
      )}

      {picks && (
        <section className="card picks">
          <div>
            <h2 className="section-title small">{f.kind === 'month' ? t('fortune.goodDays') : t('fortune.goodMonths')}</h2>
            <ul>{picks.good.map((p) => <li key={p.seed} className="pick good">{pickLabel(p)}<b>{p.total}</b></li>)}</ul>
          </div>
          {picks.caution.length > 0 && (
            <div>
              <h2 className="section-title small">{f.kind === 'month' ? t('fortune.cautionDays') : t('fortune.cautionMonths')}</h2>
              <ul>{picks.caution.map((p) => <li key={p.seed} className="pick caution">{pickLabel(p)}<b>{p.total}</b></li>)}</ul>
            </div>
          )}
        </section>
      )}
    </>
  );
}

function MonthFlow({ months, current }: { months: Fortune[]; current: number }) {
  const { t, c } = useLang();
  const short = (d: Ymd) => `${d.m}/${d.d}`;
  return (
    <section className="card">
      <h2 className="section-title">{t('fortune.flowTitle')}</h2>
      <ul className="flow">
        {months.map((m, i) => (
          <li key={m.seed} className={i === current ? 'now' : ''}>
            <span className="flow-date">{short(m.start)}〜{short(m.end)}</span>
            <span className="flow-gz">{gzHanja(m.pillar)}<small>{c.jieName[m.pillar.branch]}</small></span>
            <span className="bar-track"><span className={`bar-fill luck-bar-${m.luck}`} style={{ width: `${m.total}%` }} /></span>
            <span className="bar-value">{m.total}</span>
            {i === current && <span className="flow-now">{t('fortune.now')}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function CharBadge({ p, caption, name, boar }: { p: Pillar; caption: string; name: string; boar: boolean }) {
  return (
    <div className="badge">
      <Character branch={p.branch} element={stemElement(p.stem)} boar={boar} size={96} label={name} />
      <span className="badge-caption">{caption}</span>
      <span className="badge-name">{name}</span>
    </div>
  );
}

function ScoreRing({ value, label, point }: { value: number; label: string; point: string }) {
  const r = 52;
  const len = 2 * Math.PI * r;
  return (
    <div className="ring" role="img" aria-label={`${label} ${value}${point}`}>
      <svg viewBox="0 0 120 120" width="132" height="132" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#EEE9F7" strokeWidth="12" />
        <circle
          cx="60" cy="60" r={r} fill="none" stroke="#F0625A" strokeWidth="12" strokeLinecap="round"
          strokeDasharray={`${(len * value) / 100} ${len}`} transform="rotate(-90 60 60)"
        />
      </svg>
      <span className="ring-text">
        <small>{label}</small>
        <b>{value}</b>
      </span>
    </div>
  );
}
