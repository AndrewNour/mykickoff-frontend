import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';
import { getSocket } from '../services/socket';
import { usePrefsStore } from '../store/usePrefsStore';
import { MatchItem } from '../types/match';
import { LogoImage } from '../components/common/LogoImage';
import { MatchDetailsSkeleton } from '../components/common/Skeletons';
import { PitchLineup } from '../components/match/PitchLineup';
import { MomentumChart } from '../components/match/MomentumChart';
import { ShotMapAndHeatmap } from '../components/match/ShotMapAndHeatmap';
import { MotmCard } from '../components/match/MotmCard';
import { HighlightCard } from '../components/match/HighlightCard';
import { LiveMatchClock } from '../components/match/LiveMatchClock';
import { MatchPredictorCard } from '../features/predictions/MatchPredictorCard';

type MatchTab = 'events' | 'details' | 'lineups' | 'stats' | 'standings' | 'h2h' | 'predictions' | 'highlights';

export const MatchDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { lang, spoilerFree, revealedMatches, revealMatch } = usePrefsStore();
  const [activeTab, setActiveTab] = useState<MatchTab>('events');

  const { data, isLoading } = useQuery({
    queryKey: ['match', id],
    queryFn: async () => (await api.get(`/matches/${id}`)).data,
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const st = (query.state.data as any)?.match?.status;
      return st === 'LIVE' || st === 'HT' ? 5000 : 30000;
    },
  });

  const { data: h2hData, isLoading: loadingH2H } = useQuery({
    queryKey: ['match-h2h', id],
    queryFn: async () => (await api.get(`/matches/${id}/h2h`)).data,
    enabled: Boolean(id) && activeTab === 'h2h',
  });

  const { data: highlightsApiData, isLoading: loadingHighlights } = useQuery({
    queryKey: ['match-highlights', id],
    queryFn: async () => (await api.get(`/matches/${id}/highlights`)).data,
    enabled: Boolean(id) && activeTab === 'highlights',
  });

  useEffect(() => {
    if (!id) return;
    const socket = getSocket();
    socket.emit('match:subscribe', id);
    return () => {
      socket.emit('match:unsubscribe', id);
    };
  }, [id]);

  if (isLoading || !data?.match) return <MatchDetailsSkeleton />;

  const match: MatchItem = data.match;
  const hidden = spoilerFree && match.status !== 'SCHEDULED' && !revealedMatches.includes(match._id);

  const homeName = lang === 'ar' ? match.homeTeam.nameAr : match.homeTeam.nameEn;
  const awayName = lang === 'ar' ? match.awayTeam.nameAr : match.awayTeam.nameEn;
  const leagueName = lang === 'ar' ? match.leagueNameAr : match.leagueNameEn;
  const leagueIdStr = typeof match.leagueId === 'string' ? match.leagueId : match.leagueId?._id;

  const kickoffDate = new Date(match.kickoffAt);
  const formattedTime = kickoffDate.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const formattedDate = kickoffDate.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const googleCalUrl = (() => {
    const start = kickoffDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const end = new Date(kickoffDate.getTime() + 115 * 60000)
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');
    const text = encodeURIComponent(`${match.homeTeam.nameEn} vs ${match.awayTeam.nameEn} (${match.leagueNameEn})`);
    const loc = encodeURIComponent(match.stadiumId?.nameEn || '');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${start}/${end}&location=${loc}`;
  })();

  const sortedEvents = [...(match.events || [])].sort(
    (a, b) => b.minute * 100 + (b.extraMinute || 0) - (a.minute * 100 + (a.extraMinute || 0))
  );
  const secondHalfEvents = sortedEvents.filter((e) => e.minute > 45);
  const firstHalfEvents = sortedEvents.filter((e) => e.minute <= 45);

  const miniTableRows = (match.liveStandings || []).filter((r) => r.isHome || r.isAway);
  const poss = match.teamStats?.find((s) => s.key === 'possession');
  const shots = match.teamStats?.find((s) => s.key === 'shots');
  const fouls = match.teamStats?.find((s) => s.key === 'foulsCommitted' || s.key === 'fouls');

  const renderTimelineRow = (ev: any, idx: number) => {
    const isHome = ev.teamSide === 'home';
    const isGoal = ev.type === 'GOAL' || ev.type === 'PENALTY_GOAL';
    const isOwnGoal = ev.type === 'OWN_GOAL';
    const isDisallowed = ev.type === 'DISALLOWED_GOAL';
    const isWoodwork = ev.type === 'HIT_WOODWORK';
    const isRed = ev.type === 'RED_CARD';
    const isYellow = ev.type === 'YELLOW_CARD';
    const isSub = ev.type === 'SUB';
    const isVarDecision = ev.type === 'VAR_DECISION' || ev.type === 'VAR';

    const playerDisplay = lang === 'ar' ? ev.playerNameAr : ev.playerNameEn;
    const outDisplay = lang === 'ar' ? (ev.playerOutNameAr || ev.assistPlayerNameAr) : (ev.playerOutNameEn || ev.assistPlayerNameEn);
    const assistDisplay = lang === 'ar' ? ev.assistPlayerNameAr : ev.assistPlayerNameEn;
    const subDetail = lang === 'ar' ? ev.detailAr : ev.detailEn;

    // Color-coded circular minute badge matching Yalla-Shoot reference!
    const minuteBadgeClass = isGoal
      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
      : isDisallowed || isOwnGoal || isRed
      ? 'bg-red-500/20 text-red-400 border-red-500/50'
      : 'bg-bg text-ink border-border';

    const inlineVarTag = ev.varReviewed ? (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-[9px] font-black tracking-wider text-amber-400 leading-none">
        VAR
      </span>
    ) : null;

    const renderEventIcon = () => {
      if (isGoal) {
        return <i className="fa-solid fa-futbol text-emerald-400 text-base shrink-0" />;
      }
      if (isOwnGoal) {
        return <i className="fa-solid fa-futbol text-red-500 text-base shrink-0" />;
      }
      if (isDisallowed) {
        return (
          <span className="relative inline-flex items-center justify-center w-5 h-5 shrink-0">
            <i className="fa-solid fa-futbol text-red-400/80 text-sm" />
            <i className="fa-solid fa-slash text-red-500 text-sm absolute" />
          </span>
        );
      }
      if (isWoodwork) {
        return (
          <span className="w-5 h-4 rounded-t border-2 border-b-0 border-muted inline-flex items-start justify-center shrink-0 relative">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 -mt-1" />
          </span>
        );
      }
      if (isRed) {
        return <span className="w-3 h-4 rounded-[3px] bg-red-500 shadow-sm shadow-red-500/40 inline-block shrink-0" />;
      }
      if (isYellow) {
        return <span className="w-3 h-4 rounded-[3px] bg-amber-400 shadow-sm shadow-amber-400/40 inline-block shrink-0" />;
      }
      if (isVarDecision) {
        return <i className="fa-solid fa-tv text-amber-400 text-xs shrink-0" />;
      }
      return <i className="fa-solid fa-circle-dot text-primary text-xs shrink-0" />;
    };

    const renderSideContent = (alignEnd: boolean) => {
      // Substitutions: Clean stacked Incoming (green arrow) & Outgoing (red arrow + injury red cross if applicable!)
      if (isSub) {
        return (
          <div className={`inline-flex flex-col gap-1 ${alignEnd ? 'items-end' : 'items-start'}`}>
            <div className={`flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-ink ${alignEnd ? 'flex-row' : 'flex-row-reverse'}`}>
              {ev.playerId ? (
                <Link to={`/players/${ev.playerId}`} className="hover:text-primary hover:underline">
                  {playerDisplay}
                </Link>
              ) : (
                <span>{playerDisplay}</span>
              )}
              <i className="fa-solid fa-arrow-right text-emerald-400 text-[11px]" />
            </div>
            {outDisplay && (
              <div className={`flex items-center gap-1.5 text-[11px] font-semibold text-muted ${alignEnd ? 'flex-row' : 'flex-row-reverse'}`}>
                {ev.isInjurySub && (
                  <span
                    title={lang === 'ar' ? 'تبديل بسبب الإصابة' : 'Substituted due to injury'}
                    className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-red-500 text-white text-[9px] shrink-0"
                  >
                    <i className="fa-solid fa-plus" />
                  </span>
                )}
                <span>{outDisplay}</span>
                <i className="fa-solid fa-arrow-left text-red-400 text-[11px]" />
              </div>
            )}
          </div>
        );
      }

      // Hit Woodwork ("في العارضة" headline + player name below)
      if (isWoodwork) {
        return (
          <div className={`inline-flex flex-col ${alignEnd ? 'items-end' : 'items-start'}`}>
            <div className={`flex items-center gap-2 text-xs sm:text-sm font-extrabold text-ink ${alignEnd ? 'flex-row' : 'flex-row-reverse'}`}>
              <span>{subDetail || (lang === 'ar' ? 'في العارضة' : 'Hit Woodwork')}</span>
              {renderEventIcon()}
            </div>
            <span className="text-[11px] text-muted mt-0.5">{playerDisplay}</span>
          </div>
        );
      }

      // Goals, Disallowed Goals (VAR), Cards, & Inline VAR Decisions
      const secondaryText = isGoal
        ? assistDisplay || (ev.type === 'PENALTY_GOAL' ? (lang === 'ar' ? 'ركلة جزاء' : 'Penalty') : subDetail)
        : subDetail;

      return (
        <div className={`inline-flex flex-col ${alignEnd ? 'items-end' : 'items-start'}`}>
          <div className={`flex items-center gap-2 text-xs sm:text-sm font-extrabold text-ink ${alignEnd ? 'flex-row' : 'flex-row-reverse'}`}>
            {ev.playerId ? (
              <Link to={`/players/${ev.playerId}`} className="hover:text-primary hover:underline">
                {playerDisplay}
              </Link>
            ) : (
              <span>{playerDisplay}</span>
            )}
            {renderEventIcon()}
          </div>
          {(secondaryText || inlineVarTag) && (
            <div className={`flex items-center gap-1.5 text-[11px] text-muted mt-0.5 ${alignEnd ? 'justify-end' : 'justify-start'}`}>
              {secondaryText && <span>{secondaryText}</span>}
              {inlineVarTag}
            </div>
          )}
        </div>
      );
    };

    return (
      <div
        key={`${ev.type}-${ev.minute}-${idx}`}
        className="grid grid-cols-[1fr_auto_1fr] items-center gap-3.5 py-3 border-b border-border/40 last:border-b-0"
      >
        {/* Home Side Event */}
        <div className={`text-end ${isHome ? '' : 'opacity-0 pointer-events-none'}`}>
          {isHome && renderSideContent(true)}
        </div>

        {/* Center Circular Minute Badge */}
        <div
          className={`w-10 h-10 rounded-full border text-xs font-black tabular-nums flex items-center justify-center shrink-0 ${minuteBadgeClass}`}
        >
          '{ev.minute}
          {ev.extraMinute ? `+${ev.extraMinute}` : ''}
        </div>

        {/* Away Side Event */}
        <div className={`text-start ${!isHome ? '' : 'opacity-0 pointer-events-none'}`}>
          {!isHome && renderSideContent(false)}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Match Scoreboard Hero Card */}
      <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-xl">
        <div className="px-5 py-3.5 border-b border-border bg-gradient-to-r from-primary/15 via-transparent to-live/15 flex flex-wrap items-center justify-between gap-3">
          <Link to={`/leagues/${leagueIdStr}`} className="inline-flex items-center gap-2 hover:opacity-85">
            <LogoImage src={match.leagueLogoUrl} alt={leagueName} size={24} />
            <div>
              <span className="text-sm font-extrabold text-ink">{leagueName}</span>
              {match.roundAr && (
                <span className="text-xs text-muted ms-2">
                  {lang === 'ar' ? match.roundAr : match.roundEn}
                </span>
              )}
            </div>
          </Link>

          {/* Google Calendar Sync ONLY — ZERO .ics file downloads! */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={googleCalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-primary/40 bg-primary/15 hover:bg-primary/25 text-xs font-extrabold text-primary transition-colors"
            >
              <i className="fa-brands fa-google text-xs" />
              <span>{lang === 'ar' ? 'إضافة إلى تقويم Google' : 'Add to Google Calendar'}</span>
            </a>
          </div>
        </div>

        {/* Scoreboard */}
        <div className="p-6 sm:p-8 grid grid-cols-3 items-center gap-4">
          <Link to={`/clubs/${match.homeTeam.teamId}`} className="flex flex-col items-center text-center gap-2.5 group">
            <LogoImage src={match.homeTeam.logoUrl} alt={homeName} size={68} className="group-hover:scale-105 transition-transform" />
            <span className="text-base sm:text-xl font-black text-ink group-hover:text-primary">{homeName}</span>
          </Link>

          <div className="flex flex-col items-center justify-center text-center">
            {hidden ? (
              <button
                type="button"
                onClick={() => revealMatch(match._id)}
                className="inline-flex flex-col items-center gap-2 px-5 py-3 rounded-2xl bg-live/15 border border-live/40 text-live font-bold text-xs"
              >
                <i className="fa-solid fa-eye-slash text-lg" />
                <span>{t('spoiler.clickToReveal')}</span>
              </button>
            ) : match.status === 'SCHEDULED' ? (
              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-black tabular-nums text-ink">{formattedTime}</div>
                <div className="text-xs text-muted">{formattedDate}</div>
              </div>
            ) : (
              <>
                <div className="text-4xl sm:text-6xl font-black tabular-nums tracking-tight text-ink">
                  {match.homeTeam.score} <span className="text-muted font-light">-</span> {match.awayTeam.score}
                </div>
                {match.status === 'LIVE' ? (
                  <div className="mt-2.5">
                    <LiveMatchClock
                      variant="ring"
                      status={match.status}
                      minute={match.minute}
                      clockSeconds={match.clockSeconds}
                      addedTime={match.addedTime}
                      period={match.period}
                      displayClock={match.displayClock}
                      syncedAt={match.syncedAt}
                    />
                  </div>
                ) : (
                  <span className="mt-2 px-3 py-1 rounded-full text-xs font-extrabold tabular-nums inline-flex items-center gap-1.5 bg-bg border border-border text-muted">
                    {match.status === 'HT'
                      ? lang === 'ar'
                        ? 'نهاية الشوط الأول'
                        : 'Half Time'
                      : lang === 'ar'
                      ? 'انتهت المباراة'
                      : 'Full Time'}
                  </span>
                )}
              </>
            )}
          </div>

          <Link to={`/clubs/${match.awayTeam.teamId}`} className="flex flex-col items-center text-center gap-2.5 group">
            <LogoImage src={match.awayTeam.logoUrl} alt={awayName} size={68} className="group-hover:scale-105 transition-transform" />
            <span className="text-base sm:text-xl font-black text-ink group-hover:text-primary">{awayName}</span>
          </Link>
        </div>

        {/* Venue & Date Sub-bar */}
        <div className="px-5 py-2.5 border-t border-border bg-bg/50 flex flex-wrap items-center justify-center gap-4 text-xs text-muted">
          {match.stadiumId?.nameEn && (
            <Link
              to={`/stadiums/${match.stadiumId._id}?name=${encodeURIComponent(match.stadiumId.nameEn)}&city=${encodeURIComponent(match.stadiumId.cityEn || '')}&country=${encodeURIComponent(match.stadiumId.countryEn || '')}&capacity=${match.stadiumId.capacity || 0}&ownerAr=${encodeURIComponent(match.homeTeam.nameAr)}&ownerEn=${encodeURIComponent(match.homeTeam.nameEn)}&ownerLogo=${encodeURIComponent(match.homeTeam.logoUrl || '')}`}
              className="inline-flex items-center gap-1.5 hover:text-primary font-semibold"
            >
              <i className="fa-solid fa-location-dot text-primary" />
              <span>{lang === 'ar' ? match.stadiumId.nameAr : match.stadiumId.nameEn}</span>
            </Link>
          )}
          <span className="inline-flex items-center gap-1.5">
            <i className="fa-regular fa-clock text-live" />
            <span>
              {formattedDate} — {formattedTime}
            </span>
          </span>
        </div>
      </div>

      {/* Rich Broadcast Tabs — flex-wrap ensures ALL 8 tabs (including الملخصات) are ALWAYS visible at every width! */}
      <div className="flex flex-wrap items-center gap-2 pb-1">
        {(
          [
            ['events', lang === 'ar' ? 'الأحداث' : 'Events', 'fa-solid fa-bolt'],
            ['details', lang === 'ar' ? 'التفاصيل' : 'Details', 'fa-solid fa-circle-info'],
            ['lineups', lang === 'ar' ? 'التشكيلة' : 'Lineups', 'fa-solid fa-people-group'],
            ['stats', lang === 'ar' ? 'الإحصائيات' : 'Stats', 'fa-solid fa-chart-simple'],
            ['standings', lang === 'ar' ? 'الترتيب' : 'Standings', 'fa-solid fa-list-ol'],
            ['h2h', lang === 'ar' ? 'المواجهات H2H' : 'H2H', 'fa-solid fa-clock-rotate-left'],
            ['predictions', lang === 'ar' ? 'التوقعات' : 'Predictions', 'fa-solid fa-bullseye'],
            ['highlights', lang === 'ar' ? 'الملخصات' : 'Highlights', 'fa-solid fa-film'],
          ] as [MatchTab, string, string][]
        ).map(([key, label, icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border transition-all ${
              activeTab === key
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card border-border text-muted hover:text-ink hover:bg-cardHover'
            }`}
          >
            <i className={`${icon} text-xs`} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: EVENTS (Yalla-Shoot-style Split Centered Timeline + VAR Tracker) */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div className="lg:col-span-2 space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-ink">{lang === 'ar' ? 'أحداث المباراة' : 'Match Events'}</h3>
              {hidden ? (
                <p className="text-xs text-muted py-6 text-center">{t('spoiler.active')}</p>
              ) : !sortedEvents.length ? (
                <p className="text-xs text-muted py-8 text-center">
                  {lang === 'ar' ? 'لم تُسجل أحداث في هذه المباراة حتى الآن' : 'No events recorded yet'}
                </p>
              ) : (
                <div className="space-y-1">
                  {match.status === 'FT' && (
                    <div className="py-2 text-center">
                      <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-bg border border-border text-xs font-extrabold text-ink">
                        <i className="fa-solid fa-flag-checkered text-live" />
                        {lang === 'ar' ? 'نهاية المباراة' : 'Full Time'} ({match.homeTeam.score} - {match.awayTeam.score})
                      </span>
                    </div>
                  )}

                  {secondHalfEvents.map((ev, i) => renderTimelineRow(ev, i))}

                  {(match.status === 'FT' || match.status === 'HT' || match.minute > 45) && (
                    <div className="py-3 text-center space-y-1 border-y border-border/50 my-1">
                      {match.halftimeScore && (
                        <div className="text-sm font-black tabular-nums text-ink">{match.halftimeScore}</div>
                      )}
                      <div className="text-xs font-bold text-muted">
                        {lang === 'ar' ? 'نهاية الشوط الأول' : 'Half Time'}
                      </div>
                    </div>
                  )}

                  {firstHalfEvents.map((ev, i) => renderTimelineRow(ev, i + 100))}

                  <div className="pt-3 text-center">
                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-bg border border-border text-[11px] font-bold text-primary">
                      <i className="fa-solid fa-futbol text-xs" />
                      <span>{lang === 'ar' ? 'بدأت المباراة' : 'Kick Off'}</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            {match.manOfTheMatch && <MotmCard match={match} />}
          </div>
        </div>
      )}

      {/* TAB 2: MATCH DETAILS (Exact Yalla-Shoot Screenshot 13: Quick Stats + Info Table + Mini Standings + Last 5 Form!) */}
      {activeTab === 'details' && (
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Compact Stats Summary */}
          {(poss || shots || fouls) && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-ink">{lang === 'ar' ? 'ملخص الإحصائيات' : 'Quick Stats'}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center tabular-nums">
                {poss && (
                  <div className="p-3.5 rounded-xl bg-bg border border-border">
                    <div className="text-xs text-muted mb-1">{lang === 'ar' ? 'الاستحواذ' : 'Possession'}</div>
                    <div className="text-base font-black text-ink">
                      <span className="text-primary">{poss.home}%</span> — <span className="text-live">{poss.away}%</span>
                    </div>
                  </div>
                )}
                {shots && (
                  <div className="p-3.5 rounded-xl bg-bg border border-border">
                    <div className="text-xs text-muted mb-1">{lang === 'ar' ? 'التسديدات' : 'Shots'}</div>
                    <div className="text-base font-black text-ink">
                      <span className="text-primary">{shots.home}</span> — <span className="text-live">{shots.away}</span>
                    </div>
                  </div>
                )}
                {fouls && (
                  <div className="p-3.5 rounded-xl bg-bg border border-border">
                    <div className="text-xs text-muted mb-1">{lang === 'ar' ? 'الأخطاء' : 'Fouls'}</div>
                    <div className="text-base font-black text-ink">
                      <span className="text-primary">{fouls.home}</span> — <span className="text-live">{fouls.away}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Actual Effective Play Time (365Scores Ball-in-Play Bar!) */}
          {match.actualPlayTime && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
                  <i className="fa-solid fa-stopwatch text-live" />
                  <span>{lang === 'ar' ? match.actualPlayTime.titleAr : match.actualPlayTime.titleEn}</span>
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-live/15 text-live text-xs font-black tabular-nums">
                  {match.actualPlayTime.activePct}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-bg overflow-hidden border border-border">
                <div
                  className="h-full bg-gradient-to-r from-primary to-live rounded-full transition-all"
                  style={{ width: `${match.actualPlayTime.activePct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-muted font-bold tabular-nums">
                <span>{match.actualPlayTime.actualLabelAr}</span>
                <span>{match.actualPlayTime.totalLabelAr}</span>
              </div>
            </div>
          )}

          {/* Pre-Match Facts & Live Trends */}
          {(match.preMatchFacts?.length || 0) > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
                <i className="fa-solid fa-chart-line text-primary" />
                <span>{lang === 'ar' ? 'أرقام وحقائق المباراة' : 'Match Facts & Trends'}</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {match.preMatchFacts!.map((fact, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-bg border border-border flex items-start gap-2.5 text-xs">
                    <i className={`${fact.icon} text-live mt-0.5 shrink-0`} />
                    <span className="text-ink font-semibold leading-relaxed">
                      {lang === 'ar' ? fact.textAr : fact.textEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Leaders / Top Performers Showdown */}
          {(match.keyLeaders?.length || 0) > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
                <i className="fa-solid fa-bolt text-amber-400" />
                <span>{lang === 'ar' ? 'مقارنة نجوم الفريقين' : 'Key Players Showdown'}</span>
              </h3>
              <div className="space-y-3">
                {match.keyLeaders!.map((row, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-bg border border-border space-y-2">
                    <div className="text-center text-[11px] font-extrabold text-primary">
                      {lang === 'ar' ? row.categoryAr : row.categoryEn}
                    </div>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                      <Link
                        to={row.homePlayer.playerId ? `/players/${row.homePlayer.playerId}` : '#'}
                        className="flex items-center gap-2.5 hover:text-primary transition-colors min-w-0"
                      >
                        <LogoImage src={row.homePlayer.photoUrl} alt={row.homePlayer.nameEn} size={38} rounded />
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-ink truncate">
                            {lang === 'ar' ? row.homePlayer.nameAr : row.homePlayer.nameEn}
                          </div>
                          <div className="text-xs font-black text-primary tabular-nums">{row.homePlayer.statValue}</div>
                        </div>
                      </Link>
                      <span className="text-[10px] font-black text-muted">VS</span>
                      <Link
                        to={row.awayPlayer.playerId ? `/players/${row.awayPlayer.playerId}` : '#'}
                        className="flex items-center justify-end gap-2.5 hover:text-live transition-colors min-w-0 text-end"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-ink truncate">
                            {lang === 'ar' ? row.awayPlayer.nameAr : row.awayPlayer.nameEn}
                          </div>
                          <div className="text-xs font-black text-live tabular-nums">{row.awayPlayer.statValue}</div>
                        </div>
                        <LogoImage src={row.awayPlayer.photoUrl} alt={row.awayPlayer.nameEn} size={38} rounded />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Official Match Recap Article (ESPN Match Report!) */}
          {match.matchRecap && (
            <div className="rounded-2xl border border-primary/30 bg-card p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
                  <i className="fa-solid fa-newspaper text-primary" />
                  <span>{lang === 'ar' ? 'التقرير الصحفي للمباراة' : 'Official Match Recap'}</span>
                </h3>
                {match.matchRecap.articleId && (
                  <Link
                    to={`/news/${encodeURIComponent(match.matchRecap.articleId)}`}
                    className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <span>{lang === 'ar' ? 'اقرأ التقرير كاملاً' : 'Read Full Report'}</span>
                    <i className="fa-solid fa-arrow-up-right-from-square text-[10px]" />
                  </Link>
                )}
              </div>
              <div className="text-sm font-black text-ink">{match.matchRecap.headline}</div>
              {match.matchRecap.description && (
                <p className="text-xs text-muted leading-relaxed">{match.matchRecap.description}</p>
              )}
            </div>
          )}

          {/* Structured Match Information Table */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border bg-bg/60">
              <h3 className="text-sm font-extrabold text-ink">{lang === 'ar' ? 'معلومات اللقاء' : 'Match Information'}</h3>
            </div>
            <div className="divide-y divide-border/60 text-xs sm:text-sm">
              {[
                {
                  label: lang === 'ar' ? 'البطولة' : 'Competition',
                  value: (
                    <Link to={`/leagues/${leagueIdStr}`} className="font-bold text-primary hover:underline">
                      {leagueName}
                    </Link>
                  ),
                },
                {
                  label: lang === 'ar' ? 'الجولة' : 'Round',
                  value: lang === 'ar' ? match.roundAr : match.roundEn,
                },
                {
                  label: lang === 'ar' ? 'ملعب المباراة' : 'Stadium',
                  value: match.stadiumId ? (
                    <Link
                      to={`/stadiums/${match.stadiumId._id}?name=${encodeURIComponent(match.stadiumId.nameEn || '')}&city=${encodeURIComponent(match.stadiumId.cityEn || '')}&country=${encodeURIComponent(match.stadiumId.countryEn || '')}&capacity=${match.stadiumId.capacity || 0}&ownerAr=${encodeURIComponent(match.homeTeam.nameAr)}&ownerEn=${encodeURIComponent(match.homeTeam.nameEn)}&ownerLogo=${encodeURIComponent(match.homeTeam.logoUrl || '')}`}
                      className="font-bold text-primary hover:underline"
                    >
                      {lang === 'ar' ? match.stadiumId.nameAr : match.stadiumId.nameEn}
                    </Link>
                  ) : (
                    '—'
                  ),
                },
                {
                  label: lang === 'ar' ? 'الحكم' : 'Referee',
                  value: match.referees?.main ? (
                    <Link to={`/referees/${match.referees.main._id}`} className="font-bold text-primary hover:underline">
                      {lang === 'ar' ? match.referees.main.fullNameAr : match.referees.main.fullNameEn} ({lang === 'ar' ? 'المزيد' : 'Profile'})
                    </Link>
                  ) : match.status === 'SCHEDULED' ? (
                    lang === 'ar' ? 'يُحدد قبل اللقاء' : 'TBD'
                  ) : (
                    lang === 'ar' ? 'طاقم تحكيم معتمد' : 'Official Match Referee'
                  ),
                },
                {
                  label: lang === 'ar' ? 'القنوات الناقلة' : 'Broadcast Channels',
                  value: match.broadcastChannels?.map((c) => c.name).join(' • ') || 'beIN Sports HD',
                },
                {
                  label: lang === 'ar' ? 'المعلق' : 'Commentator',
                  value: match.commentatorIds?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {match.commentatorIds.map((c: any) => (
                        <Link key={c._id} to={`/commentators/${c._id}`} className="font-bold text-primary hover:underline">
                          {lang === 'ar' ? c.fullNameAr : c.fullNameEn}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    lang === 'ar' ? 'يُحدد عبر القناة الناقلة' : 'TBA'
                  ),
                },
                { label: lang === 'ar' ? 'وقت المباراة' : 'Kickoff Time', value: formattedTime },
                { label: lang === 'ar' ? 'تاريخ المباراة' : 'Match Date', value: formattedDate },
              ].map((row) => (
                <div key={row.label} className="px-5 py-3 flex items-center justify-between gap-4">
                  <span className="text-muted font-semibold">{row.label}</span>
                  <span className="font-bold text-ink text-end">{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mini Two-Team Standings Comparison */}
          {miniTableRows.length > 0 && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border bg-bg/60 flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-ink">{lang === 'ar' ? 'ترتيب الفريقين في الدوري' : 'Teams Table Position'}</h3>
                <button type="button" onClick={() => setActiveTab('standings')} className="text-xs font-bold text-primary hover:underline">
                  {lang === 'ar' ? 'الجدول الكامل ←' : 'Full Table →'}
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm tabular-nums">
                  <thead className="bg-bg border-b border-border text-muted text-[11px]">
                    <tr>
                      <th className="py-2.5 px-3 text-start">#</th>
                      <th className="py-2.5 px-3 text-start">{lang === 'ar' ? 'النادي' : 'Club'}</th>
                      <th className="py-2.5 px-2 text-center">{lang === 'ar' ? 'لعب' : 'MP'}</th>
                      <th className="py-2.5 px-2 text-center">{lang === 'ar' ? 'فوز' : 'W'}</th>
                      <th className="py-2.5 px-2 text-center">{lang === 'ar' ? 'تعادل' : 'D'}</th>
                      <th className="py-2.5 px-2 text-center">{lang === 'ar' ? 'خسارة' : 'L'}</th>
                      <th className="py-2.5 px-2 text-center">{lang === 'ar' ? 'فارق' : 'GD'}</th>
                      <th className="py-2.5 px-3 text-center font-black">{lang === 'ar' ? 'النقاط' : 'Pts'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {miniTableRows.map((row) => (
                      <tr key={row.teamId} className="bg-primary/5">
                        <td className="py-3 px-3 font-black text-primary">{row.rank}</td>
                        <td className="py-3 px-3 font-bold text-ink flex items-center gap-2">
                          <LogoImage src={row.logoUrl} alt={row.teamNameEn} size={22} />
                          <span>{lang === 'ar' ? row.teamNameAr : row.teamNameEn}</span>
                        </td>
                        <td className="py-3 px-2 text-center">{row.played}</td>
                        <td className="py-3 px-2 text-center">{row.won}</td>
                        <td className="py-3 px-2 text-center">{row.drawn}</td>
                        <td className="py-3 px-2 text-center">{row.lost}</td>
                        <td className="py-3 px-2 text-center font-bold">{row.goalDifference}</td>
                        <td className="py-3 px-3 text-center font-black text-live">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Last 5 Matches Form for Both Teams */}
          {match.lastFiveGames && (match.lastFiveGames.home.length > 0 || match.lastFiveGames.away.length > 0) && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <h3 className="text-sm font-extrabold text-ink">{lang === 'ar' ? 'آخر 5 مباريات لكل فريق' : 'Last 5 Matches Form'}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(
                  [
                    { name: homeName, logo: match.homeTeam.logoUrl, games: match.lastFiveGames.home },
                    { name: awayName, logo: match.awayTeam.logoUrl, games: match.lastFiveGames.away },
                  ] as const
                ).map((side) => (
                  <div key={side.name} className="p-4 rounded-xl bg-bg border border-border space-y-3 text-center">
                    <div className="inline-flex items-center gap-2 font-extrabold text-sm text-ink">
                      <LogoImage src={side.logo} alt={side.name} size={24} />
                      <span>{side.name}</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      {side.games.map((g, idx) => {
                        const cls =
                          g.result === 'W'
                            ? 'bg-live/20 text-live border-live/40'
                            : g.result === 'D'
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                            : 'bg-red-500/20 text-red-400 border-red-500/40';
                        const letter =
                          lang === 'ar' ? (g.result === 'W' ? 'ف' : g.result === 'D' ? 'ت' : 'خ') : g.result;
                        return (
                          <Link
                            key={idx}
                            to={g.matchId ? `/matches/${g.matchId}` : '#'}
                            title={`vs ${g.opponentNameEn} (${g.score})`}
                            className={`w-9 h-9 rounded-xl border font-black text-xs flex items-center justify-center hover:scale-110 transition-transform ${cls}`}
                          >
                            {letter}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LINEUPS (2-Team Toggle + Player Photos + Heatmap on Click!) */}
      {activeTab === 'lineups' && <PitchLineup match={match} />}

      {/* TAB 4: STATS + SHOT MAP + MOMENTUM (NO standalone heatmap dropdown!) */}
      {activeTab === 'stats' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-ink">
              {lang === 'ar' ? 'إحصائيات الفريقين الكاملة' : 'Full Team Statistics'}
            </h3>
            {!match.teamStats?.length ? (
              <p className="text-xs text-muted text-center py-6">
                {lang === 'ar' ? 'تتوفر الإحصائيات مع انطلاق المباراة' : 'Stats appear once match begins'}
              </p>
            ) : (
              <div className="space-y-3.5 max-w-2xl mx-auto">
                {match.teamStats.map((st) => {
                  const total = Math.max(0.01, Number(st.home) + Number(st.away));
                  const hPct = (Number(st.home) / total) * 100;
                  return (
                    <div key={st.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                        <span className="text-ink">
                          {st.home}
                          {st.unit || ''}
                        </span>
                        <span className="text-muted">{lang === 'ar' ? st.labelAr : st.labelEn}</span>
                        <span className="text-ink">
                          {st.away}
                          {st.unit || ''}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-bg overflow-hidden flex border border-border/50">
                        <div className="bg-primary h-full" style={{ width: `${hPct}%` }} />
                        <div className="bg-live h-full" style={{ width: `${100 - hPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <ShotMapAndHeatmap match={match} />
          {!hidden && <MomentumChart momentum={match.momentum || []} homeName={homeName} awayName={awayName} />}
        </div>
      )}

      {/* TAB 5: LIVE STANDINGS TABLE INSIDE MATCH (Matching Yalla-Shoot Screenshot 14!) */}
      {activeTab === 'standings' && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border bg-bg/60 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
              <i className="fa-solid fa-trophy text-live" />
              {lang === 'ar' ? `الترتيب — ${leagueName}` : `Standings — ${leagueName}`}
            </h3>
            <Link to={`/leagues/${leagueIdStr}`} className="text-xs font-bold text-primary hover:underline">
              {lang === 'ar' ? 'فتح صفحة البطولة' : 'Open Competition'}
            </Link>
          </div>
          {!(match.liveStandings?.length) ? (
            <div className="p-8 text-center text-xs text-muted">
              {lang === 'ar' ? 'جدول الترتيب غير متاح لمباريات الكؤوس الإقصائية' : 'Standings table not applicable for knockout ties'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm tabular-nums">
                <thead className="bg-bg border-b border-border text-muted text-[11px]">
                  <tr>
                    <th className="py-3 px-3 text-start">#</th>
                    <th className="py-3 px-3 text-start">{lang === 'ar' ? 'النادي' : 'Club'}</th>
                    <th className="py-3 px-2 text-center">{lang === 'ar' ? 'مباشر' : 'Live'}</th>
                    <th className="py-3 px-2 text-center">{lang === 'ar' ? 'لعب' : 'MP'}</th>
                    <th className="py-3 px-2 text-center">{lang === 'ar' ? 'فوز' : 'W'}</th>
                    <th className="py-3 px-2 text-center">{lang === 'ar' ? 'تعادل' : 'D'}</th>
                    <th className="py-3 px-2 text-center">{lang === 'ar' ? 'خسارة' : 'L'}</th>
                    <th className="py-3 px-2 text-center">{lang === 'ar' ? 'الأهداف' : 'GF:GA'}</th>
                    <th className="py-3 px-2 text-center">{lang === 'ar' ? 'فارق' : 'GD'}</th>
                    <th className="py-3 px-3 text-center font-black">{lang === 'ar' ? 'النقاط' : 'Pts'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {match.liveStandings.map((row) => {
                    const highlight = row.isHome || row.isAway;
                    return (
                      <tr
                        key={row.teamId}
                        className={`transition-colors ${
                          highlight ? 'bg-primary/15 font-bold' : 'hover:bg-cardHover'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-black text-muted">{row.rank}</td>
                        <td className="py-2.5 px-3">
                          <Link
                            to={`/clubs/${row.teamId}`}
                            className="inline-flex items-center gap-2 text-ink hover:text-primary font-bold"
                          >
                            <LogoImage src={row.logoUrl} alt={row.teamNameEn} size={22} />
                            <span>{lang === 'ar' ? row.teamNameAr : row.teamNameEn}</span>
                          </Link>
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          {row.liveScoreBadge ? (
                            <span className="px-2 py-0.5 rounded-full bg-live text-[#0b0e14] text-[10px] font-black">
                              {row.liveScoreBadge}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-2.5 px-2 text-center">{row.played}</td>
                        <td className="py-2.5 px-2 text-center">{row.won}</td>
                        <td className="py-2.5 px-2 text-center">{row.drawn}</td>
                        <td className="py-2.5 px-2 text-center">{row.lost}</td>
                        <td className="py-2.5 px-2 text-center text-muted">
                          {row.goalsFor}:{row.goalsAgainst}
                        </td>
                        <td className="py-2.5 px-2 text-center font-bold">{row.goalDifference}</td>
                        <td className="py-2.5 px-3 text-center font-black text-live text-base">{row.points}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: HISTORICAL H2H (Populated Real Meetings Across Seasons!) */}
      {activeTab === 'h2h' && (
        <div className="space-y-5">
          {loadingH2H ? (
            <MatchDetailsSkeleton />
          ) : h2hData?.h2h ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                  <div className="text-xs font-bold text-muted flex items-center gap-1.5">
                    <i className="fa-solid fa-clock-rotate-left text-primary" />
                    {lang === 'ar' ? 'سجل المواجهات المباشرة' : 'Head-to-Head Record'}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
                    <div className="p-2.5 rounded-xl bg-primary/15 border border-primary/30">
                      <div className="text-xl font-black text-primary">{h2hData.h2h.summary.homeWins}</div>
                      <div className="text-[10px] font-bold text-ink truncate">{homeName}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-bg border border-border">
                      <div className="text-xl font-black text-muted">{h2hData.h2h.summary.draws}</div>
                      <div className="text-[10px] font-bold text-muted">{lang === 'ar' ? 'تعادل' : 'Draws'}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-live/15 border border-live/30">
                      <div className="text-xl font-black text-live">{h2hData.h2h.summary.awayWins}</div>
                      <div className="text-[10px] font-bold text-ink truncate">{awayName}</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
                  <div className="text-xs font-bold text-muted flex items-center gap-1.5">
                    <i className="fa-solid fa-trophy text-live" />
                    {t('match.biggestWin')}
                  </div>
                  {h2hData.h2h.biggestHomeWin || h2hData.h2h.biggestAwayWin ? (
                    (() => {
                      const bw = h2hData.h2h.biggestHomeWin || h2hData.h2h.biggestAwayWin;
                      return (
                        <Link
                          to={`/matches/${bw.matchId}`}
                          className="block p-3 rounded-xl bg-bg border border-border hover:border-live transition-colors"
                        >
                          <div className="text-lg font-black text-live tabular-nums">{bw.scoreline}</div>
                          <div className="text-xs font-bold text-ink">
                            {lang === 'ar' ? `${bw.homeNameAr} ضد ${bw.awayNameAr}` : `${bw.homeNameEn} vs ${bw.awayNameEn}`}
                          </div>
                        </Link>
                      );
                    })()
                  ) : (
                    <p className="text-xs text-muted">—</p>
                  )}
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
                  <div className="text-xs font-bold text-muted">{t('match.allTimeTopScorer')}</div>
                  <div className="text-base font-black text-ink">
                    {lang === 'ar' ? h2hData.h2h.topScorer.nameAr : h2hData.h2h.topScorer.nameEn}
                  </div>
                  <div className="text-xs text-live font-bold">
                    {h2hData.h2h.topScorer.goals > 0 && `${h2hData.h2h.topScorer.goals} ${lang === 'ar' ? 'أهداف' : 'Goals'} • `}
                    {t('match.mostCommonScore')}: {h2hData.h2h.mostCommonScore}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-ink">
                    {lang === 'ar' ? 'المواجهات السابقة بين الفريقين' : 'Previous Meetings'}
                  </h3>
                  <span className="text-xs text-primary font-semibold">{t('match.clickH2hHint')}</span>
                </div>

                {!h2hData.h2h.meetings.length ? (
                  <p className="text-xs text-muted py-6 text-center">
                    {lang === 'ar' ? 'لا توجد مواجهات مسجلة مؤخراً بين الفريقين في هذه البطولة' : 'No recent league meetings recorded'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {h2hData.h2h.meetings.map((hm: MatchItem) => (
                      <Link
                        key={hm._id}
                        to={`/matches/${hm._id}`}
                        onClick={() => setActiveTab('events')}
                        className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-bg border border-border hover:border-primary transition-all"
                      >
                        <div className="text-xs text-muted tabular-nums min-w-[90px]">
                          <div>{new Date(hm.kickoffAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</div>
                          <div className="text-[10px] font-bold text-primary">{hm.season}</div>
                        </div>

                        <div className="flex items-center gap-3 flex-1 justify-center">
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-ink">
                              {lang === 'ar' ? hm.homeTeam.nameAr : hm.homeTeam.nameEn}
                            </span>
                            <LogoImage src={hm.homeTeam.logoUrl} alt={hm.homeTeam.nameEn} size={24} />
                          </div>
                          <span className="px-3 py-1 rounded-lg bg-card border border-border font-black text-sm tabular-nums text-live">
                            {hm.homeTeam.score} - {hm.awayTeam.score}
                          </span>
                          <div className="flex items-center gap-2">
                            <LogoImage src={hm.awayTeam.logoUrl} alt={hm.awayTeam.nameEn} size={24} />
                            <span className="text-xs sm:text-sm font-bold text-ink">
                              {lang === 'ar' ? hm.awayTeam.nameAr : hm.awayTeam.nameEn}
                            </span>
                          </div>
                        </div>

                        <span className="text-xs font-bold text-primary flex items-center gap-1">
                          {lang === 'ar' ? 'التفاصيل والتشكيلة' : 'Full Details'}
                          <i className="fa-solid fa-arrow-up-right-from-square text-[11px]" />
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* TAB 7: DEDICATED PREDICTIONS TAB (Locked once kickoff begins!) */}
      {activeTab === 'predictions' && <MatchPredictorCard match={match} />}

      {/* TAB 8: HIGHLIGHTS — Match Highlights ONLY (Clean Heading, No Bottom Section, Direct YouTube Play when embed disabled!) */}
      {activeTab === 'highlights' && (
        <div className="space-y-5">
          {loadingHighlights ? (
            <div className="rounded-2xl border border-border bg-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="rounded-2xl bg-bg border border-border overflow-hidden animate-pulse">
                  <div className="aspect-video bg-cardHover" />
                  <div className="p-3.5 space-y-2">
                    <div className="h-3.5 w-3/4 rounded bg-cardHover" />
                    <div className="h-3 w-1/2 rounded bg-cardHover" />
                  </div>
                </div>
              ))}
            </div>
          ) : (highlightsApiData?.youtubeHighlights?.length || 0) > 0 ? (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
                <i className="fa-brands fa-youtube text-red-500 text-lg" />
                <span>{lang === 'ar' ? 'ملخص المباراة' : 'Match Highlights'}</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {highlightsApiData.youtubeHighlights.map((yt: any) => (
                  <HighlightCard
                    key={yt.videoId}
                    videoId={yt.videoId}
                    title={yt.title}
                    source={yt.source}
                    thumbnailUrl={yt.thumbnailUrl}
                    durationSec={yt.durationSec}
                    embeddable={yt.embeddable}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-2.5">
              <i className="fa-solid fa-film text-3xl text-muted block" />
              <p className="text-xs sm:text-sm font-bold text-muted">
                {match.status !== 'FT'
                  ? lang === 'ar'
                    ? 'سيتوفر ملخص المباراة فور انتهائها ونشره رسمياً'
                    : 'Match highlights will appear shortly after full-time'
                  : lang === 'ar'
                  ? 'لا يتوفر ملخص فيديو رسمي لهذه المباراة حالياً'
                  : 'No official match highlights available yet'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
