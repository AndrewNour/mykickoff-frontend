import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MatchItem } from '../../types/match';
import { usePrefsStore } from '../../store/usePrefsStore';
import { LogoImage } from '../common/LogoImage';
import { RatingBadge } from './RatingBadge';

export const MotmCard: React.FC<{ match: MatchItem }> = ({ match }) => {
  const { t } = useTranslation();
  const { lang, spoilerFree, revealedMatches } = usePrefsStore();

  const motm = match.manOfTheMatch;
  if (!motm) return null;

  const hidden = spoilerFree && !revealedMatches.includes(match._id);
  const name = lang === 'ar' ? motm.playerNameAr : motm.playerNameEn;

  const content = (
    <div className="rounded-2xl border border-border bg-card p-5 text-center relative overflow-hidden hover:border-live/50 transition-all">
      <div className="absolute top-3 end-3">
        <RatingBadge rating={motm.rating} size="md" isMotm />
      </div>

      <div className="flex flex-col items-center pt-2">
        <div className="p-1 rounded-full bg-gradient-to-tr from-primary to-live mb-3">
          <LogoImage src={motm.photoUrl} alt={name} size={74} rounded className="border-2 border-card" />
        </div>
        <h3 className="text-base font-extrabold text-ink">{name}</h3>
        <p className="text-xs text-muted mt-0.5">
          {lang === 'ar' ? match.homeTeam.nameAr : match.homeTeam.nameEn} vs{' '}
          {lang === 'ar' ? match.awayTeam.nameAr : match.awayTeam.nameEn}
        </p>

        {hidden ? (
          <div className="mt-4 py-3 px-4 rounded-xl bg-bg text-xs text-muted border border-border w-full">
            {t('spoiler.active')}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-4 gap-2 w-full pt-3 border-t border-border/70 tabular-nums">
            <div>
              <div className="text-sm font-extrabold text-ink">{motm.goals}</div>
              <div className="text-[10px] text-muted">{lang === 'ar' ? 'أهداف' : 'Goal'}</div>
            </div>
            <div>
              <div className="text-sm font-extrabold text-ink">{motm.assists}</div>
              <div className="text-[10px] text-muted">{lang === 'ar' ? 'صناعة' : 'Assist'}</div>
            </div>
            <div>
              <div className="text-sm font-extrabold text-ink">{motm.keyPasses}</div>
              <div className="text-[10px] text-muted">{lang === 'ar' ? 'مفتاحية' : 'Key Pass'}</div>
            </div>
            <div>
              <div className="text-sm font-extrabold text-ink">{motm.dribbles}</div>
              <div className="text-[10px] text-muted">{lang === 'ar' ? 'مراوغات' : 'Dribbles'}</div>
            </div>
          </div>
        )}

        <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-live/15 text-live text-[11px] font-extrabold uppercase tracking-wider">
          <i className="fa-solid fa-award text-xs" />
          <span>{t('home.motmSpotlight')}</span>
        </div>
      </div>
    </div>
  );

  return motm.playerId ? <Link to={`/players/${motm.playerId}`}>{content}</Link> : content;
};
