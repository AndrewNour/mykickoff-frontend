import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';
import { usePrefsStore } from '../store/usePrefsStore';
import { useAuthStore } from '../store/useAuthStore';
import { subscribeToWebPush } from '../services/push';
import { LogoImage } from '../components/common/LogoImage';
import { ToggleSwitch } from '../components/common/ToggleSwitch';

export const SettingsPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    lang,
    setLang,
    theme,
    setTheme,
    spoilerFree,
    toggleSpoilerFree,
    notifications,
    setNotifications,
    favoriteTeams,
    setTeamAlertOverride,
    reopenOnboarding,
    setLeagueOrder,
  } = usePrefsStore();
  const { user, logout } = useAuthStore();

  const { data: clubsData } = useQuery({
    queryKey: ['clubs'],
    queryFn: async () => (await api.get('/clubs')).data,
  });
  const favClubs = (clubsData?.clubs || []).filter((c: any) => favoriteTeams.includes(c._id));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-black text-ink flex items-center gap-2.5">
          <i className="fa-solid fa-gear text-primary text-xl" />
          {t('nav.settings')}
        </h1>

        {user ? (
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-500/40 bg-red-500/10 text-red-500 dark:text-red-400 text-xs font-bold hover:bg-red-500/20"
          >
            <i className="fa-solid fa-right-from-bracket" />
            <span>{t('nav.logout')}</span>
          </button>
        ) : (
          <Link to="/auth" className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold">
            {t('nav.login')}
          </Link>
        )}
      </div>

      {user && (
        <div className="rounded-2xl border border-border bg-card p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-base font-extrabold text-ink">{user.name}</div>
            <div className="text-xs text-muted">{user.email}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-live/15 text-live text-xs font-black tabular-nums">
            {user.predictionPoints} {lang === 'ar' ? 'نقطة توقعات' : 'Prediction Pts'}
          </div>
        </div>
      )}

      {/* Appearance, Language & Spoiler-Free Mode — ALL housed cleanly in Settings with ON/OFF switches! */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-sm font-extrabold text-ink">
          {lang === 'ar' ? 'المظهر واللغة ووضع عدم الحرق' : 'Appearance, Language & Spoiler-Free'}
        </h2>

        {/* Language Toggle */}
        <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-bg border border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
              <i className="fa-solid fa-language text-base" />
            </div>
            <div>
              <div className="text-sm font-bold text-ink">{lang === 'ar' ? 'لغة الموقع' : 'App Language'}</div>
              <div className="text-xs text-muted">
                {lang === 'ar' ? 'العربية (RTL) / English (LTR)' : 'Switch between Arabic (RTL) & English (LTR)'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setLang('ar')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
                lang === 'ar'
                  ? 'border-primary bg-primary text-white'
                  : 'border-border bg-card text-muted hover:text-ink'
              }`}
            >
              عربي
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
                lang === 'en'
                  ? 'border-primary bg-primary text-white'
                  : 'border-border bg-card text-muted hover:text-ink'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Dark / Light Mode ON/OFF Switch */}
        <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-bg border border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center">
              <i className={`fa-solid ${theme === 'dark' ? 'fa-moon text-live' : 'fa-sun text-amber-500'} text-base`} />
            </div>
            <div>
              <div className="text-sm font-bold text-ink">
                {lang === 'ar' ? 'الوضع الليلي (Dark Mode)' : 'Dark Mode'}
              </div>
              <div className="text-xs text-muted">
                {theme === 'dark'
                  ? lang === 'ar'
                    ? 'مفعّل — Midnight Broadcast OLED'
                    : 'ON — Midnight Broadcast OLED'
                  : lang === 'ar'
                  ? 'مغلق — الوضع النهاري (Light Mode)'
                  : 'OFF — Crisp Light Mode'}
              </div>
            </div>
          </div>
          <ToggleSwitch
            checked={theme === 'dark'}
            onChange={(isDark) => setTheme(isDark ? 'dark' : 'light')}
            ariaLabel="Toggle Dark Mode"
          />
        </div>

        {/* Spoiler-Free Mode (Eye) ON/OFF Switch */}
        <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-bg border border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-live/15 text-live flex items-center justify-center">
              <i className={`fa-solid ${spoilerFree ? 'fa-eye-slash' : 'fa-eye'} text-base`} />
            </div>
            <div>
              <div className="text-sm font-bold text-ink">{t('spoiler.mode')}</div>
              <div className="text-xs text-muted">
                {lang === 'ar'
                  ? 'إخفاء نتائج المباريات وإشعارات الأهداف حتى تضغط لإظهارها'
                  : 'Hide live & final match scores until you tap to reveal'}
              </div>
            </div>
          </div>
          <ToggleSwitch
            checked={spoilerFree}
            onChange={() => toggleSpoilerFree()}
            ariaLabel={t('spoiler.mode')}
          />
        </div>
      </div>

      {/* Notifications — ALL ON/OFF Toggle Switches (NO Checkboxes!) */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
          <i className="fa-solid fa-bell text-live" />
          {t('onboarding.step3')}
        </h2>

        {(
          [
            ['goals', t('onboarding.notifGoals')],
            ['kickoff', t('onboarding.notifKickoff')],
            ['lineups', t('onboarding.notifLineups')],
            ['var', t('onboarding.notifVar')],
            ['fullTime', t('onboarding.notifFullTime')],
          ] as const
        ).map(([k, label]) => (
          <div
            key={k}
            className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-bg border border-border"
          >
            <span className="text-xs sm:text-sm font-bold text-ink">{label}</span>
            <ToggleSwitch
              checked={notifications[k]}
              onChange={(val) => setNotifications({ [k]: val })}
              ariaLabel={label}
            />
          </div>
        ))}

        {favClubs.length > 0 && (
          <div className="pt-3 border-t border-border space-y-2.5">
            <h3 className="text-xs font-extrabold text-muted">
              {lang === 'ar' ? 'تخصيص الإشعارات لكل نادٍ مفضل' : 'Per-Club Notification Controls'}
            </h3>
            {favClubs.map((c: any) => {
              const ov = notifications.teamOverrides?.[c._id] || {
                goals: true,
                kickoff: true,
                lineups: true,
                var: true,
              };
              return (
                <div
                  key={c._id}
                  className="p-3.5 rounded-xl bg-bg border border-border space-y-2.5 text-xs"
                >
                  <div className="flex items-center gap-2 font-extrabold text-ink">
                    <LogoImage src={c.logoUrl} alt={c.nameEn} size={22} />
                    <span>{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {(
                      [
                        ['goals', lang === 'ar' ? 'أهداف' : 'Goals'],
                        ['lineups', lang === 'ar' ? 'تشكيلة' : 'Lineups'],
                        ['var', 'VAR'],
                      ] as const
                    ).map(([k, lbl]) => (
                      <div key={k} className="inline-flex items-center gap-2">
                        <span className="text-xs font-semibold text-muted">{lbl}</span>
                        <ToggleSwitch
                          size="sm"
                          checked={ov[k]}
                          onChange={(val) => setTeamAlertOverride(c._id, k, val)}
                          ariaLabel={`${c.nameEn} ${lbl}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-3 border-t border-border/60">
          <button
            type="button"
            onClick={() => subscribeToWebPush()}
            className="px-4 py-2 rounded-xl bg-primary/15 text-primary text-xs font-bold hover:bg-primary/25"
          >
            {lang === 'ar' ? 'تفعيل إشعارات المتصفح (Web Push)' : 'Enable Web Push Notifications'}
          </button>
          <button
            type="button"
            onClick={reopenOnboarding}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-live/15 text-live text-xs font-bold hover:bg-live/25"
          >
            <i className="fa-solid fa-wand-magic-sparkles" />
            {lang === 'ar' ? 'إعادة فتح معالج المفضلة والإشعارات' : 'Re-open Favorites & Onboarding Wizard'}
          </button>
          <button
            type="button"
            onClick={() => setLeagueOrder([])}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-bg text-muted hover:text-ink text-xs font-bold"
          >
            <i className="fa-solid fa-rotate-left" />
            {lang === 'ar' ? 'إعادة ضبط ترتيب الدوريات' : 'Reset Custom League Order'}
          </button>
        </div>
      </div>
    </div>
  );
};
