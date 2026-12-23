import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { usePrefsStore } from '../store/usePrefsStore';
import { useAuthStore } from '../store/useAuthStore';
import { LeagueSkeleton } from '../components/common/Skeletons';

export const PrivateLeaguesPage: React.FC = () => {
  const { lang } = usePrefsStore();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [feedback, setFeedback] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  const { data: lbData, isLoading: loadingLb } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => (await api.get('/predictions/leaderboard')).data,
  });

  const { data: plData, isLoading: loadingPl } = useQuery({
    queryKey: ['private-leagues', user?.id],
    queryFn: async () => (await api.get('/predictions/private-leagues')).data,
  });

  if (loadingLb || loadingPl) return <LeagueSkeleton />;

  const leaderboard = lbData?.leaderboard || [];
  const privateLeagues = plData?.privateLeagues || [];

  const createLeague = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const { data } = await api.post('/predictions/private-leagues', {
        name: newName,
        description: newDesc,
      });
      setNewName('');
      setNewDesc('');
      setFeedback(
        lang === 'ar'
          ? `تم إنشاء الدوري بنجاح! كود الدعوة: ${data.privateLeague.inviteCode}`
          : `League created! Invite Code: ${data.privateLeague.inviteCode}`
      );
      queryClient.invalidateQueries({ queryKey: ['private-leagues'] });
    } catch (err: any) {
      setFeedback(err.response?.data?.error || 'Error creating league');
    }
  };

  const joinLeague = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    try {
      await api.post('/predictions/private-leagues/join', { inviteCode: joinCode });
      setJoinCode('');
      setFeedback(lang === 'ar' ? 'تم الانضمام لدوري الأصدقاء بنجاح!' : 'Joined private league!');
      queryClient.invalidateQueries({ queryKey: ['private-leagues'] });
    } catch (err: any) {
      setFeedback(err.response?.data?.error || 'Invalid invite code');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 bg-gradient-to-r from-primary/15 to-live/15 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-ink flex items-center gap-2.5">
            <i className="fa-solid fa-trophy text-live text-xl" />
            <span>{lang === 'ar' ? 'دوري التوقعات الخاص والترتيب العالمي' : 'Predictions Hub & Private Leagues'}</span>
          </h1>
          <p className="text-xs text-muted mt-1">
            {lang === 'ar'
              ? 'أنشئ دوري توقعات خاص مع أصدقائك بكود دعوة أو انضم بكود MK2026 وتنافسوا طوال الموسم!'
              : 'Create a private league with friends using an invite code (or try MK2026) and climb the global table!'}
          </p>
        </div>
        {!user && (
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold"
          >
            <i className="fa-solid fa-right-to-bracket" />
            <span>{lang === 'ar' ? 'سجل الدخول للمشاركة' : 'Sign In to Play'}</span>
          </Link>
        )}
      </div>

      {/* Sleek Official Scoring Rules Banner */}
      <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm sm:text-base font-black text-ink flex items-center gap-2">
            <i className="fa-solid fa-scale-balanced text-primary" />
            <span>{lang === 'ar' ? 'نظام احتساب النقاط في التوقعات' : 'Official Prediction Scoring System'}</span>
          </h2>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-live/15 text-live">
            <i className="fa-solid fa-lock me-1" />
            {lang === 'ar' ? 'يُغلق التوقع مع صافرة البداية' : 'Locks at kickoff'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="rounded-2xl border border-live/40 bg-live/5 p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-live/20 text-live flex items-center justify-center shrink-0">
              <i className="fa-solid fa-bullseye text-xl" />
            </div>
            <div>
              <div className="text-lg font-black text-live tabular-nums">
                {lang === 'ar' ? '3 نقاط' : '3 Points'}
              </div>
              <div className="text-xs font-extrabold text-ink">
                {lang === 'ar' ? 'توقع النتيجة الصحيحة بالضبط' : 'Exact Final Score'}
              </div>
              <div className="text-[11px] text-muted mt-0.5">
                {lang === 'ar' ? 'مثال: توقعت 2-1 وانتهت المباراة 2-1' : 'e.g. Predicted 2-1 and finished 2-1'}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-primary/40 bg-primary/5 p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center shrink-0">
              <i className="fa-solid fa-check-double text-xl" />
            </div>
            <div>
              <div className="text-lg font-black text-primary tabular-nums">
                {lang === 'ar' ? 'نقطة واحدة' : '1 Point'}
              </div>
              <div className="text-xs font-extrabold text-ink">
                {lang === 'ar' ? 'توقع الفائز أو التعادل فقط' : 'Correct Winner or Draw'}
              </div>
              <div className="text-[11px] text-muted mt-0.5">
                {lang === 'ar' ? 'مثال: توقعت فوز الفريق 2-0 وفاز 3-1' : 'e.g. Picked the winner with a different score'}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-bg p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 text-red-400 flex items-center justify-center shrink-0">
              <i className="fa-solid fa-circle-xmark text-xl" />
            </div>
            <div>
              <div className="text-lg font-black text-red-400 tabular-nums">
                {lang === 'ar' ? '0 نقاط' : '0 Points'}
              </div>
              <div className="text-xs font-extrabold text-ink">
                {lang === 'ar' ? 'توقع خاطئ' : 'Incorrect Prediction'}
              </div>
              <div className="text-[11px] text-muted mt-0.5">
                {lang === 'ar' ? 'لا تُضاف أي نقاط في حال خطأ النتيجة والفائز' : 'No points awarded for wrong outcome'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-2xl bg-live/15 border border-live text-live text-xs font-bold flex items-center gap-2">
          <i className="fa-solid fa-circle-check" />
          <span>{feedback}</span>
        </div>
      )}

      {user && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <form onSubmit={createLeague} className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
              <i className="fa-solid fa-circle-plus text-live" />
              {lang === 'ar' ? 'إنشاء دوري توقعات خاص' : 'Create Private League'}
            </h2>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={lang === 'ar' ? 'اسم الدوري (مثلاً: دوري الأصدقاء)' : 'League Name'}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm text-ink"
              required
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder={lang === 'ar' ? 'وصف مختصر (اختياري)' : 'Description (optional)'}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm text-ink"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-live text-[#0b0e14] text-xs font-extrabold"
            >
              {lang === 'ar' ? 'إنشاء الدوري وتوليد الكود' : 'Create League & Generate Code'}
            </button>
          </form>

          <form onSubmit={joinLeague} className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
              <i className="fa-solid fa-key text-primary" />
              {lang === 'ar' ? 'انضم بكود دعوة' : 'Join via Invite Code'}
            </h2>
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="MK2026"
              className="w-full px-3 py-2.5 rounded-xl bg-bg border border-border text-sm font-mono uppercase tracking-widest text-ink"
              required
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-extrabold"
            >
              {lang === 'ar' ? 'انضمام الآن' : 'Join Private League'}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Global Leaderboard */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
            <i className="fa-solid fa-ranking-star text-amber-400" />
            {lang === 'ar' ? 'الترتيب العالمي للمتوقعين' : 'Global Predictions Leaderboard'}
          </h2>
          <div className="space-y-2 tabular-nums">
            {leaderboard.map((u: any) => (
              <div
                key={u.id}
                className="flex items-center justify-between p-3 rounded-xl bg-bg border border-border"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-primary/15 text-primary font-black text-xs flex items-center justify-center">
                    #{u.rank}
                  </span>
                  <span className="text-sm font-bold text-ink">{u.name}</span>
                </div>
                <span className="text-sm font-black text-live">
                  {u.points} {lang === 'ar' ? 'نقطة' : 'pts'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Private Leagues */}
        <div className="space-y-4">
          {privateLeagues.map((pl: any) => (
            <div key={pl._id} className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                    <i className="fa-solid fa-users text-primary" />
                    {pl.name}
                  </h3>
                  {pl.description && <p className="text-xs text-muted mt-0.5">{pl.description}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(pl.inviteCode);
                    setCopiedCode(pl.inviteCode);
                    setTimeout(() => setCopiedCode(''), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/15 text-primary text-xs font-mono font-extrabold"
                >
                  <i className={`fa-solid ${copiedCode === pl.inviteCode ? 'fa-check' : 'fa-copy'}`} />
                  {pl.inviteCode}
                </button>
              </div>
              <div className="space-y-1.5 tabular-nums">
                {(pl.standings || []).map((m: any, idx: number) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-bg border border-border/70 text-xs"
                  >
                    <span className="font-bold text-ink">
                      {idx + 1}. {m.name}
                    </span>
                    <span className="font-black text-live">{m.points} {lang === 'ar' ? 'نقطة' : 'pts'}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
