import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api, API_URL } from '../services/api';
import { usePrefsStore } from '../store/usePrefsStore';
import { LogoImage } from '../components/common/LogoImage';
import { CountryFlag } from '../components/common/CountryFlag';
import { ClubProfileSkeleton } from '../components/common/Skeletons';

function ageFromDob(dob: string) {
  const dt = new Date(dob);
  if (Number.isNaN(dt.getTime())) return 45;
  return Math.floor((Date.now() - dt.getTime()) / (365.25 * 24 * 3600 * 1000));
}

export const CoachProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { lang } = usePrefsStore();
  const [selectedSeason, setSelectedSeason] = useState<string>('ALL');
  const [coachTrophyTab, setCoachTrophyTab] = useState<'team' | 'individual'>('team');

  const { data, isLoading } = useQuery({
    queryKey: ['coach', id],
    queryFn: async () => (await api.get(`/coaches/${id}`)).data,
  });

  if (isLoading || !data?.coach) return <ClubProfileSkeleton />;
  const c = data.coach;
  const seasonList: any[] = c.seasonStats || [];
  const activeStats =
    seasonList.find((s) => s.season === selectedSeason) ||
    seasonList[0] ||
    c.careerStats || { matches: 0, wins: 0, draws: 0, losses: 0, winRate: 0 };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 flex flex-col sm:flex-row items-center gap-6">
        <LogoImage
          src={c.photoUrl || `/api/media/player-photo?name=${encodeURIComponent(c.fullNameEn || 'Coach')}&role=coach`}
          alt={c.fullNameEn}
          size={98}
          rounded
        />
        <div className="space-y-2 text-center sm:text-start flex-1">
          <span className="text-xs font-extrabold text-primary uppercase inline-flex items-center gap-1.5">
            <i className="fa-solid fa-user-tie" />
            <span>{t('entities.coachTitle')}</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-ink">
            {lang === 'ar' ? c.fullNameAr : c.fullNameEn}
          </h1>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CountryFlag code={c.countryCode} name={c.nationalityEn} size={16} />
              <span>{lang === 'ar' ? c.nationalityAr : c.nationalityEn}</span>
            </span>
            <span>•</span>
            <span>{ageFromDob(c.birthDate)} {t('player.years')}</span>
            {c.currentTeamId && (
              <>
                <span>•</span>
                <Link to={`/clubs/${c.currentTeamId._id}`} className="text-primary font-bold hover:underline">
                  {lang === 'ar' ? c.currentTeamId.nameAr : c.currentTeamId.nameEn}
                </Link>
              </>
            )}
          </div>
          <p className="text-xs text-muted leading-relaxed pt-1">{lang === 'ar' ? c.bioAr : c.bioEn}</p>
        </div>

        {/* Dynamic Win Rate by Selected Season! */}
        <div className="p-4 rounded-2xl bg-live/10 border border-live/40 text-center shrink-0 min-w-[165px] space-y-2">
          {seasonList.length > 0 && (
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="w-full px-2.5 py-1 rounded-lg bg-card border border-border text-[11px] font-extrabold text-ink text-center focus:outline-none focus:border-live"
            >
              {seasonList.map((s) => (
                <option key={s.season} value={s.season}>
                  {lang === 'ar' ? s.labelAr : s.labelEn}
                </option>
              ))}
            </select>
          )}
          <div className="text-2xl font-black text-live tabular-nums">{activeStats.winRate}%</div>
          <div className="text-[11px] font-bold text-ink">{t('entities.winRate')}</div>
          <div className="text-[10px] text-muted tabular-nums">
            {activeStats.wins}W / {activeStats.draws}D / {activeStats.losses}L ({activeStats.matches})
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
            <i className="fa-solid fa-chess-board text-primary" />
            <span>{t('entities.preferredFormations')}</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {(c.preferredFormations || []).map((f: string) => (
              <span key={f} className="px-3 py-1.5 rounded-xl bg-primary/15 text-primary font-mono font-extrabold text-xs">
                {f}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
            <i className="fa-solid fa-clock-rotate-left text-live" />
            <span>{t('entities.previousClubs')}</span>
          </h2>
          {!(c.previousClubs?.length) ? (
            <p className="text-xs text-muted">{lang === 'ar' ? 'مسيرة تدريبية دولية' : 'Career clubs record'}</p>
          ) : (
            <div className="space-y-2">
              {c.previousClubs.map((cl: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-bg border border-border text-xs">
                  <span className="font-bold text-ink">{lang === 'ar' ? cl.nameAr : cl.nameEn}</span>
                  <span className="text-muted tabular-nums">{cl.fromYear} – {cl.toYear}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Coach Honours Split cleanly into Team Trophies + Individual Coach Awards! */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
              <i className="fa-solid fa-trophy text-amber-400" />
              <span>{lang === 'ar' ? 'بطولات وجوائز المدرب' : 'Manager Honours'}</span>
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCoachTrophyTab('team')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border transition-all ${
                  coachTrophyTab === 'team'
                    ? 'bg-primary text-white border-primary'
                    : 'bg-bg border-border text-muted hover:text-ink'
                }`}
              >
                {lang === 'ar' ? 'جماعية' : 'Team'} ({(c.teamTrophies || c.trophies || []).length})
              </button>
              <button
                type="button"
                onClick={() => setCoachTrophyTab('individual')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border transition-all ${
                  coachTrophyTab === 'individual'
                    ? 'bg-live text-[#0b0e14] border-live'
                    : 'bg-bg border-border text-muted hover:text-ink'
                }`}
              >
                {lang === 'ar' ? 'فردية' : 'Individual'} ({(c.individualAwards || []).length})
              </button>
            </div>
          </div>

          {(() => {
            const activeList =
              coachTrophyTab === 'team' ? c.teamTrophies || c.trophies || [] : c.individualAwards || [];
            if (!activeList.length) {
              return (
                <p className="text-xs text-muted">
                  {coachTrophyTab === 'team'
                    ? lang === 'ar'
                      ? 'لا توجد بطولات جماعية مسجلة بعد'
                      : 'No team trophies recorded yet'
                    : lang === 'ar'
                    ? 'لا توجد جوائز فردية مسجلة بعد'
                    : 'No individual awards recorded yet'}
                </p>
              );
            }
            return (
              <div className="space-y-2 max-h-80 overflow-y-auto pe-1">
                {activeList.map((tr: any, idx: number) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-bg border border-border text-xs">
                    <div className="font-bold text-ink flex items-center gap-1.5">
                      <i
                        className={`fa-solid ${
                          coachTrophyTab === 'individual' ? 'fa-medal text-amber-400' : 'fa-trophy text-live'
                        } text-[10px] shrink-0`}
                      />
                      <span>{lang === 'ar' ? tr.nameAr : tr.nameEn}</span>
                    </div>
                    <div className="text-muted mt-0.5">
                      {lang === 'ar' ? tr.clubAr : tr.clubEn}
                      {tr.season ? (
                        <>
                          {' '}
                          • <span className="text-live font-bold">{tr.season}</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

export const StadiumProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { lang } = usePrefsStore();
  const search = typeof window !== 'undefined' ? window.location.search : '';
  const { data, isLoading } = useQuery({
    queryKey: ['stadium', id, search],
    queryFn: async () => (await api.get(`/stadiums/${id}${search}`)).data,
  });

  if (isLoading || !data?.stadium) return <ClubProfileSkeleton />;
  const s = data.stadium;

  const backendOrigin = API_URL.replace(/\/api\/?$/, '');
  const ownerLogo = s.ownerTeamLogoUrl || s.ownerTeamId?.logoUrl;
  const rawStadiumPhoto =
    s.photoUrl || `/api/media/stadium-photo?name=${encodeURIComponent(s.nameEn || s.nameAr || 'Stadium')}`;
  const stadiumPhoto = rawStadiumPhoto.startsWith('/api/')
    ? `${backendOrigin}${rawStadiumPhoto}`
    : rawStadiumPhoto;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-xl">
        {/* Real Full-Width Stadium Aerial / Pitch Hero Banner */}
        <div className="relative h-56 sm:h-72 w-full bg-bg overflow-hidden">
          <img
            src={stadiumPhoto}
            alt={s.nameEn}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/55 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/25 border border-primary/40 text-xs font-extrabold text-white backdrop-blur-sm">
                <i className="fa-solid fa-location-dot text-live" />
                <span>{t('entities.stadiumTitle')}</span>
              </span>
              <h1 className="text-2xl sm:text-4xl font-black text-white drop-shadow">
                {lang === 'ar' ? s.nameAr : s.nameEn}
              </h1>
              <p className="text-sm text-slate-200 inline-flex items-center gap-2 font-semibold">
                <CountryFlag code={s.countryCode} name={s.countryEn} size={18} />
                <span>{lang === 'ar' ? `${s.cityAr}، ${s.countryAr}` : `${s.cityEn}, ${s.countryEn}`}</span>
              </p>
            </div>

            {ownerLogo && (s.ownerTeamNameAr || s.ownerTeamNameEn) && (
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[#0b0e14]/80 border border-white/15 backdrop-blur-md shrink-0">
                <LogoImage src={ownerLogo} alt={s.ownerTeamNameEn} size={32} />
                <span className="text-sm font-black text-white">
                  {lang === 'ar' ? s.ownerTeamNameAr : s.ownerTeamNameEn}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-6 border-t border-border bg-bg/60 tabular-nums">
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="text-xs text-muted flex items-center gap-1.5">
              <i className="fa-regular fa-calendar text-primary" /> {t('entities.openedYear')}
            </div>
            <div className="text-xl font-black text-ink mt-1">{s.openedYear}</div>
          </div>
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="text-xs text-muted flex items-center gap-1.5">
              <i className="fa-solid fa-users text-live" /> {t('entities.capacity')}
            </div>
            <div className="text-xl font-black text-live mt-1">{s.capacity?.toLocaleString()}</div>
          </div>
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="text-xs text-muted flex items-center gap-1.5">
              <i className="fa-solid fa-shield-halved text-primary" /> {t('entities.ownerClub')}
            </div>
            {s.ownerTeamId ? (
              <Link
                to={`/clubs/${s.ownerTeamId._id || s.ownerTeamId}`}
                className="inline-flex items-center gap-2 mt-1.5 font-extrabold text-primary hover:underline text-sm"
              >
                <LogoImage src={ownerLogo} alt={s.ownerTeamNameEn} size={24} />
                <span>{lang === 'ar' ? s.ownerTeamNameAr : s.ownerTeamNameEn}</span>
              </Link>
            ) : (s.ownerTeamNameAr || s.ownerTeamNameEn) ? (
              <div className="inline-flex items-center gap-2 mt-1.5 text-sm font-extrabold text-ink">
                <LogoImage src={ownerLogo} alt={s.ownerTeamNameEn} size={24} />
                <span>{lang === 'ar' ? s.ownerTeamNameAr : s.ownerTeamNameEn}</span>
              </div>
            ) : (
              <div className="text-sm font-bold text-muted mt-1">—</div>
            )}
          </div>
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="text-xs text-muted flex items-center gap-1.5">
              <i className="fa-solid fa-seedling text-live" /> {t('entities.surface')}
            </div>
            <div className="text-sm font-bold text-ink mt-1.5">{lang === 'ar' ? s.surfaceAr : s.surfaceEn}</div>
          </div>
        </div>

        <div className="p-6 border-t border-border">
          <p className="text-sm text-ink leading-relaxed">{lang === 'ar' ? s.historyAr : s.historyEn}</p>
        </div>
      </div>
    </div>
  );
};

export const RefereeProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { lang } = usePrefsStore();
  const { data, isLoading } = useQuery({
    queryKey: ['referee', id],
    queryFn: async () => (await api.get(`/referees/${id}`)).data,
  });

  if (isLoading || !data?.referee) return <ClubProfileSkeleton />;
  const r = data.referee;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
          <i className="fa-solid fa-shield-halved text-3xl" />
        </div>
        <div className="space-y-2 text-center sm:text-start">
          <span className="text-xs font-extrabold text-amber-400 uppercase">{t('entities.refereeTitle')}</span>
          <h1 className="text-2xl sm:text-3xl font-black text-ink">
            {lang === 'ar' ? r.fullNameAr : r.fullNameEn}
          </h1>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CountryFlag code={r.countryCode} name={r.nationalityEn} size={16} />
              <span>{lang === 'ar' ? r.nationalityAr : r.nationalityEn}</span>
            </span>
            <span>•</span>
            <span>{ageFromDob(r.birthDate)} {t('player.years')}</span>
            <span>•</span>
            <span>{t('entities.fifaSince')} {r.fifaBadgeSince}</span>
          </div>
          <p className="text-xs text-muted leading-relaxed pt-1">{lang === 'ar' ? r.bioAr : r.bioEn}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 tabular-nums">
        {[
          { label: t('entities.matchesOfficiated'), val: r.careerStats?.matchesOfficiated },
          { label: t('entities.avgYellow'), val: r.careerStats?.avgYellowCards },
          { label: t('entities.avgRed'), val: r.careerStats?.avgRedCards },
          { label: t('entities.penaltiesGiven'), val: r.careerStats?.penaltiesAwarded },
          { label: t('entities.varOverturns'), val: r.careerStats?.varOverturns },
        ].map((st) => (
          <div key={st.label} className="rounded-2xl border border-border bg-card p-4 text-center">
            <div className="text-2xl font-black text-ink">{st.val}</div>
            <div className="text-xs text-muted mt-1">{st.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CommentatorProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { lang } = usePrefsStore();
  const { data, isLoading } = useQuery({
    queryKey: ['commentator', id],
    queryFn: async () => (await api.get(`/commentators/${id}`)).data,
  });

  if (isLoading || !data?.commentator) return <ClubProfileSkeleton />;
  const cm = data.commentator;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-primary/15 border border-primary/40 text-primary flex items-center justify-center shrink-0">
          <i className="fa-solid fa-microphone-lines text-3xl" />
        </div>
        <div className="space-y-2 text-center sm:text-start">
          <span className="text-xs font-extrabold text-primary uppercase">{t('entities.commentatorTitle')}</span>
          <h1 className="text-2xl sm:text-3xl font-black text-ink">
            {lang === 'ar' ? cm.fullNameAr : cm.fullNameEn}
          </h1>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CountryFlag code={cm.countryCode} name={cm.nationalityEn} size={16} />
              <span>{lang === 'ar' ? cm.nationalityAr : cm.nationalityEn}</span>
            </span>
            <span>•</span>
            <span>{ageFromDob(cm.birthDate)} {t('player.years')}</span>
            <span>•</span>
            <span className="text-live font-bold">{cm.primaryChannel}</span>
          </div>
          <p className="text-xs text-muted leading-relaxed pt-1">{lang === 'ar' ? cm.bioAr : cm.bioEn}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-ink">{t('entities.signatureLines')}</h2>
          <div className="space-y-2">
            {(lang === 'ar' ? cm.signatureLinesAr : cm.signatureLinesEn).map((line: string, i: number) => (
              <div key={i} className="p-3 rounded-xl bg-bg border border-border text-sm font-bold text-live">
                “{line}”
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-ink">{t('entities.tournaments')}</h2>
          <div className="flex flex-wrap gap-2">
            {(cm.majorTournamentsCovered || []).map((tm: string) => (
              <span key={tm} className="px-3 py-1.5 rounded-xl bg-primary/15 text-primary text-xs font-bold">
                {tm}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
