import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Check, Bell, Globe, Moon, Sun, Sparkles, X } from 'lucide-react';
import { api } from '../../services/api';
import { usePrefsStore } from '../../store/usePrefsStore';
import { MkLogo } from '../../components/common/MkLogo';
import { LogoImage } from '../../components/common/LogoImage';
import { ToggleSwitch } from '../../components/common/ToggleSwitch';
import { subscribeToWebPush } from '../../services/push';

export const OnboardingWizard: React.FC = () => {
  const { t } = useTranslation();
  const {
    onboardingCompleted,
    completeOnboarding,
    lang,
    setLang,
    theme,
    setTheme,
    favoriteTeams,
    toggleFavoriteTeam,
    favoriteLeagues,
    toggleFavoriteLeague,
    notifications,
    setNotifications,
  } = usePrefsStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [pushStatus, setPushStatus] = useState<'idle' | 'enabled'>('idle');

  const { data: leaguesData } = useQuery({
    queryKey: ['leagues'],
    queryFn: async () => (await api.get('/leagues')).data,
    enabled: !onboardingCompleted,
  });

  const { data: clubsData } = useQuery({
    queryKey: ['clubs'],
    queryFn: async () => (await api.get('/clubs')).data,
    enabled: !onboardingCompleted,
  });

  if (onboardingCompleted) return null;

  const leagues = leaguesData?.leagues || [];
  const clubs = clubsData?.clubs || [];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-3xl border border-border bg-card shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-border bg-gradient-to-r from-primary/15 via-transparent to-live/15 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MkLogo size={42} showWordmark={false} />
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-ink">{t('onboarding.welcome')}</h2>
              <p className="text-xs text-muted">{t('onboarding.subtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={completeOnboarding}
            className="p-2 rounded-xl hover:bg-cardHover text-muted hover:text-ink"
            title={t('app.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-3 border-b border-border text-xs font-bold">
          {[
            { num: 1 as const, label: t('onboarding.step1') },
            { num: 2 as const, label: t('onboarding.step2') },
            { num: 3 as const, label: t('onboarding.step3') },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`py-3 px-2 border-b-2 transition-colors ${
                step === s.num
                  ? 'border-live text-live bg-live/5'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {s.num}. {s.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 max-h-[58vh] overflow-y-auto space-y-5">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-ink mb-3 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-primary" />
                  {lang === 'ar' ? 'اختر لغة الواجهة' : 'Choose Language'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { code: 'ar' as const, title: 'العربية (RTL)', desc: 'واجهة عربية كاملة' },
                    { code: 'en' as const, title: 'English (LTR)', desc: 'Full English interface' },
                  ].map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLang(opt.code)}
                      className={`p-4 rounded-2xl border text-start transition-all ${
                        lang === opt.code
                          ? 'border-primary bg-primary/10 ring-1 ring-primary'
                          : 'border-border bg-bg hover:bg-cardHover'
                      }`}
                    >
                      <div className="font-bold text-sm text-ink">{opt.title}</div>
                      <div className="text-xs text-muted mt-0.5">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-ink mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-live" />
                  {lang === 'ar' ? 'اختر المظهر (Midnight Broadcast)' : 'Choose Theme (Midnight Broadcast)'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`p-4 rounded-2xl border text-start flex items-center gap-3 transition-all ${
                      theme === 'dark'
                        ? 'border-live bg-live/10 ring-1 ring-live'
                        : 'border-border bg-bg hover:bg-cardHover'
                    }`}
                  >
                    <Moon className="w-5 h-5 text-live" />
                    <div>
                      <div className="font-bold text-sm text-ink">Dark Mode</div>
                      <div className="text-xs text-muted">OLED Midnight (#0b0e14)</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`p-4 rounded-2xl border text-start flex items-center gap-3 transition-all ${
                      theme === 'light'
                        ? 'border-primary bg-primary/10 ring-1 ring-primary'
                        : 'border-border bg-bg hover:bg-cardHover'
                    }`}
                  >
                    <Sun className="w-5 h-5 text-amber-500" />
                    <div>
                      <div className="font-bold text-sm text-ink">Light Mode</div>
                      <div className="text-xs text-muted">Crisp Daylight (#f4f6fa)</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-ink mb-2.5">
                  {lang === 'ar' ? 'اختر الدوريات المفضلة' : 'Pick Favorite Leagues'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {leagues.map((l: any) => {
                    const active = favoriteLeagues.includes(l._id);
                    return (
                      <button
                        key={l._id}
                        type="button"
                        onClick={() => toggleFavoriteLeague(l._id)}
                        className={`p-3 rounded-2xl border flex flex-col items-center gap-2 text-center transition-all ${
                          active
                            ? 'border-live bg-live/15 text-ink'
                            : 'border-border bg-bg hover:bg-cardHover text-muted'
                        }`}
                      >
                        <LogoImage src={l.logoUrl} alt={lang === 'ar' ? l.nameAr : l.nameEn} size={30} />
                        <span className="text-xs font-semibold line-clamp-1">
                          {lang === 'ar' ? l.nameAr : l.nameEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-ink mb-2.5">
                  {lang === 'ar' ? 'اختر الفرق المفضلة' : 'Pick Favorite Clubs'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {clubs.map((c: any) => {
                    const active = favoriteTeams.includes(c._id);
                    return (
                      <button
                        key={c._id}
                        type="button"
                        onClick={() => toggleFavoriteTeam(c._id)}
                        className={`p-3 rounded-2xl border flex flex-col items-center gap-2 text-center transition-all relative ${
                          active
                            ? 'border-primary bg-primary/15 text-ink'
                            : 'border-border bg-bg hover:bg-cardHover text-muted'
                        }`}
                      >
                        {active && (
                          <span className="absolute top-2 end-2 w-4 h-4 rounded-full bg-live text-[#0b0e14] flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                        <LogoImage src={c.logoUrl} alt={lang === 'ar' ? c.nameAr : c.nameEn} size={30} />
                        <span className="text-xs font-semibold line-clamp-1">
                          {lang === 'ar' ? c.nameAr : c.nameEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <p className="text-xs text-muted">
                {lang === 'ar'
                  ? 'حدد الإشعارات الفورية التي تريد استقبالها للفرق والدوريات المفضلة:'
                  : 'Choose which real-time alerts you want to receive for your favorite clubs:'}
              </p>

              {(
                [
                  ['goals', t('onboarding.notifGoals')],
                  ['kickoff', t('onboarding.notifKickoff')],
                  ['lineups', t('onboarding.notifLineups')],
                  ['var', t('onboarding.notifVar')],
                  ['fullTime', t('onboarding.notifFullTime')],
                ] as const
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-3.5 rounded-2xl border border-border bg-bg"
                >
                  <span className="text-sm font-semibold text-ink">{label}</span>
                  <ToggleSwitch
                    checked={notifications[key]}
                    onChange={(val) => setNotifications({ [key]: val })}
                    ariaLabel={label}
                  />
                </div>
              ))}

              {favoriteTeams.length > 0 && (
                <div className="pt-3 border-t border-border space-y-2">
                  <h4 className="text-xs font-extrabold text-ink">
                    {lang === 'ar'
                      ? 'تخصيص الإشعارات لكل فريق مفضل على حدة:'
                      : 'Customize Alerts Per Favorite Club:'}
                  </h4>
                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {clubs
                      .filter((c: any) => favoriteTeams.includes(c._id))
                      .map((c: any) => {
                        const ov = notifications.teamOverrides?.[c._id] || {
                          goals: true,
                          kickoff: true,
                          lineups: true,
                          var: true,
                        };
                        return (
                          <div
                            key={c._id}
                            className="p-3 rounded-xl bg-bg border border-border space-y-2 text-xs"
                          >
                            <div className="flex items-center gap-2 font-bold text-ink">
                              <LogoImage src={c.logoUrl} alt={c.nameEn} size={20} />
                              <span>{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              {(
                                [
                                  ['goals', lang === 'ar' ? 'أهداف' : 'Goals'],
                                  ['lineups', lang === 'ar' ? 'تشكيلة' : 'Lineups'],
                                  ['var', 'VAR'],
                                ] as const
                              ).map(([k, lbl]) => (
                                <div key={k} className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                                  <span>{lbl}</span>
                                  <ToggleSwitch
                                    size="sm"
                                    checked={ov[k]}
                                    onChange={(val) =>
                                      usePrefsStore.getState().setTeamAlertOverride(c._id, k, val)
                                    }
                                    ariaLabel={`${c.nameEn} ${lbl}`}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={async () => {
                  const ok = await subscribeToWebPush();
                  if (ok) setPushStatus('enabled');
                }}
                className="w-full mt-2 py-2.5 px-4 rounded-xl border border-primary/40 bg-primary/10 text-primary text-xs font-bold flex items-center justify-center gap-2 hover:bg-primary/20 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {pushStatus === 'enabled'
                  ? lang === 'ar'
                    ? 'تم تفعيل إشعارات المتصفح الفورية!'
                    : 'Browser Push Alerts Enabled!'
                  : lang === 'ar'
                  ? 'تفعيل إشعارات المتصفح الفورية (Web Push)'
                  : 'Enable Browser Instant Push Alerts'}
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-border bg-bg/60 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((step - 1) as 1 | 2)}
              className="px-4 py-2 rounded-xl border border-border text-sm font-bold text-ink hover:bg-cardHover"
            >
              {t('onboarding.prev')}
            </button>
          ) : (
            <button
              type="button"
              onClick={completeOnboarding}
              className="text-xs font-semibold text-muted hover:text-ink"
            >
              {lang === 'ar' ? 'تخطي الآن' : 'Skip for now'}
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((step + 1) as 2 | 3)}
              className="px-6 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-bold transition-colors"
            >
              {t('onboarding.next')}
            </button>
          ) : (
            <button
              type="button"
              onClick={completeOnboarding}
              className="px-6 py-2 rounded-xl bg-live hover:opacity-90 text-[#0b0e14] text-sm font-extrabold transition-opacity"
            >
              {t('onboarding.finish')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
