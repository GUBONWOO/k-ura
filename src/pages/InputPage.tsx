import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../i18n';
import { CITIES, DEFAULT_CITY, MAX_YEAR, MIN_YEAR } from '../lib/constants';
import { ERAS, eraByKey, eraOf, eraOfYear, isValidEraDate, toEraYear, toGregorian, type EraKey } from '../lib/era';
import { calcSaju } from '../lib/saju';
import type { BirthInput, Country } from '../lib/types';
import { loadBirth, saveBirth } from '../session';

interface FormState {
  name: string;
  gender: 'M' | 'F' | '';
  country: Country;
  countryTouched: boolean;
  calendar: 'solar' | 'lunar';
  isLeapMonth: boolean;
  yearMode: 'wareki' | 'seireki';
  era: EraKey;
  eraYear: string;
  year: string; // 항상 서기(음력이면 음력 연도)
  month: string;
  day: string;
  hour: string;
  minute: string;
  unknownTime: boolean;
  cityId: string;
}

function fromSaved(saved: BirthInput | null, country: Country): FormState {
  const base: FormState = {
    name: '', gender: '', country, countryTouched: false, calendar: 'solar', isLeapMonth: false,
    yearMode: 'wareki', era: 'showa', eraYear: '', year: '', month: '', day: '',
    hour: '', minute: '', unknownTime: false, cityId: DEFAULT_CITY[country],
  };
  if (!saved) return base;
  const era = eraOf({ y: saved.year, m: saved.month, d: saved.day }) ?? 'showa';
  return {
    ...base,
    name: saved.name ?? '',
    gender: saved.gender,
    country: saved.country,
    countryTouched: true,
    calendar: saved.calendar,
    isLeapMonth: saved.isLeapMonth,
    era,
    eraYear: String(toEraYear(era, saved.year)),
    yearMode: eraOf({ y: saved.year, m: saved.month, d: saved.day }) ? 'wareki' : 'seireki',
    year: String(saved.year),
    month: String(saved.month),
    day: String(saved.day),
    hour: saved.hour === null ? '' : String(saved.hour),
    minute: saved.minute === null ? '' : String(saved.minute),
    unknownTime: saved.hour === null,
    cityId: saved.cityId,
  };
}

