import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { X, Tv, Award, Shuffle, Bell } from 'lucide-react';
import { getSocket } from '../../services/socket';
import { usePrefsStore } from '../../store/usePrefsStore';

interface ToastItem {
  id: string;
  kind: 'GOAL' | 'VAR' | 'MOTM' | 'LINEUP' | 'DRAW';
  title: string;
  subtitle: string;
  matchId?: string;
}

export const GoalAlertToast: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { lang, spoilerFree, notifications } = usePrefsStore();

  useEffect(() => {
    const socket = getSocket();

    const pushToast = (item: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [{ ...item, id }, ...prev].slice(0, 3));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6500);
    };

    const onGoal = (payload: any) => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      if (payload.matchId) {
        queryClient.invalidateQueries({ queryKey: ['match', payload.matchId] });
      }
      if (!notifications.goals || spoilerFree) return;
      const home = lang === 'ar' ? payload.homeTeam?.nameAr : payload.homeTeam?.nameEn;
      const away = lang === 'ar' ? payload.awayTeam?.nameAr : payload.awayTeam?.nameEn;
      const scorer = lang === 'ar' ? payload.scorerAr : payload.scorerEn;
      pushToast({
        kind: 'GOAL',
        title: `⚽ ${lang === 'ar' ? 'هدف مباشر!' : 'GOAL!'} ${home} ${payload.homeTeam?.score} - ${payload.awayTeam?.score} ${away}`,
        subtitle: `${scorer} (${payload.minute}')`,
        matchId: payload.matchId,
      });
    };

    const onScoreUpdated = (payload: any) => {
      queryClient.setQueriesData({ queryKey: ['matches'] }, (old: any) => {
        if (!old?.matches) return old;
        return {
          ...old,
          matches: old.matches.map((m: any) =>
            m._id === payload.matchId
              ? {
                  ...m,
                  minute: payload.minute,
                  status: payload.status,
                  homeTeam: { ...m.homeTeam, score: payload.homeScore },
                  awayTeam: { ...m.awayTeam, score: payload.awayScore },
                  aiPrediction: payload.aiPrediction || m.aiPrediction,
                }
              : m
          ),
        };
      });
      if (payload.matchId) {
        queryClient.setQueryData(['match', payload.matchId], (old: any) => {
          if (!old?.match) return old;
          return {
            ...old,
            match: {
              ...old.match,
              minute: payload.minute,
              status: payload.status,
              homeTeam: { ...old.match.homeTeam, score: payload.homeScore },
              awayTeam: { ...old.match.awayTeam, score: payload.awayScore },
              aiPrediction: payload.aiPrediction || old.match.aiPrediction,
            },
          };
        });
      }
    };

    const onMomentumTick = (payload: any) => {
      if (!payload.matchId) return;
      queryClient.setQueryData(['match', payload.matchId], (old: any) => {
        if (!old?.match) return old;
        return {
          ...old,
          match: {
            ...old.match,
            momentum: payload.momentum || [...(old.match.momentum || []), payload.tick],
          },
        };
      });
    };

    const onVar = (payload: any) => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      if (payload.matchId) queryClient.invalidateQueries({ queryKey: ['match', payload.matchId] });
      if (!notifications.var || spoilerFree) return;
      pushToast({
        kind: 'VAR',
        title: `📺 VAR — ${lang === 'ar' ? payload.varEvent?.decisionAr : payload.varEvent?.decisionEn}`,
        subtitle: lang === 'ar' ? payload.varEvent?.reasonAr : payload.varEvent?.reasonEn,
        matchId: payload.matchId,
      });
    };

    const onLineup = (payload: any) => {
      if (payload.matchId) queryClient.invalidateQueries({ queryKey: ['match', payload.matchId] });
      if (!notifications.lineups) return;
      const home = lang === 'ar' ? payload.homeTeam?.nameAr : payload.homeTeam?.nameEn;
      const away = lang === 'ar' ? payload.awayTeam?.nameAr : payload.awayTeam?.nameEn;
      pushToast({
        kind: 'LINEUP',
        title: lang === 'ar' ? 'تم إعلان التشكيلة الرسمية!' : 'Official Lineups Released!',
        subtitle: `${home} vs ${away}`,
        matchId: payload.matchId,
      });
    };

    const onMotm = (payload: any) => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      if (payload.matchId) queryClient.invalidateQueries({ queryKey: ['match', payload.matchId] });
      if (!notifications.fullTime || spoilerFree) return;
      const name = lang === 'ar' ? payload.manOfTheMatch?.playerNameAr : payload.manOfTheMatch?.playerNameEn;
      pushToast({
        kind: 'MOTM',
        title: `★ ${lang === 'ar' ? 'رجل المباراة' : 'Man of the Match'}: ${name}`,
        subtitle: `${lang === 'ar' ? 'التقييم' : 'Rating'}: ${payload.manOfTheMatch?.rating?.toFixed(1)}`,
        matchId: payload.matchId,
      });
    };

    const onDraw = (payload: any) => {
      queryClient.invalidateQueries({ queryKey: ['draws'] });
      pushToast({
        kind: 'DRAW',
        title: lang === 'ar' ? 'سحب جديد في القرعة الحية!' : 'Live Draw Tie Revealed!',
        subtitle: lang === 'ar' ? payload.feedItem?.messageAr : payload.feedItem?.messageEn,
      });
    };

    socket.on('match:goal_alert', onGoal);
    socket.on('match:score_updated', onScoreUpdated);
    socket.on('match:momentum_tick', onMomentumTick);
    socket.on('match:var_event', onVar);
    socket.on('match:lineup_announced', onLineup);
    socket.on('match:motm_announced', onMotm);
    socket.on('draw:tie_revealed', onDraw);

    return () => {
      socket.off('match:goal_alert', onGoal);
      socket.off('match:score_updated', onScoreUpdated);
      socket.off('match:momentum_tick', onMomentumTick);
      socket.off('match:var_event', onVar);
      socket.off('match:lineup_announced', onLineup);
      socket.off('match:motm_announced', onMotm);
      socket.off('draw:tie_revealed', onDraw);
    };
  }, [lang, spoilerFree, notifications, queryClient]);

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-5 end-4 z-[70] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => toast.matchId && navigate(`/matches/${toast.matchId}`)}
          className={`pointer-events-auto cursor-pointer rounded-2xl border p-3.5 shadow-2xl backdrop-blur-md flex items-start gap-3 transition-all ${
            toast.kind === 'GOAL'
              ? 'bg-[#0b0e14]/95 border-live text-white shadow-[0_0_24px_rgba(132,204,22,0.35)]'
              : toast.kind === 'VAR'
              ? 'bg-[#0b0e14]/95 border-amber-400 text-white'
              : 'bg-card/95 border-primary text-ink'
          }`}
        >
          <div className="shrink-0 mt-0.5">
            {toast.kind === 'GOAL' && <span className="text-lg">⚽</span>}
            {toast.kind === 'VAR' && <Tv className="w-5 h-5 text-amber-400" />}
            {toast.kind === 'MOTM' && <Award className="w-5 h-5 text-live" />}
            {toast.kind === 'DRAW' && <Shuffle className="w-5 h-5 text-primary" />}
            {toast.kind === 'LINEUP' && <Bell className="w-5 h-5 text-primary" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-extrabold leading-snug">{toast.title}</div>
            <div className="text-xs opacity-85 mt-0.5 leading-relaxed">{toast.subtitle}</div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setToasts((prev) => prev.filter((t) => t.id !== toast.id));
            }}
            className="opacity-70 hover:opacity-100 p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
