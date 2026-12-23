import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MatchItem } from '../../types/match';
import { usePrefsStore } from '../../store/usePrefsStore';
import { LogoImage } from '../common/LogoImage';
import { LiveMatchClock } from './LiveMatchClock';

export const FeaturedMatchHero: React.FC<{ match: MatchItem }> = ({ match }) => {
  const { t } = useTranslation();
  const { lang, spoilerFree, revealedMatches, revealMatch } = usePrefsStore();
  const hidden = spoilerFree && match.status !== 'SCHEDULED' && !revealedMatches.includes(match._id);

  const homeName = lang === 'ar' ? match.homeTeam.nameAr : match.homeTeam.nameEn;
  const awayName = lang === 'ar' ? match.awayTeam.nameAr : match.awayTeam.nameEn;
  const leagueName = lang === 'ar' ? match.leagueNameAr : match.leagueNameEn;

  const possession = match.teamStats?.find((s) => s.key === 'possession');
  const shots = match.teamStats?.find((s) => s.key === 'shots');
  const shotsTotal = shots ? Math.max(1, shots.home + shots.away) : 1;

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-lg">
      {/* League Header */}
      <div className="px-5 py-3 border-b border-border/80 flex items-center justify-between bg-gradient-to-r from-primary/10 via-transparent to-live/10">
        <Link
          to={`/leagues/${typeof match.leagueId === 'string' ? match.leagueId : match.leagueId?._id}`}
          className="inline-flex items-center gap-2 hover:opacity-85"
        >
          <LogoImage src={match.leagueLogoUrl} alt={leagueName} size={22} />
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink">{leagueName}</span>
        </Link>
        <div className="flex items-center gap-2">
          {(match.varEvents?.length || 0) > 0 && !hidden && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-bold">
              <i className="fa-solid fa-tv text-[10px]" /> {match.varEvents.length} VAR
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-live/15 text-live text-[11px] font-extrabold tabular-nums">
            {match.status === 'LIVE' ? (
              <LiveMatchClock
                variant="pill"
                status={match.status}
                minute={match.minute}
                clockSeconds={match.clockSeconds}
                addedTime={match.addedTime}
                period={match.period}
                displayClock={match.displayClock}
                syncedAt={match.syncedAt}
              />
            ) : (
              <span>{match.status === 'HT' ? t('app.ht') : match.status === 'FT' ? t('app.ft') : match.status}</span>
            )}
          </span>
        </div>
      </div>

      {/* Main Scoreboard */}
      <Link to={`/matches/${match._id}`} className="block p-5 sm:p-6 hover:bg-cardHover/40 transition-colors">
        <div className="grid grid-cols-3 items-center gap-3">
          {/* Home */}
          <div className="flex flex-col items-center text-center gap-2">
            <LogoImage src={match.homeTeam.logoUrl} alt={homeName} size={56} className="drop-shadow-md" />
            <span className="text-sm sm:text-base font-extrabold text-ink">{homeName}</span>
          </div>

          {/* Center Score */}
          <div className="flex flex-col items-center justify-center">
            {hidden ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  revealMatch(match._id);
                }}
                className="inline-flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-live/15 border border-live/40 text-live font-bold text-xs hover:bg-live/25"
              >
                <i className="fa-solid fa-eye-slash text-base" />
                <span>{t('spoiler.clickToReveal')}</span>
              </button>
            ) : (
              <>
                <div className="text-3xl sm:text-5xl font-black tabular-nums tracking-tight text-ink">
                  {match.homeTeam.score} <span className="text-muted font-light">-</span> {match.awayTeam.score}
                </div>
                <div className="mt-2">
                  {match.status === 'LIVE' ? (
                    <LiveMatchClock
                      variant="pill"
                      status={match.status}
                      minute={match.minute}
                      clockSeconds={match.clockSeconds}
                      addedTime={match.addedTime}
                      period={match.period}
                      displayClock={match.displayClock}
                      syncedAt={match.syncedAt}
                    />
                  ) : (
                    <span className="text-xs font-bold text-muted">
                      {match.status === 'HT' ? t('app.ht') : match.status === 'FT' ? t('app.ft') : match.status}
                    </span>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Away */}
          <div className="flex flex-col items-center text-center gap-2">
            <LogoImage src={match.awayTeam.logoUrl} alt={awayName} size={56} className="drop-shadow-md" />
            <span className="text-sm sm:text-base font-extrabold text-ink">{awayName}</span>
          </div>
        </div>

        {/* Real Live Stat Bars (only rendered when live stats exist) */}
        {(possession || shots) && (
          <div className="mt-6 space-y-3.5 max-w-md mx-auto">
            {possession && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold tabular-nums">
                  <span className="text-ink">{possession.home}%</span>
                  <span className="text-muted">{t('home.possession')}</span>
                  <span className="text-ink">{possession.away}%</span>
                </div>
                <div className="h-2 rounded-full bg-border overflow-hidden flex">
                  <div className="bg-primary h-full transition-all duration-500" style={{ width: `${possession.home}%` }} />
                  <div className="bg-live h-full transition-all duration-500" style={{ width: `${possession.away}%` }} />
                </div>
              </div>
            )}

            {shots && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold tabular-nums">
                  <span className="text-ink">{shots.home}</span>
                  <span className="text-muted">{t('home.shots')}</span>
                  <span className="text-ink">{shots.away}</span>
                </div>
                <div className="h-2 rounded-full bg-border overflow-hidden flex">
                  <div
                    className="bg-primary h-full transition-all duration-500"
                    style={{ width: `${(shots.home / shotsTotal) * 100}%` }}
                  />
                  <div
                    className="bg-live h-full transition-all duration-500"
                    style={{ width: `${(shots.away / shotsTotal) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI Win Probabilities Mini Strip */}
        {match.aiPrediction && (
          <div className="mt-5 pt-4 border-t border-border/70 flex items-center justify-between gap-3 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 text-primary shrink-0">
              <i className="fa-solid fa-wand-magic-sparkles text-xs" />
              AI
            </span>
            <div className="flex-1 flex items-center gap-1 tabular-nums">
              <span className="text-primary">{match.aiPrediction.homeWin}%</span>
              <div className="flex-1 h-1.5 rounded-full bg-border overflow-hidden flex">
                <div className="bg-primary h-full" style={{ width: `${match.aiPrediction.homeWin}%` }} />
                <div className="bg-muted/60 h-full" style={{ width: `${match.aiPrediction.draw}%` }} />
                <div className="bg-live h-full" style={{ width: `${match.aiPrediction.awayWin}%` }} />
              </div>
              <span className="text-live">{match.aiPrediction.awayWin}%</span>
            </div>
          </div>
        )}
      </Link>
    </div>
  );
};
