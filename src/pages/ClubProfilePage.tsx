import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';
import { usePrefsStore } from '../store/usePrefsStore';
import { ClubProfile } from '../types/club';
import { LogoImage } from '../components/common/LogoImage';
import { CountryFlag } from '../components/common/CountryFlag';
import { MatchCard } from '../components/match/MatchCard';
import { ClubProfileSkeleton } from '../components/common/Skeletons';

export const ClubProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { lang, favoriteTeams, toggleFavoriteTeam } = usePrefsStore();

  const { data, isLoading } = useQuery({
    queryKey: ['club', id],
    queryFn: async () => (await api.get(`/clubs/${id}`)).data,
    enabled: Boolean(id),
  });

  if (isLoading || !data?.club) return <ClubProfileSkeleton />;

  const club: ClubProfile & {
    squadAnalytics?: {
      squadSize: number;
      avgAge: number;
      foreignPlayersCount: number;
      totalMarketValueEur: number;
      topValuable: any[];
    };
  } = data.club;
  const analytics = club.squadAnalytics;
  const formatEurClub = (v: number) =>
    v >= 1_000_000_000 ? `€${(v / 1_000_000_000).toFixed(2)}B` : v >= 1_000_000 ? `€${(v / 1_000_000).toFixed(1)}M` : v > 0 ? `€${Math.round(v / 1000)}K` : '—';
  const matches = data.matches || [];
  const name = lang === 'ar' ? club.nameAr : club.nameEn;
  const isFav = favoriteTeams.includes(club._id);

  // Build Google Calendar URL for the club's next upcoming fixture (ZERO .ics downloads!)
  const nextFixture =
    matches.find((m: any) => m.status === 'SCHEDULED' && new Date(m.kickoffAt).getTime() >= Date.now()) ||
    matches[0];
  const googleClubCalUrl = (() => {
    const startDt = nextFixture?.kickoffAt ? new Date(nextFixture.kickoffAt) : new Date(Date.now() + 86400000);
    const endDt = new Date(startDt.getTime() + 115 * 60000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const title = nextFixture
      ? `${nextFixture.homeTeam?.nameEn} vs ${nextFixture.awayTeam?.nameEn} — ${club.nameEn}`
      : `${club.nameEn} Match Schedule — MyKickOff`;
    const loc = club.stadiumId?.nameEn || '';
    const details = `Follow ${club.nameEn} live matches & stats on MyKickOff`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      title
    )}&dates=${fmt(startDt)}/${fmt(endDt)}&location=${encodeURIComponent(loc)}&details=${encodeURIComponent(
      details
    )}`;
  })();

  const posOrder: ('GK' | 'DF' | 'MF' | 'FW')[] = ['GK', 'DF', 'MF', 'FW'];
  const groupedSquad = posOrder.map((pos) => ({
    pos,
    players: (club.currentSquad || []).filter((s) => s.position === pos && s.playerId),
  }));

  return (
    <div className="space-y-6">
      {/* Club Header */}
      <div className="rounded-3xl border border-border bg-card p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-start">
          <LogoImage src={club.logoUrl} alt={name} size={84} className="drop-shadow-lg" />
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-black text-ink">{name}</h1>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CountryFlag code={club.countryCode} name={club.countryEn} size={16} />
                <span>{lang === 'ar' ? club.countryAr : club.countryEn}</span>
              </span>
              {club.foundedYear > 1800 && (
                <>
                  <span>•</span>
                  <span>
                    {t('club.founded')} {club.foundedYear}
                  </span>
                </>
              )}
              {club.stadiumId && (
                <>
                  <span>•</span>
                  <Link
                    to={`/stadiums/${club.stadiumId._id}?name=${encodeURIComponent(club.stadiumId.nameEn || '')}&ownerAr=${encodeURIComponent(club.nameAr || '')}&ownerEn=${encodeURIComponent(club.nameEn || '')}&ownerLogo=${encodeURIComponent(club.logoUrl || '')}`}
                    className="inline-flex items-center gap-1.5 text-primary font-bold hover:underline"
                  >
                    <i className="fa-solid fa-location-dot" />
                    <span>{lang === 'ar' ? club.stadiumId.nameAr : club.stadiumId.nameEn}</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavoriteTeam(club._id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
              isFav
                ? 'border-live bg-live/15 text-live'
                : 'border-border bg-bg text-ink hover:bg-cardHover'
            }`}
          >
            <i className={`${isFav ? 'fa-solid text-live' : 'fa-regular'} fa-star`} />
            <span>{isFav ? (lang === 'ar' ? 'في المفضلة' : 'Favorited') : lang === 'ar' ? 'متابعة النادي' : 'Follow Club'}</span>
          </button>

          {/* Google Calendar Sync ONLY — NO .ics download! */}
          <a
            href={googleClubCalUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-colors"
          >
            <i className="fa-brands fa-google" />
            <span>{lang === 'ar' ? 'مزامنة مع تقويم Google' : 'Sync to Google Calendar'}</span>
          </a>
        </div>
      </div>

      {/* Squad Financial & Age Analytics Strip */}
      {analytics && analytics.squadSize > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="text-[11px] text-muted flex items-center gap-1.5">
              <i className="fa-solid fa-users text-primary" />
              <span>{lang === 'ar' ? 'حجم القائمة' : 'Squad Size'}</span>
            </div>
            <div className="text-xl font-black text-ink mt-1">
              {analytics.squadSize} {lang === 'ar' ? 'لاعب' : 'Players'}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="text-[11px] text-muted flex items-center gap-1.5">
              <i className="fa-solid fa-cake-candles text-live" />
              <span>{lang === 'ar' ? 'متوسط الأعمار' : 'Average Age'}</span>
            </div>
            <div className="text-xl font-black text-live mt-1">
              {analytics.avgAge > 0 ? `${analytics.avgAge} ${lang === 'ar' ? 'سنة' : 'yrs'}` : '—'}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="text-[11px] text-muted flex items-center gap-1.5">
              <i className="fa-solid fa-earth-americas text-amber-400" />
              <span>{lang === 'ar' ? 'المحترفون الأجانب' : 'Foreign Players'}</span>
            </div>
            <div className="text-xl font-black text-ink mt-1">{analytics.foreignPlayersCount}</div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="text-[11px] text-muted flex items-center gap-1.5">
              <i className="fa-solid fa-sack-dollar text-live" />
              <span>{lang === 'ar' ? 'القيمة السوقية / البطولات' : 'Squad Value / Trophies'}</span>
            </div>
            <div className="text-xl font-black text-primary mt-1">
              {analytics.totalMarketValueEur > 0
                ? formatEurClub(analytics.totalMarketValueEur)
                : `${(club.trophies || []).reduce((acc, tr) => acc + (tr.count || 1), 0)} ${lang === 'ar' ? 'بطولة' : 'Titles'}`}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Squad By Position */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
            <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
              <i className="fa-solid fa-people-group text-primary" />
              <span>{t('club.squad')}</span>
            </h2>
            {groupedSquad.map(
              (group) =>
                group.players.length > 0 && (
                  <div key={group.pos} className="space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-primary">
                      {t(`club.positions.${group.pos}`)}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {group.players.map((item) => {
                        const p = item.playerId;
                        const pName = lang === 'ar' ? p.fullNameAr : p.fullNameEn;
                        const primaryNat = p.nationalities?.find((n: any) => n.isPrimary) || p.nationalities?.[0];
                        return (
                          <Link
                            key={p._id}
                            to={`/players/${p._id}`}
                            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-bg border border-border hover:border-primary transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <LogoImage src={p.photoUrl} alt={pName} size={40} rounded />
                              <div className="min-w-0">
                                <div className="text-sm font-bold text-ink truncate">{pName}</div>
                                <div className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                                  <CountryFlag code={primaryNat?.countryCode} name={primaryNat?.nameEn} size={16} />
                                  <span className="truncate">
                                    {lang === 'ar' ? primaryNat?.nameAr : primaryNat?.nameEn}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-card border border-border text-xs font-black tabular-nums text-live">
                              #{item.shirtNumber}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )
            )}
          </div>

          {/* Recent & Upcoming Matches */}
          {matches.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
                <i className="fa-solid fa-calendar-days text-live" />
                <span>{t('club.matches')}</span>
              </h2>
              <div className="space-y-2">
                {matches.map((m: any) => (
                  <MatchCard key={m._id} match={m} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Current Coach + Club Trophies Cabinet */}
        <div className="space-y-5">
          {club.currentCoachId && (
            <Link
              to={`/coaches/${club.currentCoachId._id}`}
              className="block rounded-2xl border border-border bg-card p-5 hover:border-primary transition-colors space-y-3"
            >
              <div className="text-xs font-extrabold uppercase tracking-wider text-muted flex items-center gap-2">
                <i className="fa-solid fa-user-tie text-primary" />
                <span>{t('club.currentCoach')}</span>
              </div>
              <div className="flex items-center gap-3">
                <LogoImage
                  src={
                    club.currentCoachId.photoUrl ||
                    `/api/media/player-photo?name=${encodeURIComponent(club.currentCoachId.fullNameEn || 'Coach')}&role=coach`
                  }
                  alt={club.currentCoachId.fullNameEn}
                  size={54}
                  rounded
                />
                <div>
                  <div className="text-base font-extrabold text-ink">
                    {lang === 'ar'
                      ? club.currentCoachId.fullNameAr
                      : club.currentCoachId.fullNameEn}
                  </div>
                  <div className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                    <CountryFlag
                      code={club.currentCoachId.countryCode}
                      name={club.currentCoachId.nationalityEn}
                      size={16}
                    />
                    <span>
                      {lang === 'ar'
                        ? club.currentCoachId.nationalityAr
                        : club.currentCoachId.nationalityEn}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-live mt-0.5">
                    {club.currentCoachId.preferredFormations?.join(' • ')}
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Top Most Valuable Players Widget */}
          {(analytics?.topValuable?.length || 0) > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
                <i className="fa-solid fa-sack-dollar text-live" />
                <span>{lang === 'ar' ? 'أغلى لاعبي النادي' : 'Most Valuable Players'}</span>
              </h2>
              <div className="space-y-2">
                {analytics!.topValuable.map((vp: any) => (
                  <Link
                    key={vp._id}
                    to={`/players/${vp._id}`}
                    className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-bg border border-border hover:border-live transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <LogoImage src={vp.photoUrl} alt={vp.fullNameEn} size={32} rounded />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-ink truncate">
                          {lang === 'ar' ? vp.fullNameAr : vp.fullNameEn}
                        </div>
                        <div className="text-[10px] text-muted">{vp.position}</div>
                      </div>
                    </div>
                    <span className="text-xs font-black text-live tabular-nums shrink-0">
                      {formatEurClub(vp.marketValueEur)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Club Trophies & Winning Seasons */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
              <i className="fa-solid fa-trophy text-amber-400" />
              <span>{t('club.trophies')}</span>
            </h2>
            {!club.trophies?.length ? (
              <p className="text-xs text-muted py-3">
                {lang === 'ar' ? 'سجل بطولات النادي يُحدث باستمرار' : 'Club honours list updating'}
              </p>
            ) : (
              <div className="space-y-3">
                {club.trophies.map((tr, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-bg border border-border space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-ink">
                        {lang === 'ar' ? tr.nameAr : tr.nameEn}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-xs font-black tabular-nums">
                        ×{tr.count}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {tr.seasons.map((season) => (
                        <span
                          key={season}
                          className="px-2 py-0.5 rounded bg-card border border-border text-[10px] font-bold text-muted tabular-nums"
                        >
                          {season}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
