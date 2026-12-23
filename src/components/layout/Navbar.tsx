import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MkLogo } from '../common/MkLogo';
import { GlobalSearchBar } from '../common/GlobalSearchBar';
import { useAuthStore } from '../../store/useAuthStore';

export const Navbar: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const links = [
    { to: '/', label: t('nav.liveScores'), icon: 'fa-solid fa-futbol' },
    { to: '/leagues', label: t('nav.leagues'), icon: 'fa-solid fa-trophy' },
    { to: '/compare', label: t('nav.compare'), icon: 'fa-solid fa-scale-balanced' },
    { to: '/predictions', label: t('nav.predictions'), icon: 'fa-solid fa-bullseye' },
    { to: '/news', label: t('nav.news'), icon: 'fa-solid fa-newspaper' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-5 shrink-0">
          <Link to="/" className="hover:opacity-95 transition-opacity">
            <MkLogo size={34} />
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-primary/15 text-primary'
                      : 'text-muted hover:text-ink hover:bg-cardHover'
                  }`
                }
              >
                <i className={`${item.icon} text-xs`} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex-1 flex justify-end items-center gap-2.5">
          <div className="hidden md:block w-full max-w-xs">
            <GlobalSearchBar />
          </div>

          <span
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-live/15 text-live text-[11px] font-bold whitespace-nowrap shrink-0"
            title="Live Socket.IO Feed"
          >
            <i className="fa-solid fa-tower-broadcast text-[11px] animate-pulse" />
            <span>LIVE</span>
          </span>

          <Link
            to="/settings"
            className="w-9 h-9 rounded-xl border border-border bg-card hover:bg-cardHover text-muted hover:text-ink transition-colors shrink-0 flex items-center justify-center"
            title={t('nav.settings')}
            aria-label={t('nav.settings')}
          >
            <i className="fa-solid fa-gear text-sm" />
          </Link>

          {user ? (
            <Link
              to="/settings"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary/15 border border-primary/30 text-primary text-xs font-bold hover:bg-primary/20 transition-colors whitespace-nowrap shrink-0"
            >
              <i className="fa-solid fa-circle-user text-sm shrink-0" />
              <span className="hidden sm:inline max-w-[90px] truncate">{user.name}</span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-colors shadow-sm whitespace-nowrap shrink-0"
            >
              <i className="fa-solid fa-right-to-bracket text-xs shrink-0" />
              <span className="hidden sm:inline">{t('nav.login')}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-3 pb-2.5">
        <GlobalSearchBar />
      </div>
    </header>
  );
};
