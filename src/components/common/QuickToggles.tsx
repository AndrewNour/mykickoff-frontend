import React from 'react';
import { Sun, Moon, Eye, EyeOff, Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePrefsStore } from '../../store/usePrefsStore';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = usePrefsStore();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="p-2 rounded-xl border border-border bg-card hover:bg-cardHover text-ink transition-colors"
      title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
    >
      {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-primary" />}
    </button>
  );
};

export const LangSwitch: React.FC = () => {
  const { lang, setLang } = usePrefsStore();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-border bg-card hover:bg-cardHover text-xs font-bold text-ink transition-colors whitespace-nowrap shrink-0"
      title="Switch Language"
    >
      <Languages className="w-3.5 h-3.5 text-primary" />
      <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
    </button>
  );
};

export const SpoilerToggle: React.FC = () => {
  const { t } = useTranslation();
  const { spoilerFree, toggleSpoilerFree } = usePrefsStore();
  return (
    <button
      type="button"
      onClick={toggleSpoilerFree}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
        spoilerFree
          ? 'border-live bg-live/15 text-live'
          : 'border-border bg-card hover:bg-cardHover text-muted hover:text-ink'
      }`}
      title={t('spoiler.mode')}
    >
      {spoilerFree ? <EyeOff className="w-3.5 h-3.5 shrink-0" /> : <Eye className="w-3.5 h-3.5 shrink-0" />}
      <span className="hidden 2xl:inline">{spoilerFree ? t('spoiler.active') : t('spoiler.mode')}</span>
    </button>
  );
};
