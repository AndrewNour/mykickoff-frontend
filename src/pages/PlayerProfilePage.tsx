import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { api } from '../services/api';
import { usePrefsStore } from '../store/usePrefsStore';
import { PlayerProfile, PlayerSeasonStat } from '../types/player';
import { LogoImage } from '../components/common/LogoImage';
import { CountryFlag } from '../components/common/CountryFlag';
import { RatingBadge } from '../components/match/RatingBadge';
import { PlayerProfileSkeleton } from '../components/common/Skeletons';

function computeAge(birthDate: string): number {
  const dob = new Date(birthDate);
  if (Number.isNaN(dob.getTime())) return 24;
  return Math.floor((Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000));
}

function formatEur(val: number): string {
  if (!val) return '—';
  if (val >= 1_000_000) return `€${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `€${Math.round(val / 1_000)}K`;
  return `€${val}`;
}

type ProfileSection = 'stats' | 'matches' | 'trophies' | 'national' | 'transfers' | 'jerseys' | 'market' | 'injuries';

export const PlayerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { lang } = usePrefsStore();
  const [selectedSeason, setSelectedSeason] = useState<string>('');
  const [selectedComp, setSelectedComp] = useState<string>('ALL');
  const [section, setSection] = useState<ProfileSection>('stats');
  const [trophyTab, setTrophyTab] = useState<'team' | 'individual'>('team');

  const { data, isLoading } = useQuery({
    queryKey: ['player', id, selectedSeason, selectedComp],
    queryFn: async () =>
      (
        await api.get(`/players/${id}`, {
          params: {
            ...(selectedSeason ? { season: selectedSeason } : {}),
            ...(selectedComp ? { competition: selectedComp } : {}),
          },
        })
      ).data,
    enabled: Boolean(id),
  });

  if (isLoading || !data?.player) return <PlayerProfileSkeleton />;

  const player: PlayerProfile & { teamTrophies?: any[]; individualAwards?: any[] } = data.player;
  const availableSeasons: string[] = data.availableSeasons || [];
  const availableCompetitions: { id: string; nameAr: string; nameEn: string }[] =
    data.availableCompetitions || [];
  const stats: PlayerSeasonStat | null = data.selectedSeasonStats || player.seasonStats?.[0] || null;
  const activeSeason = data.selectedSeason || stats?.season || '';
  const activeComp = data.selectedCompetition || 'ALL';

  // Dynamic Club based on Selected Season!
  const displayedClub = data.selectedSeasonClub || player.currentTeamId;

  const name = lang === 'ar' ? player.fullNameAr : player.fullNameEn;
  const age = computeAge(player.birthDate);
  const isDefensiveOrGk = player.position === 'GK' || player.position === 'DF';
  const isGk = player.position === 'GK';

  const teamTrophies = player.teamTrophies || [];
  const individualAwards = player.individualAwards || [];
  const totalHonours = teamTrophies.length + individualAwards.length;

  const marketChartData = (player.marketValue?.history || [])
    .filter((pt) => pt.value > 0)
    .map((pt) => ({
      year: new Date(pt.date).getFullYear() || String(pt.date).slice(0, 4),
      valueM: Number((pt.value / 1_000_000).toFixed(1)),
    }));
  const peakMarketValue = marketChartData.reduce((mx, pt) => Math.max(mx, pt.valueM), 0);

  return (
    <div className="space-y-6">
      {/* Hero Header Card */}
      <div className="rounded-3xl border border-border bg-card p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <div className="p-1.5 rounded-full bg-gradient-to-tr from-primary to-live shrink-0">
            <LogoImage src={player.photoUrl} alt={name} size={112} rounded className="border-4 border-card" />
          </div>

          <div className="flex-1 text-center md:text-start space-y-3 w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center justify-center md:justify-start gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black text-ink">{name}</h1>
                  {player.shirtNumber > 0 && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-primary/15 text-primary font-black text-sm tabular-nums">
                      #{player.shirtNumber}
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-lg bg-bg border border-border text-xs font-extrabold text-muted">
                    {player.position}
                  </span>
                </div>

                {/* Club changes dynamically based on the selected season! */}
                {displayedClub && (
                  <div className="inline-flex items-center gap-2 mt-2">
                    {displayedClub._id ? (
                      <Link
                        to={`/clubs/${displayedClub._id}`}
                        className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
                      >
                        <LogoImage src={displayedClub.logoUrl} alt={displayedClub.nameEn} size={24} />
                        <span>{lang === 'ar' ? displayedClub.nameAr : displayedClub.nameEn}</span>
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-primary">
                        <LogoImage src={displayedClub.logoUrl} alt={displayedClub.nameEn} size={24} />
                        <span>{lang === 'ar' ? displayedClub.nameAr : displayedClub.nameEn}</span>
                      </span>
                    )}
                    {activeSeason && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-bg border border-border text-muted tabular-nums">
                        {activeSeason}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <Link
                to={`/compare?p1=${player._id}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-extrabold transition-colors"
              >
                <i className="fa-solid fa-scale-balanced" />
                <span>{t('player.compareWith')}</span>
              </Link>
            </div>

            {/* Multiple Nationalities with REAL Country Flags & Primary Highlighted */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
              {(player.nationalities || []).map((nat, i) => (
                <span
                  key={`${nat.countryCode}-${i}`}
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${
                    nat.isPrimary ? 'bg-live/15 border-live text-live' : 'bg-bg border-border text-muted'
                  }`}
                >
                  <CountryFlag code={nat.countryCode} name={nat.nameEn} size={18} />
                  <span>{lang === 'ar' ? nat.nameAr : nat.nameEn}</span>
                  {nat.isPrimary && (
                    <span className="text-[10px] px-1.5 rounded bg-live text-[#0b0e14] font-extrabold">
                      {lang === 'ar' ? 'الأساسية' : 'Primary'}
                    </span>
                  )}
                </span>
              ))}
            </div>

            {/* Core Bio Strip (+ Contract Until!) */}
            <div className={`grid grid-cols-2 ${player.contractUntil ? 'sm:grid-cols-5' : 'sm:grid-cols-4'} gap-3 pt-2 tabular-nums`}>
              <div className="rounded-2xl bg-bg border border-border p-3">
                <div className="text-[11px] text-muted">{t('player.age')}</div>
                <div className="text-base font-extrabold text-ink mt-0.5">
                  {age} {t('player.years')}
                </div>
              </div>
              <div className="rounded-2xl bg-bg border border-border p-3">
                <div className="text-[11px] text-muted">{t('player.marketValue')}</div>
                <div className="text-base font-extrabold text-live mt-0.5">
                  {formatEur(player.marketValue?.amountEur || 0)}
                </div>
              </div>
              <div className="rounded-2xl bg-bg border border-border p-3">
                <div className="text-[11px] text-muted">{t('player.height')}</div>
                <div className="text-base font-extrabold text-ink mt-0.5">
                  {player.heightCm ? `${player.heightCm} ${lang === 'ar' ? 'سم' : 'cm'}` : '—'}
                </div>
              </div>
              <div className="rounded-2xl bg-bg border border-border p-3">
                <div className="text-[11px] text-muted">{t('player.foot')}</div>
                <div className="text-base font-extrabold text-ink mt-0.5">
                  {lang === 'ar'
                    ? player.preferredFoot?.toLowerCase() === 'left'
                      ? 'يسرى'
                      : player.preferredFoot?.toLowerCase() === 'both'
                      ? 'كلتاهما'
                      : 'يمنى'
                    : player.preferredFoot || 'Right'}
                </div>
              </div>
              {player.contractUntil && (
                <div className="rounded-2xl bg-bg border border-primary/30 p-3">
                  <div className="text-[11px] text-muted">{lang === 'ar' ? 'نهاية العقد' : 'Contract Until'}</div>
                  <div className="text-base font-extrabold text-primary mt-0.5">
                    {new Date(player.contractUntil).getFullYear() || String(player.contractUntil).slice(0, 10)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section Navigation Buttons (Clean, Compact & Complete with National Career, Jersey Numbers & Recent Matches!) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            ['stats', lang === 'ar' ? 'إحصائيات الموسم' : 'Season Stats', 'fa-solid fa-chart-column', null],
            ['matches', lang === 'ar' ? 'آخر المباريات' : 'Recent Matches', 'fa-solid fa-futbol', player.recentMatches?.length || 0],
            ['trophies', lang === 'ar' ? 'بطولات اللاعب' : 'Trophies & Awards', 'fa-solid fa-trophy', totalHonours],
            ['national', lang === 'ar' ? 'المسيرة الدولية' : 'National Career', 'fa-solid fa-earth-africa', player.nationalCareer?.length || 0],
            ['transfers', lang === 'ar' ? 'سجل الانتقالات' : 'Transfers', 'fa-solid fa-right-left', player.transfers?.length || 0],
            ['jerseys', lang === 'ar' ? 'تاريخ الأرقام' : 'Jersey Numbers', 'fa-solid fa-shirt', player.jerseyNumbers?.length || 0],
            ['market', lang === 'ar' ? 'القيمة السوقية' : 'Market Value', 'fa-solid fa-chart-line', null],
            ['injuries', lang === 'ar' ? 'سجل الإصابات' : 'Injuries', 'fa-solid fa-kit-medical', player.injuries?.length || 0],
          ] as [ProfileSection, string, string, number | null][]
        ).map(([key, label, icon, count]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSection(key)}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border transition-all ${
              section === key
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card border-border text-muted hover:text-ink hover:bg-cardHover'
            }`}
          >
            <i className={`${icon} text-xs`} />
            <span>{label}</span>
            {count !== null && count > 0 && (
              <span
                className={`px-1.5 py-0.2 rounded-md text-[10px] font-black tabular-nums ${
                  section === key ? 'bg-white/20 text-white' : 'bg-bg text-ink'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* SECTION 1: SEASON STATS (Separated Goals & Assists + Compact Clean Sheets Tile + Fixed Top5/MOTM) */}
      {section === 'stats' && (
        <div className="space-y-5">
          {/* Season Selector + Competition Pills */}
          <div className="rounded-2xl border border-border bg-card p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
                  <i className="fa-regular fa-calendar text-primary" />
                  <span>
                    {t('player.season')} ({availableSeasons.length} {lang === 'ar' ? 'موسم' : 'Seasons'})
                  </span>
                </h2>
                {stats && (
                  <p className="text-xs text-muted mt-0.5">
                    {lang === 'ar' ? stats.leagueNameAr : stats.leagueNameEn}
                  </p>
                )}
              </div>

              <select
                value={activeSeason}
                onChange={(e) => {
                  setSelectedSeason(e.target.value);
                  setSelectedComp('ALL');
                }}
                className="px-4 py-2 rounded-xl bg-bg border border-primary/50 text-sm font-black tabular-nums text-ink focus:outline-none focus:border-primary"
              >
                {availableSeasons.map((s) => (
                  <option key={s} value={s}>
                    {lang === 'ar' ? `موسم ${s}` : `Season ${s}`}
                  </option>
                ))}
              </select>
            </div>

            {availableCompetitions.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/70">
                <button
                  type="button"
                  onClick={() => setSelectedComp('ALL')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
                    activeComp === 'ALL'
                      ? 'bg-live text-[#0b0e14] border-live'
                      : 'bg-bg border-border text-muted hover:text-ink'
                  }`}
                >
                  {lang === 'ar' ? 'جميع البطولات' : 'All Competitions'}
                </button>
                {availableCompetitions.map((comp) => (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setSelectedComp(comp.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      activeComp === comp.id
                        ? 'bg-primary text-white border-primary'
                        : 'bg-bg border-border text-ink hover:bg-cardHover'
                    }`}
                  >
                    {lang === 'ar' ? comp.nameAr : comp.nameEn}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Uniform Stat Tiles Grid (Goals & Assists SEPARATED + Clean Sheets compact tile!) */}
          {stats && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 tabular-nums">
                {/* 1. Average Rating */}
                <div className="rounded-2xl border border-border bg-card p-4 flex flex-col justify-between">
                  <span className="text-xs text-muted flex items-center gap-1.5">
                    <i className="fa-solid fa-star text-amber-400" />
                    {t('player.rating')}
                  </span>
                  <div className="mt-2">
                    <RatingBadge rating={stats.ratingAvg} size="lg" />
                  </div>
                </div>

                {/* 2. Appearances & Minutes */}
                <div className="rounded-2xl border border-border bg-card p-4">
                  <span className="text-xs text-muted flex items-center gap-1.5">
                    <i className="fa-regular fa-clock text-primary" />
                    {t('player.appearances')} / {t('player.minutes')}
                  </span>
                  <div className="text-2xl font-black text-ink mt-1">{stats.appearances}</div>
                  <div className="text-xs text-muted">
                    {stats.minutes}' {t('player.minutes')}
                  </div>
                </div>

                {/* 3. Goals (SEPARATE TILE!) */}
                <div className="rounded-2xl border border-live/40 bg-live/5 p-4">
                  <span className="text-xs text-muted flex items-center gap-1.5">
                    <i className="fa-solid fa-futbol text-live" />
                    {t('player.goals')}
                  </span>
                  <div className="text-2xl font-black text-live mt-1">{stats.goals ?? 0}</div>
                  <div className="text-[11px] text-ink mt-1 flex items-center flex-wrap gap-x-2 gap-y-0.5">
                    <span>
                      {lang === 'ar' ? 'ركلات جزاء:' : 'Pens:'}{' '}
                      <strong className="text-live">{stats.penaltiesScored ?? 0}</strong>
                    </span>
                    <span className="text-muted">•</span>
                    <span>
                      {lang === 'ar' ? 'مهدرة:' : 'Missed:'}{' '}
                      <strong className="text-red-400">{stats.penaltiesMissed ?? 0}</strong>
                    </span>
                    {(stats.penaltiesScored ?? 0) + (stats.penaltiesMissed ?? 0) > 0 && (
                      <span className="px-1.5 py-0.2 rounded bg-live/15 text-live text-[10px] font-black">
                        {Math.round(
                          ((stats.penaltiesScored ?? 0) /
                            ((stats.penaltiesScored ?? 0) + (stats.penaltiesMissed ?? 0))) *
                            100
                        )}
                        %
                      </span>
                    )}
                  </div>
                </div>

                {/* 4. Assists (SEPARATE TILE!) */}
                <div className="rounded-2xl border border-primary/40 bg-primary/5 p-4">
                  <span className="text-xs text-muted flex items-center gap-1.5">
                    <i className="fa-solid fa-wand-magic-sparkles text-primary" />
                    {t('player.assists')}
                  </span>
                  <div className="text-2xl font-black text-primary mt-1">{stats.assists}</div>
                  <div className="text-[11px] text-muted mt-1">
                    {lang === 'ar' ? 'تمريرة حاسمة' : 'Goal Assists'}
                  </div>
                </div>

                {/* 5. Disallowed Goals & Cards */}
                <div className="rounded-2xl border border-border bg-card p-4">
                  <span className="text-xs text-muted flex items-center gap-1.5">
                    <i className="fa-solid fa-ban text-amber-400" />
                    {t('player.disallowedGoals')}
                  </span>
                  <div className="text-2xl font-black text-amber-400 mt-1">{stats.disallowedGoals}</div>
                  <div className="flex items-center gap-3 text-xs font-bold mt-1">
                    <span className="text-amber-400 inline-flex items-center gap-1">
                      <span className="w-2.5 h-3.5 rounded-[2px] bg-amber-400 inline-block" /> {stats.yellowCards}
                    </span>
                    <span className="text-red-500 inline-flex items-center gap-1">
                      <span className="w-2.5 h-3.5 rounded-[2px] bg-red-500 inline-block" /> {stats.redCards}
                    </span>
                  </div>
                </div>

                {/* 6. MOTM Count */}
                <div className="rounded-2xl border border-border bg-card p-4">
                  <span className="text-xs text-muted flex items-center gap-1.5">
                    <i className="fa-solid fa-award text-live" />
                    {t('player.motmCount')}
                  </span>
                  <div className="text-2xl font-black text-primary mt-1">{stats.motmCount}</div>
                  <div className="text-[11px] text-muted mt-0.5">
                    {lang === 'ar' ? 'جائزة رجل المباراة' : 'MOTM Awards'}
                  </div>
                </div>

                {/* 7. Clean Sheets (Compact Tile in same grid for DF/GK — NOT a giant banner!) */}
                {isDefensiveOrGk && (
                  <div className="rounded-2xl border border-live/40 bg-card p-4">
                    <span className="text-xs text-muted flex items-center gap-1.5">
                      <i className="fa-solid fa-shield-halved text-live" />
                      {t('player.cleanSheets')}
                    </span>
                    <div className="text-2xl font-black text-live mt-1">{stats.cleanSheets}</div>
                    <div className="text-[11px] text-muted mt-0.5">
                      {lang === 'ar' ? 'مباراة بشباك نظيفة' : 'Clean Sheet Matches'}
                    </div>
                  </div>
                )}

                {/* 8. Penalties Saved (GK only — compact tile) */}
                {isGk && (
                  <div className="rounded-2xl border border-primary/40 bg-card p-4">
                    <span className="text-xs text-muted flex items-center gap-1.5">
                      <i className="fa-solid fa-hands text-primary" />
                      {t('player.penaltiesSaved')}
                    </span>
                    <div className="text-2xl font-black text-primary mt-1">{stats.penaltiesSaved}</div>
                    <div className="text-[11px] text-muted mt-0.5">
                      {lang === 'ar' ? 'ركلات جزاء متصدى لها' : 'Penalties Stopped'}
                    </div>
                  </div>
                )}
              </div>

              {/* Top 5 Rated Matches + MOTM Matches (Cleanly structured, never broken!) */}
              {((stats.top5Matches?.length || 0) > 0 || (stats.motmMatches?.length || 0) > 0) && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {(stats.top5Matches?.length || 0) > 0 && (
                    <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                      <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
                        <i className="fa-solid fa-star text-live" />
                        <span>
                          {t('player.top5Matches')} ({activeSeason})
                        </span>
                      </h3>
                      <div className="space-y-2.5">
                        {stats.top5Matches.map((m, idx) => (
                          <Link
                            key={idx}
                            to={m.matchId ? `/matches/${m.matchId}` : '#'}
                            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-bg border border-border hover:border-primary transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-xs font-black text-muted w-5 tabular-nums">{idx + 1}.</span>
                              <LogoImage src={m.opponentLogoUrl} alt={m.opponentNameEn} size={26} />
                              <div className="min-w-0">
                                <div className="text-sm font-bold text-ink truncate">
                                  vs {lang === 'ar' ? m.opponentNameAr : m.opponentNameEn}
                                </div>
                                <div className="text-[11px] text-muted tabular-nums">
                                  {m.scoreline} • {m.goals}G {m.assists}A
                                </div>
                              </div>
                            </div>
                            <RatingBadge rating={m.rating} size="md" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {(stats.motmMatches?.length || 0) > 0 && (
                    <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                      <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
                        <i className="fa-solid fa-award text-amber-400" />
                        <span>
                          {t('player.motmMatches')} ({stats.motmMatches.length})
                        </span>
                      </h3>
                      <div className="space-y-2.5">
                        {stats.motmMatches.map((m, idx) => (
                          <Link
                            key={idx}
                            to={m.matchId ? `/matches/${m.matchId}` : '#'}
                            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-bg border border-border hover:border-live transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <LogoImage src={m.opponentLogoUrl} alt={m.opponentNameEn} size={26} />
                              <div className="min-w-0">
                                <div className="text-sm font-bold text-ink truncate">
                                  vs {lang === 'ar' ? m.opponentNameAr : m.opponentNameEn}
                                </div>
                                <div className="text-[11px] text-muted tabular-nums">
                                  {m.date ? new Date(m.date).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB') : activeSeason} •{' '}
                                  {m.goals}G {m.assists}A
                                </div>
                              </div>
                            </div>
                            <RatingBadge rating={m.rating} size="md" isMotm />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* SECTION 2: TROPHIES & INDIVIDUAL AWARDS (Split cleanly into Team Trophies + Individual Awards!) */}
      {section === 'trophies' && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <h2 className="text-base font-black text-ink flex items-center gap-2">
              <i className="fa-solid fa-trophy text-amber-400" />
              <span>{lang === 'ar' ? 'خزانة بطولات وجوائز اللاعب' : 'Player Honours & Individual Awards'}</span>
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTrophyTab('team')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all inline-flex items-center gap-1.5 ${
                  trophyTab === 'team'
                    ? 'bg-primary text-white border-primary'
                    : 'bg-bg border-border text-muted hover:text-ink'
                }`}
              >
                <i className="fa-solid fa-trophy" />
                <span>
                  {lang === 'ar' ? 'البطولات الجماعية' : 'Team Trophies'} ({teamTrophies.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setTrophyTab('individual')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all inline-flex items-center gap-1.5 ${
                  trophyTab === 'individual'
                    ? 'bg-live text-[#0b0e14] border-live'
                    : 'bg-bg border-border text-muted hover:text-ink'
                }`}
              >
                <i className="fa-solid fa-medal" />
                <span>
                  {lang === 'ar' ? 'الجوائز الفردية' : 'Individual Awards'} ({individualAwards.length})
                </span>
              </button>
            </div>
          </div>

          {trophyTab === 'team' ? (
            !teamTrophies.length ? (
              <p className="text-xs text-muted py-8 text-center">
                {lang === 'ar' ? 'لا توجد بطولات جماعية مسجلة بعد' : 'No team trophies recorded yet'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {teamTrophies.map((tr: any, i: number) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-2xl bg-bg border border-border flex items-center gap-3 hover:border-amber-400/50 transition-colors"
                  >
                    <LogoImage
                      src={tr.tournamentLogoUrl || tr.clubLogoUrl}
                      alt={tr.tournamentNameEn}
                      size={38}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-extrabold text-ink truncate">
                        {lang === 'ar' ? tr.tournamentNameAr : tr.tournamentNameEn}
                      </div>
                      <div className="text-[11px] text-muted flex items-center gap-1.5 mt-1">
                        {tr.clubLogoUrl && <LogoImage src={tr.clubLogoUrl} alt={tr.clubNameEn} size={16} />}
                        <span className="truncate">{lang === 'ar' ? tr.clubNameAr : tr.clubNameEn}</span>
                        <span>•</span>
                        <span className="text-live font-bold tabular-nums shrink-0">{tr.season}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : !individualAwards.length ? (
            <p className="text-xs text-muted py-8 text-center">
              {lang === 'ar'
                ? 'لا توجد جوائز فردية (الكرة الذهبية، لاعب الشهر، الهداف...) مسجلة بعد'
                : 'No individual awards recorded yet'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {individualAwards.map((aw: any, i: number) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-bg border border-live/30 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-medal text-lg" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-extrabold text-ink truncate">
                      {lang === 'ar' ? aw.tournamentNameAr : aw.tournamentNameEn}
                    </div>
                    <div className="text-[11px] text-muted flex items-center gap-1.5 mt-0.5">
                      {aw.clubNameEn && <span className="truncate">{lang === 'ar' ? aw.clubNameAr : aw.clubNameEn}</span>}
                      {aw.clubNameEn && aw.season && <span>•</span>}
                      <span className="text-live font-bold tabular-nums">{aw.season}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 3: TRANSFERS HISTORY WITH CLUB LOGOS & EXACT FEES! */}
      {section === 'transfers' && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-base font-black text-ink flex items-center gap-2">
            <i className="fa-solid fa-right-left text-primary" />
            <span>
              {t('player.transfers')} ({player.transfers?.length || 0})
            </span>
          </h2>
          {!player.transfers?.length ? (
            <p className="text-xs text-muted py-6 text-center">
              {lang === 'ar' ? 'منتج أكاديمية النادي' : 'Academy Graduate'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {player.transfers.map((tr: any, i: number) => {
                const feeLabel = lang === 'ar' ? tr.feeAr || tr.fee : tr.feeEn || tr.fee;
                return (
                  <div
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-bg border border-border text-xs sm:text-sm"
                  >
                    <span className="text-xs font-bold text-muted tabular-nums min-w-[54px]">
                      {tr.season || new Date(tr.date).getFullYear() || String(tr.date).slice(0, 4)}
                    </span>

                    <div className="flex items-center justify-center gap-2.5 flex-1 min-w-[220px]">
                      <div className="inline-flex items-center gap-2 min-w-0">
                        <LogoImage src={tr.fromTeamLogoUrl} alt={tr.fromTeamEn} size={24} />
                        <span className="font-bold text-ink truncate max-w-[130px]">
                          {lang === 'ar' ? tr.fromTeamAr : tr.fromTeamEn}
                        </span>
                      </div>
                      <i className={`fa-solid ${lang === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right'} text-primary text-xs shrink-0`} />
                      <div className="inline-flex items-center gap-2 min-w-0">
                        <LogoImage src={tr.toTeamLogoUrl} alt={tr.toTeamEn} size={24} />
                        <span className="font-bold text-ink truncate max-w-[130px]">
                          {lang === 'ar' ? tr.toTeamAr : tr.toTeamEn}
                        </span>
                      </div>
                    </div>

                    <div className="text-end shrink-0">
                      <span className="px-3 py-1 rounded-xl bg-primary/15 text-primary font-extrabold text-xs">
                        {feeLabel}
                      </span>
                      {tr.marketValueAtTransfer > 0 && (
                        <div className="text-[10px] text-muted mt-0.5 tabular-nums">
                          {lang === 'ar' ? 'القيمة وقتها:' : 'MV:'} {formatEur(tr.marketValueAtTransfer)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: MARKET VALUE EVOLUTION */}
      {section === 'market' && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-black text-ink flex items-center gap-2">
              <i className="fa-solid fa-chart-line text-live" />
              <span>{t('player.marketHistory')} (€M)</span>
            </h2>
            <div className="flex items-center gap-3 text-xs tabular-nums">
              <span className="px-3 py-1 rounded-xl bg-live/15 text-live font-black">
                {lang === 'ar' ? 'الحالية:' : 'Current:'} {formatEur(player.marketValue?.amountEur || 0)}
              </span>
              {peakMarketValue > 0 && (
                <span className="px-3 py-1 rounded-xl bg-primary/15 text-primary font-black">
                  {lang === 'ar' ? 'أعلى قيمة:' : 'Peak:'} €{peakMarketValue.toFixed(1)}M
                </span>
              )}
            </div>
          </div>

          {!marketChartData.length ? (
            <p className="text-xs text-muted py-10 text-center">
              {lang === 'ar' ? 'لا يوجد سجل تاريخي للقيمة السوقية بعد' : 'No historical market value points recorded'}
            </p>
          ) : (
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={marketChartData}>
                  <defs>
                    <linearGradient id="mvGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#84cc16" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#84cc16" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tickFormatter={(v) => `€${v}M`} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b0e14',
                      border: '1px solid #263042',
                      borderRadius: 12,
                      color: '#f1f5f9',
                    }}
                    formatter={(v: any) => [`€${v}M`, 'Market Value']}
                  />
                  <Area type="monotone" dataKey="valueM" stroke="#84cc16" strokeWidth={2.5} fill="url(#mvGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* SECTION 5: INJURIES HISTORY */}
      {section === 'injuries' && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-base font-black text-ink flex items-center gap-2">
            <i className="fa-solid fa-kit-medical text-red-400" />
            <span>
              {t('player.injuries')} ({player.injuries?.length || 0})
            </span>
          </h2>
          {!player.injuries?.length ? (
            <p className="text-xs text-muted py-8 text-center">
              {lang === 'ar' ? 'سجل إصابات نظيف بدون غيابات طويلة' : 'Clean fitness history'}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {player.injuries.map((inj, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-bg border border-border text-xs"
                >
                  <div>
                    <div className="font-bold text-ink">{lang === 'ar' ? inj.typeAr : inj.typeEn}</div>
                    <div className="text-[11px] text-muted tabular-nums mt-0.5">
                      {new Date(inj.startDate).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')} →{' '}
                      {new Date(inj.endDate).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-red-500/15 text-red-400 font-bold tabular-nums shrink-0">
                    {inj.missedGames} {t('player.missedGames')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 6: RECENT MATCHES GAME LOG (Match-by-Match!) */}
      {section === 'matches' && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-base font-black text-ink flex items-center gap-2">
            <i className="fa-solid fa-futbol text-live" />
            <span>
              {lang === 'ar' ? 'سجل آخر مباريات اللاعب' : 'Recent Match-by-Match Log'} ({player.recentMatches?.length || 0})
            </span>
          </h2>
          {!player.recentMatches?.length ? (
            <p className="text-xs text-muted py-8 text-center">
              {lang === 'ar' ? 'لا توجد مباريات حديثة مسجلة حالياً' : 'No recent match log available yet'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {player.recentMatches.map((rm, idx) => {
                const Inner = (
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-bg border border-border hover:border-primary transition-colors text-xs sm:text-sm">
                    <div className="min-w-[85px] text-[11px] text-muted tabular-nums">
                      <div>{rm.date ? new Date(rm.date).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB') : ''}</div>
                      <div className="text-[10px] text-primary font-bold truncate max-w-[110px]">
                        {lang === 'ar' ? rm.competitionAr : rm.competitionEn}
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-2.5 flex-1 min-w-[210px]">
                      <div className="inline-flex items-center gap-1.5 min-w-0">
                        {rm.homeLogoUrl && <LogoImage src={rm.homeLogoUrl} alt={rm.homeNameEn} size={22} />}
                        <span className="font-bold text-ink truncate max-w-[100px]">
                          {lang === 'ar' ? rm.homeNameAr : rm.homeNameEn}
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-lg bg-card border border-border font-black tabular-nums text-live">
                        {rm.scoreline}
                      </span>
                      <div className="inline-flex items-center gap-1.5 min-w-0">
                        {rm.awayLogoUrl && <LogoImage src={rm.awayLogoUrl} alt={rm.awayNameEn} size={22} />}
                        <span className="font-bold text-ink truncate max-w-[100px]">
                          {lang === 'ar' ? rm.awayNameAr : rm.awayNameEn}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                      {rm.minutes > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-card border border-border text-[11px] font-bold text-muted">
                          {rm.minutes}'
                        </span>
                      )}
                      {rm.goals > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs font-black text-live">
                          <i className="fa-solid fa-futbol text-[10px]" />
                          {rm.goals}
                        </span>
                      )}
                      {rm.assists > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs font-black text-primary">
                          <i className="fa-solid fa-shoe-prints text-[10px]" />
                          {rm.assists}
                        </span>
                      )}
                      {rm.yellowCard && <span className="w-2.5 h-3.5 rounded-[2px] bg-amber-400 inline-block" />}
                      {rm.redCard && <span className="w-2.5 h-3.5 rounded-[2px] bg-red-500 inline-block" />}
                      {rm.rating && <RatingBadge rating={rm.rating} size="sm" />}
                    </div>
                  </div>
                );
                return rm.matchId ? (
                  <Link key={idx} to={`/matches/${rm.matchId}`} className="block">
                    {Inner}
                  </Link>
                ) : (
                  <div key={idx}>{Inner}</div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 7: NATIONAL TEAM CAREER */}
      {section === 'national' && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-base font-black text-ink flex items-center gap-2">
            <i className="fa-solid fa-earth-africa text-live" />
            <span>{lang === 'ar' ? 'المسيرة الدولية مع المنتخب' : 'International / National Team Career'}</span>
          </h2>
          {!player.nationalCareer?.length ? (
            <p className="text-xs text-muted py-8 text-center">
              {lang === 'ar' ? 'لم تُسجل مشاركات دولية رسمية مع المنتخب الأول بعد' : 'No official national team caps recorded yet'}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 tabular-nums">
              {player.nationalCareer.map((nc, i) => (
                <div key={i} className="p-4 rounded-2xl bg-bg border border-border flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <CountryFlag code={nc.countryCode || player.nationalities?.[0]?.countryCode} name={nc.teamNameEn} size={26} />
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-ink truncate">
                        {lang === 'ar' ? nc.teamNameAr : nc.teamNameEn}
                      </div>
                      {nc.debut && (
                        <div className="text-[11px] text-muted mt-0.5">
                          {lang === 'ar' ? 'الفترة / الظهور:' : 'Period / Debut:'} {nc.debut}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-center">
                    <div className="px-3 py-1.5 rounded-xl bg-card border border-border">
                      <div className="text-base font-black text-primary">{nc.caps}</div>
                      <div className="text-[10px] text-muted">{lang === 'ar' ? 'مباراة' : 'Caps'}</div>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-live/10 border border-live/30">
                      <div className="text-base font-black text-live">{nc.goals}</div>
                      <div className="text-[10px] text-muted">{lang === 'ar' ? 'أهداف' : 'Goals'}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 8: JERSEY NUMBERS HISTORY */}
      {section === 'jerseys' && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-base font-black text-ink flex items-center gap-2">
            <i className="fa-solid fa-shirt text-primary" />
            <span>{lang === 'ar' ? 'تاريخ أرقام القمصان عبر المسيرة' : 'Career Jersey Numbers History'}</span>
          </h2>
          {!player.jerseyNumbers?.length ? (
            <p className="text-xs text-muted py-8 text-center">
              {lang === 'ar' ? 'لا يوجد سجل لأرقام القمصان السابقة' : 'No historical shirt numbers available'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 tabular-nums">
              {player.jerseyNumbers.map((jn, i) => (
                <div key={i} className="p-3.5 rounded-2xl bg-bg border border-border flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {jn.clubLogoUrl && <LogoImage src={jn.clubLogoUrl} alt={jn.clubNameEn} size={26} />}
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold text-ink truncate">
                        {lang === 'ar' ? jn.clubNameAr : jn.clubNameEn}
                      </div>
                      <div className="text-[11px] text-muted">{jn.season}</div>
                    </div>
                  </div>
                  <span className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/40 text-primary font-black text-base flex items-center justify-center shrink-0">
                    #{jn.jerseyNumber}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