export function InputPage() {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const [f, setF] = useState<FormState>(() => fromSaved(loadBirth(), lang === 'ko' ? 'KR' : 'JP'));
  const [error, setError] = useState('');

  const set = (patch: Partial<FormState>) => {
    setError('');
    setF((prev) => ({ ...prev, ...patch }));
  };

  /** 출생지를 바꾸면 입력 방식과 보정 도시가 출생지를 따라간다 */
  const changeCountry = (country: Country, touched: boolean) => {
    setF((prev) => {
      if (prev.country === country) return { ...prev, countryTouched: prev.countryTouched || touched };
      const next: FormState = { ...prev, country, countryTouched: prev.countryTouched || touched, cityId: DEFAULT_CITY[country] };
      if (country === 'JP') {
        next.calendar = 'solar';
        next.isLeapMonth = false;
        const y = Number(prev.year);
        const era = y ? eraOf({ y, m: Number(prev.month) || 12, d: Number(prev.day) || 31 }) ?? eraOfYear(y) : null;
        if (era) {
          next.yearMode = 'wareki';
          next.era = era;
          next.eraYear = String(toEraYear(era, y));
        } else {
          next.yearMode = y ? 'seireki' : 'wareki';
        }
      }
      return next;
    });
    setError('');
  };

  // 화면 언어를 바꾸면, 출생지를 직접 고르지 않은 경우에만 기본값을 따라 바꾼다
  useEffect(() => {
    if (!f.countryTouched) changeCountry(lang === 'ko' ? 'KR' : 'JP', false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const setEra = (era: EraKey, eraYear: string) => {
    const n = Number(eraYear);
    set({ era, eraYear, year: n > 0 ? String(toGregorian(era, n)) : '' });
  };

  const setYearMode = (mode: 'wareki' | 'seireki') => {
    if (mode === 'wareki') {
      const y = Number(f.year);
      const era = y ? eraOf({ y, m: Number(f.month) || 12, d: Number(f.day) || 31 }) ?? eraOfYear(y) : null;
      if (era) return set({ yearMode: mode, era, eraYear: String(toEraYear(era, y)) });
    }
    set({ yearMode: mode });
  };

  const eraName = (k: EraKey) => (lang === 'ko' ? eraByKey(k).ko : eraByKey(k).ja);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.gender) return setError(t('error.gender'));
    const y = Number(f.year);
    const m = Number(f.month);
    const d = Number(f.day);
    if (!y || !m || !d) return setError(t('error.required'));
    if (m > 12 || d > 31) return setError(t('error.invalidDate'));
    if (y < MIN_YEAR || y > MAX_YEAR) return setError(t('error.outOfRange', { min: MIN_YEAR, max: MAX_YEAR }));
    if (f.country === 'JP' && f.yearMode === 'wareki' && !isValidEraDate(f.era, { y, m, d })) {
      return setError(t('error.eraMismatch', { era: eraName(f.era) }));
    }
    const hasTime = !f.unknownTime && f.hour !== '';
    if (hasTime && (Number(f.hour) > 23 || Number(f.minute || 0) > 59)) return setError(t('error.invalidTime'));
    const input: BirthInput = {
      name: f.name.trim() || undefined,
      gender: f.gender,
      country: f.country,
      calendar: f.country === 'KR' ? f.calendar : 'solar',
      isLeapMonth: f.country === 'KR' && f.calendar === 'lunar' && f.isLeapMonth,
      year: y,
      month: m,
      day: d,
      hour: hasTime ? Number(f.hour) : null,
      minute: hasTime ? Number(f.minute || 0) : null,
      cityId: f.cityId,
      // 일반적인 방식으로 통일: 경도 보정 항상 적용, 자시는 야자시 구분
      correction: true,
      ziMode: 'split',
    };
    if (!calcSaju(input)) {
      return setError(input.calendar === 'lunar' ? t('error.lunarInvalid') : t('error.invalidDate'));
    }
    saveBirth(input);
    navigate('/saju');
  };

  const isJP = f.country === 'JP';
  const wareki = isJP && f.yearMode === 'wareki';
  const cities = CITIES.filter((c) => c.country === f.country);

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h1 className="page-title">{t('input.title')}</h1>
      <p className="muted">{t('input.lead')}</p>

      <label className="field">
        <span className="label">{t('input.name')}</span>
        <input type="text" value={f.name} maxLength={20} placeholder={t('input.namePlaceholder')} onChange={(e) => set({ name: e.target.value })} />
      </label>

      <fieldset className="field">
        <legend className="label">{t('input.gender')}</legend>
        <div className="seg">
          {(['F', 'M'] as const).map((g) => (
            <button key={g} type="button" className={f.gender === g ? 'on' : ''} aria-pressed={f.gender === g} onClick={() => set({ gender: g })}>
              {g === 'F' ? t('input.female') : t('input.male')}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend className="label">{t('input.birthplace')}</legend>
        <div className="seg">
          {(['JP', 'KR'] as const).map((c) => (
            <button key={c} type="button" className={f.country === c ? 'on' : ''} aria-pressed={f.country === c} onClick={() => changeCountry(c, true)}>
              {c === 'JP' ? t('input.japan') : t('input.korea')}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="field">
        <span className="label">{t('input.city')}</span>
        <select value={f.cityId} onChange={(e) => set({ cityId: e.target.value })}>
          {cities.map((c) => <option key={c.id} value={c.id}>{lang === 'ko' ? c.ko : c.ja}</option>)}
        </select>
      </label>

      {!isJP && (
        <fieldset className="field">
          <legend className="label">{t('input.calendar')}</legend>
          <div className="row">
            <div className="seg">
              {(['solar', 'lunar'] as const).map((cal) => (
                <button key={cal} type="button" className={f.calendar === cal ? 'on' : ''} aria-pressed={f.calendar === cal} onClick={() => set({ calendar: cal, isLeapMonth: false })}>
                  {t(`input.${cal}`)}
                </button>
              ))}
            </div>
            {f.calendar === 'lunar' && (
              <label className="check">
                <input type="checkbox" checked={f.isLeapMonth} onChange={(e) => set({ isLeapMonth: e.target.checked })} />
                {t('input.leap')}
              </label>
            )}
          </div>
        </fieldset>
      )}

      {isJP && (
        <fieldset className="field">
          <legend className="label">{t('input.yearFormat')}</legend>
          <div className="seg">
            {(['wareki', 'seireki'] as const).map((mode) => (
              <button key={mode} type="button" className={f.yearMode === mode ? 'on' : ''} aria-pressed={f.yearMode === mode} onClick={() => setYearMode(mode)}>
                {t(`input.${mode}`)}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="field">
        <legend className="label">{t('input.birthday')}</legend>
        <div className="row date">
          {wareki ? (
            <>
              <select aria-label="era" value={f.era} onChange={(e) => setEra(e.target.value as EraKey, f.eraYear)}>
                {ERAS.map((era) => (
                  <option key={era.key} value={era.key}>{eraName(era.key)}</option>
                ))}
              </select>
              <Digits value={f.eraYear} max={2} label={t('input.year')} placeholder="60" onChange={(v) => setEra(f.era, v)} />
              <span className="unit">{t('input.year')}</span>
            </>
          ) : (
            <>
              <Digits value={f.year} max={4} wide label={t('input.year')} placeholder="1990" onChange={(v) => set({ year: v })} />
              <span className="unit">{t('input.year')}</span>
            </>
          )}
          <Digits value={f.month} max={2} label={t('input.month')} placeholder="5" onChange={(v) => set({ month: v })} />
          <span className="unit">{t('input.month')}</span>
          <Digits value={f.day} max={2} label={t('input.day')} placeholder="15" onChange={(v) => set({ day: v })} />
          <span className="unit">{t('input.day')}</span>
        </div>
        {wareki && f.year && <p className="hint">{t('input.seireki')} {f.year}{t('input.year')}</p>}
      </fieldset>

      <fieldset className="field">
        <legend className="label">{t('input.time')}</legend>
        <div className="row">
          <Digits value={f.hour} max={2} label={t('input.hour')} placeholder="7" disabled={f.unknownTime} onChange={(v) => set({ hour: v })} />
          <span className="unit">{t('input.hour')}</span>
          <Digits value={f.minute} max={2} label={t('input.minute')} placeholder="30" disabled={f.unknownTime} onChange={(v) => set({ minute: v })} />
          <span className="unit">{t('input.minute')}</span>
          <label className="check">
            <input type="checkbox" checked={f.unknownTime} onChange={(e) => set({ unknownTime: e.target.checked })} />
            {t('input.unknownTime')}
          </label>
        </div>
      </fieldset>

      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="primary">{t('input.submit')}</button>
      <p className="hint center">{t('input.privacy')}</p>
    </form>
  );
}

/** 숫자만 받는 키보드 입력칸 (모바일에서는 숫자 키패드) */
function Digits({
  value, max, label, placeholder, onChange, disabled = false, wide = false,
}: {
  value: string; max: number; label: string; placeholder: string;
  onChange: (v: string) => void; disabled?: boolean; wide?: boolean;
}) {
  return (
    <input
      className={wide ? 'num wide' : 'num'}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={max}
      value={value}
      placeholder={placeholder}
      aria-label={label}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, max))}
    />
  );
}
