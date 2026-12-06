import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { setLang, useLang } from '../i18n';
import type { Lang } from '../lib/types';

const LANGS: { id: Lang; label: string }[] = [
  { id: 'ja', label: '日本語' },
  { id: 'ko', label: '한국어' },
];

const NAV = ['saju', 'ohaeng', 'fortune', 'lucky'] as const;

export function Layout() {
  const { t, lang } = useLang();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onResult = pathname !== '/';

  return (
    <div className="app">
      <header className="top">
        <button type="button" className="logo" onClick={() => navigate(onResult ? '/saju' : '/')}>
          <span className="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22">
              <circle cx="12" cy="12" r="10" fill="#FF8A80" />
              <path d="M12 2a10 10 0 0 1 0 20a5 5 0 0 1 0-10a5 5 0 0 0 0-10z" fill="#5A5E7C" />
              <circle cx="12" cy="7" r="1.8" fill="#FF8A80" />
              <circle cx="12" cy="17" r="1.8" fill="#5A5E7C" />
            </svg>
          </span>
          K-URA
        </button>
        <div className="lang" role="group" aria-label={t('langLabel')}>
          {LANGS.map((l) => (
            <button
              key={l.id}
              type="button"
              className={lang === l.id ? 'on' : ''}
              aria-pressed={lang === l.id}
              onClick={() => setLang(l.id)}
            >
              {l.label}
            </button>
          ))}
        </div>
      </header>

      {onResult && (
        <nav className="tabs" aria-label="menu">
          {NAV.map((key) => (
            <NavLink key={key} to={`/${key}`} className={({ isActive }) => (isActive ? 'tab on' : 'tab')}>
              {t(`nav.${key}`)}
            </NavLink>
          ))}
        </nav>
      )}

      <main className="main">
        <Outlet />
      </main>

      <footer className="foot">
        {onResult && (
          <button type="button" className="ghost" onClick={() => navigate('/')}>
            {t('edit')}
          </button>
        )}
        <p>{t('disclaimer')}</p>
      </footer>
    </div>
  );
}
