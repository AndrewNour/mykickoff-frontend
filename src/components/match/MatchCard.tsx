import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MatchItem } from '../../types/match';
import { usePrefsStore } from '../../store/usePrefsStore';
import { LogoImage } from '../common/LogoImage';
import { RatingBadge } from './RatingBadge';
import { LiveMatchClock } from './LiveMatchClock';

interface MatchCardProps {
  match: MatchItem;
  dragHandleProps?: any;
  flashing?: boolean;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, dragHandleProps, flashing }) => {
  const { t } = useTranslation();
  const { lang, spoilerFree, revealedMatches, revealMatch } = usePrefsStore();

  const isScoreHidden =
    spoilerFree && match.status !== 'SCHEDULED' && !revealedMatches.includes(match._id);

  const homeName = lang === 'ar' ? match.homeTeam.nameAr : match.homeTeam.nameEn;
  const awayName = lang === 'ar' ? match.awayTeam.nameAr : match.awayTeam.nameEn;

  const kickoffTime = new Date(match.kickoffAt).toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={`group relative rounded-xl border border-border/70 bg-bg/60 hover:bg-cardHover hover:border-primary/40 transition-all ${
        flashing ? 'animate-goal-flash' : ''
      }`}
    >
      <div className="flex items-center gap-2 px-3 py-3">
        {dragHandleProps && (
          <button
            type="button"
            {...dragHandleProps}
            className="cursor-grab active:cursor-grabbing text-muted/50 hover:text-ink p-0.5 shrink-0"
            title={lang === 'ar' ? 'اسحب لترتيب المباراة' : 'Drag to reorder match'}
          >
            <i className="fa-solid fa-grip-vertical text-xs" />
          </button>
        )}

        <Link to={`/matches/${match._id}`} className="flex-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 min-w-0">
          {/* Home Team */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5 min-w-0">
            <span className="text-xs sm:text-sm font-bold text-ink truncate text-end">{homeName}</span>
            <LogoImage src={match.homeTeam.logoUrl} alt={homeName} size={26} />
          </div>

          {/* Center Score / Live MM:SS Clock / Spoiler Mask */}
          <div className="flex flex-col items-center justify-center min-w-[92px]">
            {isScoreHidden ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  revealMatch(match._id);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-live/15 border border-live/40 text-live text-[11px] font-bold hover:bg-live/25 transition-colors"
              >
                <i className="fa-solid fa-eye-slash text-xs" />
                <span>{lang === 'ar' ? 'إظهار' : 'Reveal'}</span>
              </button>
            ) : match.status === 'SCHEDULED' ? (
              <span className="px-2.5 py-1 rounded-lg bg-card border border-border text-xs font-bold tabular-nums text-ink">
                {kickoffTime}
              </span>
            ) : (
              <div className="flex flex-col items-center">
                <div
                  className={`px-3 py-1 rounded-lg text-sm sm:text-base font-extrabold tabular-nums tracking-wide ${
                    match.status === 'LIVE'
                      ? 'bg-live/15 text-live border border-live/40'
                      : 'bg-card border border-border text-ink'
                  }`}
                >
                  {match.homeTeam.score} - {match.awayTeam.score}
                </div>
                <div className="mt-1 text-[10px] font-extrabold uppercase tabular-nums flex items-center gap-1">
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
                    <span className="text-muted">
                      {match.status === 'HT' ? t('app.ht') : t('app.ft')}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Away Team */}
          <div className="flex items-center justify-start gap-2 sm:gap-2.5 min-w-0">
            <LogoImage src={match.awayTeam.logoUrl} alt={awayName} size={26} />
            <span className="text-xs sm:text-sm font-bold text-ink truncate text-start">{awayName}</span>
          </div>
        </Link>

        {/* Right indicators: MOTM */}
        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          {!isScoreHidden && match.status === 'FT' && match.manOfTheMatch && (
            <span className="inline-flex items-center gap-1" title="Man of the Match">
              <i className="fa-solid fa-award text-live text-xs" />
              <RatingBadge rating={match.manOfTheMatch.rating} size="xs" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
