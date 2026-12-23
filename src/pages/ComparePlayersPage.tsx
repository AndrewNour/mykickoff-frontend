import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  Legend,
  Tooltip,
} from 'recharts';
import { api } from '../services/api';
import { usePrefsStore } from '../store/usePrefsStore';
import { LogoImage } from '../components/common/LogoImage';
import { RatingBadge } from '../components/match/RatingBadge';
import { PlayerProfileSkeleton, SearchDropdownSkeleton } from '../components/common/Skeletons';

const PlayerSearchPicker: React.FC<{
  label: string;
  selectedName: string;
  selectedPhoto?: string;
  accentClass: string;
  season: string;
  seasons: string[];
  onSeasonChange: (s: string) => void;
  onSelectPlayer: (p: { _id: string; name: string; photoUrl?: string }) => void;
}> = ({
  label,
  selectedName,
  selectedPhoto,
  accentClass,
  season,
  seasons,
  onSeasonChange,
  onSelectPlayer,
}) => {
  const { lang } = usePrefsStore();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/search', { params: { q: trimmed } });
        setResults(data.players || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div ref={ref} className={`rounded-2xl border-2 ${accentClass} bg-card p-4 space-y-3 relative`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-muted">{label}</span>
        {selectedName && (
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
            <LogoImage src={selectedPhoto} alt={selectedName} size={20} rounded />
            <span className="truncate max-w-[140px]">{selectedName}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <i className="fa-solid fa-magnifying-glass text-muted text-xs absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            placeholder={
              selectedName
                ? `${lang === 'ar' ? 'ابحث لتغيير' : 'Search to change'} (${selectedName})...`
                : lang === 'ar'
                ? 'ابحث عن أي لاعب في العالم...'
                : 'Search any player worldwide...'
            }
            className="w-full ps-9 pe-8 py-2 rounded-xl bg-bg border border-border text-sm text-ink placeholder:text-muted focus:outline-none focus:border-primary"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
            >
              <i className="fa-solid fa-xmark text-sm" />
            </button>
          )}

          {open && query.trim().length > 0 && (
            <div className="absolute top-full mt-1.5 start-0 end-0 z-40 rounded-2xl border border-border bg-card shadow-2xl max-h-64 overflow-y-auto">
              {loading ? (
                <SearchDropdownSkeleton />
              ) : !results.length ? (
                <div className="p-4 text-center text-xs text-muted">
                  {lang === 'ar' ? 'لا يوجد لاعب بهذا الاسم' : 'No matching players'}
                </div>
              ) : (
                <div className="p-1.5 space-y-1">
                  {results.map((pl) => {
                    const pName = lang === 'ar' ? pl.fullNameAr : pl.fullNameEn;
                    return (
                      <button
                        key={pl._id}
                        type="button"
                        onClick={() => {
                          onSelectPlayer({ _id: pl._id, name: pName, photoUrl: pl.photoUrl });
                          setQuery('');
                          setOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-cardHover text-start transition-colors"
                      >
                        <LogoImage src={pl.photoUrl} alt={pName} size={30} rounded />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-ink truncate">{pName}</div>
                          <div className="text-[10px] text-muted truncate">
                            {pl.position} {pl.currentTeamId ? `• ${lang === 'ar' ? pl.currentTeamId.nameAr : pl.currentTeamId.nameEn}` : ''}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <select
          value={season}
          onChange={(e) => onSeasonChange(e.target.value)}
          className="px-3 py-2 rounded-xl bg-bg border border-border text-sm font-extrabold tabular-nums text-ink shrink-0"
        >
          {seasons.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export const ComparePlayersPage: React.FC = () => {
  const { lang } = usePrefsStore();
  const [searchParams] = useSearchParams();

  const { data: playersList } = useQuery({
    queryKey: ['players-seed-defaults'],
    queryFn: async () => (await api.get('/players')).data,
  });

  const defaultPlayers = playersList?.players || [];
  const [p1, setP1] = useState(searchParams.get('p1') || '');
  const [p2, setP2] = useState(searchParams.get('p2') || '');
  const [season1, setSeason1] = useState('');
  const [season2, setSeason2] = useState('');

  useEffect(() => {
    if (defaultPlayers.length >= 2) {
      if (!p1) setP1(defaultPlayers[0]._id);
      if (!p2) setP2(defaultPlayers[1]._id);
    }
  }, [defaultPlayers, p1, p2]);

  const { data: compData, isLoading } = useQuery({
    queryKey: ['compare', p1, p2, season1, season2],
    queryFn: async () =>
      (
        await api.get('/players/compare', {
          params: {
            p1,
            p2,
            ...(season1 ? { season1 } : {}),
            ...(season2 ? { season2 } : {}),
          },
        })
      ).data,
    enabled: Boolean(p1 && p2),
  });

  const c1 = compData?.comparison?.player1;
  const c2 = compData?.comparison?.player2;
  const s1 = c1?.selectedSeasonStats;
  const s2 = c2?.selectedSeasonStats;

  const seasons1 = c1?.availableSeasons?.length ? c1.availableSeasons : ['2026/27', '2025/26', '2024/25', '2023/24'];
  const seasons2 = c2?.availableSeasons?.length ? c2.availableSeasons : ['2026/27', '2025/26', '2024/25', '2023/24'];

  const metrics =
    s1 && s2
      ? [
          { label: lang === 'ar' ? 'الأهداف' : 'Goals', v1: s1.goals, v2: s2.goals },
          { label: lang === 'ar' ? 'الصناعات' : 'Assists', v1: s1.assists, v2: s2.assists },
          { label: lang === 'ar' ? 'متوسط التقييم' : 'Avg Rating', v1: s1.ratingAvg, v2: s2.ratingAvg },
          { label: lang === 'ar' ? 'المباريات' : 'Appearances', v1: s1.appearances, v2: s2.appearances },
          { label: lang === 'ar' ? 'الدقائق' : 'Minutes', v1: s1.minutes, v2: s2.minutes },
          {
            label: lang === 'ar' ? 'القيمة السوقية (€M)' : 'Market Value (€M)',
            v1: Math.round((c1.marketValue?.amountEur || 0) / 1e6),
            v2: Math.round((c2.marketValue?.amountEur || 0) / 1e6),
          },
          { label: lang === 'ar' ? 'مرات رجل المباراة' : 'MOTM Awards', v1: s1.motmCount, v2: s2.motmCount },
          { label: lang === 'ar' ? 'البطاقات الصفراء' : 'Yellow Cards', v1: s1.yellowCards, v2: s2.yellowCards },
        ]
      : [];

  const radarData =
    s1 && s2
      ? [
          { stat: lang === 'ar' ? 'الأهداف' : 'Goals', A: Math.min(100, s1.goals * 4), B: Math.min(100, s2.goals * 4) },
          { stat: lang === 'ar' ? 'الصناعات' : 'Assists', A: Math.min(100, s1.assists * 5), B: Math.min(100, s2.assists * 5) },
          { stat: lang === 'ar' ? 'التقييم' : 'Rating', A: Math.round(s1.ratingAvg * 10), B: Math.round(s2.ratingAvg * 10) },
          { stat: lang === 'ar' ? 'الدقائق' : 'Minutes', A: Math.min(100, Math.round((s1.minutes / 3400) * 100)), B: Math.min(100, Math.round((s2.minutes / 3400) * 100)) },
          { stat: lang === 'ar' ? 'القيمة' : 'Value', A: Math.min(100, Math.round(((c1.marketValue?.amountEur || 0) / 2e8) * 100)), B: Math.min(100, Math.round(((c2.marketValue?.amountEur || 0) / 2e8) * 100)) },
          { stat: 'MOTM', A: Math.min(100, s1.motmCount * 8), B: Math.min(100, s2.motmCount * 8) },
        ]
      : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
          <i className="fa-solid fa-scale-balanced text-xl" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-ink">
            {lang === 'ar' ? 'مقارنة اللاعبين (Head-to-Head)' : 'Head-to-Head Player Comparison'}
          </h1>
          <p className="text-xs text-muted">
            {lang === 'ar'
              ? 'ابحث عن أي لاعبين في العالم وقارن أرقامهما في الموسم الحالي 2026/27 أو في أي موسم طوال مسيرتهما'
              : 'Search any two players worldwide and compare across 2026/27 or any season in their career'}
          </p>
        </div>
      </div>

      {/* Searchable Player Pickers + Full Career Seasons Dropdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PlayerSearchPicker
          label={lang === 'ar' ? 'اللاعب الأول' : 'Player 1'}
          selectedName={c1 ? (lang === 'ar' ? c1.fullNameAr : c1.fullNameEn) : ''}
          selectedPhoto={c1?.photoUrl}
          accentClass="border-primary"
          season={season1 || s1?.season || seasons1[0]}
          seasons={seasons1}
          onSeasonChange={setSeason1}
          onSelectPlayer={(pl) => {
            setP1(pl._id);
            setSeason1('');
          }}
        />
        <PlayerSearchPicker
          label={lang === 'ar' ? 'اللاعب الثاني' : 'Player 2'}
          selectedName={c2 ? (lang === 'ar' ? c2.fullNameAr : c2.fullNameEn) : ''}
          selectedPhoto={c2?.photoUrl}
          accentClass="border-live"
          season={season2 || s2?.season || seasons2[0]}
          seasons={seasons2}
          onSeasonChange={setSeason2}
          onSelectPlayer={(pl) => {
            setP2(pl._id);
            setSeason2('');
          }}
        />
      </div>

      {isLoading || !c1 || !c2 ? (
        <PlayerProfileSkeleton />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <Link to={`/players/${c1._id}`} className="flex items-center gap-2 hover:text-primary">
                <LogoImage src={c1.photoUrl} alt={c1.fullNameEn} size={46} rounded />
                <div>
                  <div className="text-sm font-extrabold text-primary">
                    {lang === 'ar' ? c1.fullNameAr : c1.fullNameEn}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <RatingBadge rating={s1?.ratingAvg} size="xs" />
                    <span className="text-[10px] text-muted tabular-nums">{s1?.season}</span>
                  </div>
                </div>
              </Link>
              <span className="text-xs font-black text-muted">VS</span>
              <Link to={`/players/${c2._id}`} className="flex items-center gap-2 hover:text-live text-end">
                <div>
                  <div className="text-sm font-extrabold text-live">
                    {lang === 'ar' ? c2.fullNameAr : c2.fullNameEn}
                  </div>
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                    <span className="text-[10px] text-muted tabular-nums">{s2?.season}</span>
                    <RatingBadge rating={s2?.ratingAvg} size="xs" />
                  </div>
                </div>
                <LogoImage src={c2.photoUrl} alt={c2.fullNameEn} size={46} rounded />
              </Link>
            </div>

            <div className="h-72 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#263042" />
                  <PolarAngleAxis dataKey="stat" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Radar name={lang === 'ar' ? c1.fullNameAr : c1.fullNameEn} dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.35} />
                  <Radar name={lang === 'ar' ? c2.fullNameAr : c2.fullNameEn} dataKey="B" stroke="#84cc16" fill="#84cc16" fillOpacity={0.35} />
                  <Legend />
                  <Tooltip contentStyle={{ backgroundColor: '#0b0e14', border: '1px solid #263042', borderRadius: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-extrabold text-ink">
              {lang === 'ar' ? 'المقارنة الرقمية التفصيلية' : 'Metric Breakdown'}
            </h2>
            <div className="space-y-3.5 tabular-nums">
              {metrics.map((m) => {
                const max = Math.max(0.1, m.v1 + m.v2);
                const p1Win = m.v1 > m.v2;
                const p2Win = m.v2 > m.v1;
                return (
                  <div key={m.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className={p1Win ? 'text-primary text-sm' : 'text-muted'}>{m.v1}</span>
                      <span className="text-ink font-semibold">{m.label}</span>
                      <span className={p2Win ? 'text-live text-sm' : 'text-muted'}>{m.v2}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-bg overflow-hidden flex border border-border/60">
                      <div className="bg-primary h-full transition-all" style={{ width: `${(m.v1 / max) * 100}%` }} />
                      <div className="bg-live h-full transition-all" style={{ width: `${(m.v2 / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
