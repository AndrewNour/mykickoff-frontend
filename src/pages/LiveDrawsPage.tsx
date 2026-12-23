import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Shuffle, Radio, RotateCcw, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { usePrefsStore } from '../store/usePrefsStore';
import { LogoImage } from '../components/common/LogoImage';
import { CardsGridSkeleton } from '../components/common/Skeletons';

export const LiveDrawsPage: React.FC = () => {
  const { t } = useTranslation();
  const { lang } = usePrefsStore();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['draws'],
    queryFn: async () => (await api.get('/draws')).data,
  });

  if (isLoading) return <CardsGridSkeleton count={6} />;

  const draw = data?.draws?.[0];
  if (!draw) return null;

  const revealNext = async () => {
    setBusy(true);
    try {
      await api.post(`/draws/${draw._id}/reveal-next`);
      queryClient.invalidateQueries({ queryKey: ['draws'] });
    } finally {
      setBusy(false);
    }
  };

  const resetDraw = async () => {
    setBusy(true);
    try {
      await api.post(`/draws/${draw._id}/reset`);
      queryClient.invalidateQueries({ queryKey: ['draws'] });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border border-border bg-card p-6 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-primary/15 via-transparent to-live/15">
        <div className="flex items-center gap-4">
          <LogoImage src={draw.tournamentLogoUrl} alt={draw.tournamentNameEn} size={56} />
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-live/15 text-live text-[11px] font-extrabold">
                <Radio className="w-3 h-3 animate-pulse" />
                {draw.status}
              </span>
              <span className="text-xs font-bold text-muted">{draw.season}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-ink mt-1">
              {lang === 'ar' ? draw.tournamentNameAr : draw.tournamentNameEn} —{' '}
              {lang === 'ar' ? draw.stageAr : draw.stageEn}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy || draw.status === 'COMPLETED'}
            onClick={revealNext}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-live hover:opacity-90 text-[#0b0e14] text-xs font-extrabold disabled:opacity-50 transition-opacity"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t('draws.revealNext')}</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={resetDraw}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border bg-bg hover:bg-cardHover text-xs font-bold text-ink"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('draws.resetDraw')}</span>
          </button>
        </div>
      </div>

      {/* Live Draw Feed */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
          <Shuffle className="w-4 h-4 text-live" />
          {t('draws.liveFeed')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {(draw.feed || []).map((f: any, idx: number) => (
            <div
              key={idx}
              className={`p-3 rounded-xl border text-xs space-y-1 ${
                idx === 0
                  ? 'border-live bg-live/10 text-ink'
                  : 'border-border bg-bg text-ink'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-muted font-bold">
                <span className="text-live font-extrabold">#{f.tieId}</span>
                <span>{new Date(f.revealedAt).toLocaleTimeString()}</span>
              </div>
              <p className="font-bold leading-relaxed">
                {lang === 'ar' ? f.messageAr : f.messageEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Tournament Knockout Bracket (Road to the Final) */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-sm font-extrabold text-ink">{t('draws.bracket')}</h2>
        <div className="overflow-x-auto pb-3">
          <div className="grid grid-cols-4 gap-5 min-w-[920px]">
            {(draw.rounds || []).map((round: any) => (
              <div key={round.roundKey} className="space-y-3 flex flex-col justify-around">
                <div className="text-center py-2 rounded-xl bg-bg border border-border text-xs font-extrabold text-primary">
                  {lang === 'ar' ? round.titleAr : round.titleEn}
                </div>
                <div className="space-y-3 flex-1 flex flex-col justify-around">
                  {round.ties.map((tie: any) => (
                    <div
                      key={tie.tieId}
                      className={`rounded-2xl border p-3 space-y-2 transition-all ${
                        tie.revealed
                          ? 'border-primary/50 bg-bg shadow-sm'
                          : 'border-dashed border-border bg-bg/40 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold text-muted">
                        <span>{tie.tieId}</span>
                        {tie.leg1Date && <span>{tie.leg1Date} / {tie.leg2Date}</span>}
                      </div>

                      {tie.revealed ? (
                        <>
                          <div className="flex items-center gap-2">
                            <LogoImage src={tie.homeTeam?.logoUrl} alt={tie.homeTeam?.nameEn || ''} size={20} />
                            <span className="text-xs font-bold text-ink truncate">
                              {lang === 'ar' ? tie.homeTeam?.nameAr : tie.homeTeam?.nameEn}
                            </span>
                          </div>
                          <div className="border-t border-border/60" />
                          <div className="flex items-center gap-2">
                            <LogoImage src={tie.awayTeam?.logoUrl} alt={tie.awayTeam?.nameEn || ''} size={20} />
                            <span className="text-xs font-bold text-ink truncate">
                              {lang === 'ar' ? tie.awayTeam?.nameAr : tie.awayTeam?.nameEn}
                            </span>
                          </div>
                        </>
                      ) : round.roundKey === 'R16' ? (
                        <div className="py-3 text-center text-xs font-bold text-muted animate-pulse">
                          {t('draws.awaitingDraw')}
                        </div>
                      ) : (
                        <div className="space-y-1.5 text-xs text-muted font-semibold">
                          <div>{lang === 'ar' ? tie.homeTeam?.nameAr : tie.homeTeam?.nameEn}</div>
                          <div className="border-t border-border/60" />
                          <div>{lang === 'ar' ? tie.awayTeam?.nameAr : tie.awayTeam?.nameEn}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
