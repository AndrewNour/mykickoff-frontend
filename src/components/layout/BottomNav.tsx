import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const BottomNav: React.FC = () => {
  const { t } = useTranslation();
  const items = [
    { to: '/', label: t('nav.liveScores'), icon: 'fa-solid fa-futbol' },
    { to: '/leagues', label: t('nav.leagues'), icon: 'fa-solid fa-trophy' },
    { to: '/compare', label: t('nav.compare'), icon: 'fa-solid fa-scale-balanced' },
    { to: '/news', label: t('nav.news'), icon: 'fa-solid fa-newspaper' },
    { to: '/settings', label: t('nav.account'), icon: 'fa-solid fa-gear' },
  ];

  return (
    <nav className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-card/95 backdrop-blur-md px-2 py-1.5">
      <div className="grid grid-cols-5 gap-1">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold transition-colors ${
                isActive ? 'text-primary bg-primary/10' : 'text-muted'
              }`
            }
          >
            <i className={`${it.icon} text-sm mb-0.5`} />
            <span className="truncate max-w-full px-1">{it.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
