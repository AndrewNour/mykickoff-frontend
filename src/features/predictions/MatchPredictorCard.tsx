import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MatchItem } from '../../types/match';
import { usePrefsStore } from '../../store/usePrefsStore';
import { useAuthStore } from '../../store/useAuthStore';
import { api } from '../../services/api';

export const MatchPredictorCard: React.FC<{ match: MatchItem }> = ({ match }) => {
  const { t } = useTranslation();
  const { lang } = usePrefsStore();
  const { user } = useAuthStore();

  const isLocked = match.status !== 'SCHEDULED';

  const [votes, setVotes] = useState(match.crowdVotes || { home: 1, draw: 1, away: 1 });
  const [voted, setVoted] = useState<'home' | 'draw' | 'away' | null>(null);
  const [homeScore, setHomeScore] = useState(2);
  const [awayScore, setAwayScore] = useState(1);
  const [savedMsg, setSavedMsg] = useState('');

  const homeName = lang === 'ar' ? match.homeTeam.nameAr : match.homeTeam.nameEn;
  const awayName = lang === 'ar' ? match.awayTeam.nameAr : match.awayTeam.nameEn;

  const totalVotes = Math.max(1, votes.home + votes.draw + votes.away);
  const crowdHomePct = Math.round((votes.home / totalVotes) * 100);
  const crowdDrawPct = Math.round((votes.draw / totalVotes) * 100);
  const crowdAwayPct = Math.max(0, 100 - crowdHomePct - crowdDrawPct);

  const handleCrowdVote = async (choice: 'home' | 'draw' | 'away') => {
    if (isLocked) return;
    setVoted(choice);
    try {
      const { data } = await api.post(`/matches/${match._id}/vote`, { choice });
      if (data.crowdVotes) setVotes(data.crowdVotes);
    } catch {
      setVotes((v) => ({ ...v, [choice]: v[choice] + 1 }));
    }
  };

  const handleExactPrediction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    try {
      await api.post('/predictions', {
        matchId: match._id,
        predictedHomeScore: homeScore,
        predictedAwayScore: awayScore,
      });
      setSavedMsg(
        lang === 'ar'
          ? 'تم حفظ توقعك بنجاح! تُحتسب النقاط فور نهاية اللقاء (+3 للنتيجة الدقيقة • +1 للفائز • 0 للخطأ).'
          : 'Prediction saved! Points are awarded at full time (+3 Exact • +1 Outcome • 0 Wrong).'
      );
    } catch (err: any) {
      setSavedMsg(err.response?.data?.error || (lang === 'ar' ? 'تعذر الحفظ' : 'Unable to save'));
    }
  };

  return (
    <div className="max-w-2xl mx-auto rounded-2xl border border-border bg-card p-6 space-y-6">
      {/* Official Scoring Rules Card */}
      <div className="rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/10 via-bg to-live/10 p-4 space-y-3">
        <div className="text-xs font-black text-ink flex items-center gap-2">
          <i className="fa-solid fa-star text-amber-400" />
          <span>{lang === 'ar' ? 'نظام احتساب نقاط التوقعات' : 'How Prediction Points Work'}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl bg-card border border-live/40 p-3 flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-live/15 text-live font-black text-sm flex items-center justify-center shrink-0 tabular-nums">
              +3
            </span>
            <div>
              <div className="font-extrabold text-ink">{lang === 'ar' ? 'النتيجة الصحيحة' : 'Exact Score'}</div>
              <div className="text-[10px] text-muted">{lang === 'ar' ? 'توقع الأهداف بالضبط' : 'Exact match scoreline'}</div>
            </div>
          </div>
          <div className="rounded-xl bg-card border border-primary/40 p-3 flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-primary/15 text-primary font-black text-sm flex items-center justify-center shrink-0 tabular-nums">
              +1
            </span>
            <div>
              <div className="font-extrabold text-ink">{lang === 'ar' ? 'الفائز أو التعادل' : 'Correct Winner'}</div>
              <div className="text-[10px] text-muted">{lang === 'ar' ? 'الفائز صح بنتيجة مختلفة' : 'Right outcome only'}</div>
            </div>
          </div>
          <div className="rounded-xl bg-card border border-border p-3 flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-red-500/15 text-red-400 font-black text-sm flex items-center justify-center shrink-0 tabular-nums">
              0
            </span>
            <div>
              <div className="font-extrabold text-ink">{lang === 'ar' ? 'توقع خاطئ' : 'Wrong Pick'}</div>
              <div className="text-[10px] text-muted">{lang === 'ar' ? 'لا توجد نقاط' : 'No points awarded'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Win Probability */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
            <i className="fa-solid fa-wand-magic-sparkles text-primary" />
            {t('match.aiPrediction')}
          </h3>
          <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-primary/15 text-primary tabular-nums">
            {lang === 'ar' ? 'النتيجة المقترحة' : 'AI Score'}: {match.aiPrediction?.suggestedScore}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold tabular-nums">
            <span className="text-primary">{homeName} {match.aiPrediction.homeWin}%</span>
            <span className="text-muted">{lang === 'ar' ? 'تعادل' : 'Draw'} {match.aiPrediction.draw}%</span>
            <span className="text-live">{awayName} {match.aiPrediction.awayWin}%</span>
          </div>
          <div className="h-3 rounded-full bg-bg overflow-hidden flex border border-border">
            <div className="bg-primary h-full transition-all" style={{ width: `${match.aiPrediction.homeWin}%` }} />
            <div className="bg-slate-500 h-full transition-all" style={{ width: `${match.aiPrediction.draw}%` }} />
            <div className="bg-live h-full transition-all" style={{ width: `${match.aiPrediction.awayWin}%` }} />
          </div>
        </div>

        {(lang === 'ar' ? match.aiPrediction.factorsAr : match.aiPrediction.factorsEn)?.length > 0 && (
          <ul className="space-y-1 text-xs text-muted bg-bg p-3 rounded-xl border border-border/60">
            {(lang === 'ar' ? match.aiPrediction.factorsAr : match.aiPrediction.factorsEn).map((f, i) => (
              <li key={i} className="flex items-start gap-2">
                <i className="fa-solid fa-circle-dot text-live text-[9px] mt-1" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Lock Banner if Match Has Started */}
      {isLocked && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 flex items-center gap-3 text-xs font-bold text-amber-600 dark:text-amber-400">
          <i className="fa-solid fa-lock text-base shrink-0" />
          <span>
            {lang === 'ar'
              ? 'تم إغلاق باب التوقعات لهذه المباراة لأن المباراة قد بدأت أو انتهت بالفعل.'
              : 'Predictions are locked because this match has already kicked off or finished.'}
          </span>
        </div>
      )}

      {/* Crowd Predictions */}
      <div className="space-y-3 pt-4 border-t border-border/70">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
            <i className="fa-solid fa-users text-live" />
            {t('match.crowdPrediction')}
          </h3>
          <span className="text-xs text-muted tabular-nums">
            {totalVotes.toLocaleString()} {lang === 'ar' ? 'صوت' : 'votes'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {(
            [
              { key: 'home', label: homeName, pct: crowdHomePct },
              { key: 'draw', label: lang === 'ar' ? 'تعادل' : 'Draw', pct: crowdDrawPct },
              { key: 'away', label: awayName, pct: crowdAwayPct },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              disabled={isLocked}
              onClick={() => handleCrowdVote(opt.key)}
              className={`p-3 rounded-xl border text-center transition-all ${
                voted === opt.key
                  ? 'border-live bg-live/15 text-live'
                  : 'border-border bg-bg hover:bg-cardHover text-ink'
              } disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              <div className="text-xs font-bold truncate">{opt.label}</div>
              <div className="text-base font-black tabular-nums mt-0.5">{opt.pct}%</div>
            </button>
          ))}
        </div>
      </div>

      {/* Over / Under 2.5 Goals Poll (365Scores Crowd Poll / ESPN Market Line!) */}
      {match.overUnderPoll && (
        <div className="space-y-2.5 pt-4 border-t border-border/70">
          <div className="flex items-center justify-between text-xs">
            <h4 className="font-extrabold text-ink flex items-center gap-2">
              <i className="fa-solid fa-futbol text-primary" />
              <span>{lang === 'ar' ? match.overUnderPoll.titleAr : match.overUnderPoll.titleEn}</span>
            </h4>
            {match.overUnderPoll.totalVotes > 0 && (
              <span className="text-muted tabular-nums">
                {match.overUnderPoll.totalVotes.toLocaleString()} {lang === 'ar' ? 'صوت' : 'votes'}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-center tabular-nums">
            <div className="p-3 rounded-xl bg-live/10 border border-live/30">
              <div className="text-[11px] font-bold text-muted">{lang === 'ar' ? 'أكثر من 2.5 هدف' : 'Over 2.5 Goals'}</div>
              <div className="text-lg font-black text-live">{match.overUnderPoll.overPct}%</div>
            </div>
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/30">
              <div className="text-[11px] font-bold text-muted">{lang === 'ar' ? 'أقل من 2.5 هدف' : 'Under 2.5 Goals'}</div>
              <div className="text-lg font-black text-primary">{match.overUnderPoll.underPct}%</div>
            </div>
          </div>
          <div className="h-2.5 rounded-full bg-bg overflow-hidden flex border border-border">
            <div className="bg-live h-full" style={{ width: `${match.overUnderPoll.overPct}%` }} />
            <div className="bg-primary h-full" style={{ width: `${match.overUnderPoll.underPct}%` }} />
          </div>
        </div>
      )}

      {/* Exact Score Prediction Form (ONLY active before kickoff!) */}
      {!isLocked && (
        <div className="pt-4 border-t border-border/70 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted flex items-center gap-2">
            <i className="fa-solid fa-bullseye text-live" />
            <span>{t('match.yourPrediction')}</span>
          </h4>
          {user ? (
            <form onSubmit={handleExactPrediction} className="space-y-3">
              <div className="flex items-center justify-center gap-4">
                <div className="text-center">
                  <div className="text-xs font-bold text-muted mb-1 truncate max-w-[110px]">{homeName}</div>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    value={homeScore}
                    onChange={(e) => setHomeScore(Number(e.target.value))}
                    className="w-16 text-center py-2 rounded-xl bg-bg border border-border text-lg font-extrabold tabular-nums text-ink"
                  />
                </div>
                <span className="text-xl font-bold text-muted mt-5">-</span>
                <div className="text-center">
                  <div className="text-xs font-bold text-muted mb-1 truncate max-w-[110px]">{awayName}</div>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    value={awayScore}
                    onChange={(e) => setAwayScore(Number(e.target.value))}
                    className="w-16 text-center py-2 rounded-xl bg-bg border border-border text-lg font-extrabold tabular-nums text-ink"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-live hover:opacity-90 text-[#0b0e14] text-sm font-extrabold transition-opacity inline-flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-paper-plane text-xs" />
                <span>{t('match.submitPrediction')}</span>
              </button>
              {savedMsg && (
                <p className="text-xs font-bold text-live flex items-center justify-center gap-1.5 text-center">
                  <i className="fa-solid fa-circle-check" /> {savedMsg}
                </p>
              )}
            </form>
          ) : (
            <Link
              to="/auth"
              className="block w-full text-center py-2.5 rounded-xl border border-primary/40 bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20"
            >
              {t('match.loginToPredict')}
            </Link>
          )}
        </div>
      )}
    </div>
  );
};
