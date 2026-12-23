import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { api } from '../services/api';
import { usePrefsStore } from '../store/usePrefsStore';
import { LeagueItem } from '../types/league';
import { LogoImage } from '../components/common/LogoImage';
import { RatingBadge } from '../components/match/RatingBadge';
import { MatchCard } from '../components/match/MatchCard';
import { LeagueSkeleton } from '../components/common/Skeletons';

const SortableDirectoryRow: React.FC<{
  league: LeagueItem;
  isFav: boolean;
  onToggleFav: () => void;
}> = ({ league, isFav, onToggleFav }) => {
  const { lang } = usePrefsStore();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: league._id,
  });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 25 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-3.5 rounded-2xl border bg-card hover:border-primary/50 transition-all ${
        isDragging ? 'border-primary shadow-xl scale-[1.01]' : 'border-border'
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted hover:text-ink p-1.5"
        title={lang === 'ar' ? 'اسحب لتغيير الترتيب' : 'Drag to reorder'}
      >
        <i className="fa-solid fa-grip-vertical text-sm" />
      </button>

      <Link to={`/leagues/${league._id}`} className="flex items-center gap-3.5 flex-1 min-w-0 group">
        <LogoImage src={league.logoUrl} alt={league.nameEn} size={34} />
        <div className="min-w-0 flex-1">
          <div className="text-sm sm:text-base font-extrabold text-ink group-hover:text-primary transition-colors truncate">
            {lang === 'ar' ? league.nameAr : league.nameEn}
          </div>
          <div className="text-xs text-muted flex items-center gap-2">
            <span>{lang === 'ar' ? league.countryAr : league.countryEn}</span>
            <span>•</span>
            <span className="text-primary font-semibold">
              {league.type === 'CUP'
                ? lang === 'ar'
                  ? 'بطولة كأس'
                  : 'Cup'
                : lang === 'ar'
                ? 'دوري'
                : 'League'}
            </span>
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={onToggleFav}
        className="p-2 rounded-xl hover:bg-cardHover transition-colors"
        aria-label="Favorite league"
      >
        <i className={`${isFav ? 'fa-solid text-live' : 'fa-regular text-muted'} fa-star text-sm`} />
      </button>
    </div>
  );
};

export const LeaguePage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const { lang, leagueOrder, setLeagueOrder, favoriteLeagues, toggleFavoriteLeague } = usePrefsStore();
  const queryClient = useQueryClient();

  // Directory filters
  const [searchText, setSearchText] = useState('');
  const [cat, setCat] = useState<'ALL' | 'WORLD_CUPS' | 'EUROPE' | 'ARAB_AFRICA' | 'AMERICAS_ASIA'>('ALL');
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  // Single-tournament tabs & filters
  const [tab, setTab] = useState<'standings' | 'matches' | 'scorers' | 'assists' | 'details' | 'draw'>('standings');
  const [matchStatusFilter, setMatchStatusFilter] = useState<'ALL' | 'FINISHED' | 'UPCOMING'>('ALL');
  const [openRounds, setOpenRounds] = useState<Record<number, boolean>>({});
  const [expandedRecord, setExpandedRecord] = useState<'clubs' | 'scorers' | 'assists' | null>('clubs');
  const [drawBusy, setDrawBusy] = useState(false);

  const { data: leaguesData, isLoading: loadingLeagues } = useQuery({
    queryKey: ['leagues'],
    queryFn: async () => (await api.get('/leagues')).data,
  });

  const { data: leagueData, isLoading: loadingDetail } = useQuery({
    queryKey: ['league', id],
    queryFn: async () => (await api.get(`/leagues/${id}`)).data,
    enabled: Boolean(id),
  });

  const allLeagues: LeagueItem[] = leaguesData?.leagues || [];

  const orderedDirectory = useMemo(() => {
    const rankMap = new Map(leagueOrder.map((lid, i) => [lid, i]));
    const sorted = [...allLeagues].sort((a, b) => {
      const ra = rankMap.has(a._id) ? rankMap.get(a._id)! : 999 + a.priority;
      const rb = rankMap.has(b._id) ? rankMap.get(b._id)! : 999 + b.priority;
      return ra - rb;
    });
    const q = searchText.trim().toLowerCase();
    return sorted.filter((l) => {
      if (cat !== 'ALL' && l.category !== cat) return false;
      if (!q) return true;
      return (
        l.nameAr.toLowerCase().includes(q) ||
        l.nameEn.toLowerCase().includes(q) ||
        l.countryAr.toLowerCase().includes(q) ||
        l.countryEn.toLowerCase().includes(q)
      );
    });
  }, [allLeagues, leagueOrder, searchText, cat]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    // Build full ordered list first so dragging inside a category preserves ALL 48 leagues' exact order!
    const rankMap = new Map(leagueOrder.map((lid, i) => [lid, i]));
    const fullSortedIds = [...allLeagues]
      .sort((a, b) => {
        const ra = rankMap.has(a._id) ? rankMap.get(a._id)! : 999 + a.priority;
        const rb = rankMap.has(b._id) ? rankMap.get(b._id)! : 999 + b.priority;
        return ra - rb;
      })
      .map((l) => l._id);

    const oldIndex = fullSortedIds.indexOf(String(active.id));
    const newIndex = fullSortedIds.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    setLeagueOrder(arrayMove(fullSortedIds, oldIndex, newIndex));
  };

  // ==================== VIEW 1: DIRECTORY OF ALL LEAGUES & CUPS ====================
  if (!id) {
    if (loadingLeagues) return <LeagueSkeleton />;
    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="rounded-3xl border border-border bg-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-ink flex items-center gap-2.5">
                <i className="fa-solid fa-trophy text-live text-xl" />
                {lang === 'ar'
                  ? `جميع الدوريات والكؤوس (${allLeagues.length})`
                  : `All World Leagues & Cups (${allLeagues.length})`}
              </h1>
              <p className="text-xs text-muted mt-1">
                {lang === 'ar'
                  ? 'اسحب وأفلت لتغيير ترتيب البطولات المفضل لديك — واضغط على أي بطولة لفتح تفاصيلها الكاملة وجدولها وجولاتها'
                  : 'Drag & drop to customize your tournament order — click any competition to open its full standalone hub'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <i className="fa-solid fa-magnifying-glass text-muted text-xs absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={lang === 'ar' ? 'ابحث عن دوري أو كأس...' : 'Search leagues or cups...'}
                className="w-full ps-9 pe-3 py-2.5 rounded-xl bg-bg border border-border text-sm text-ink focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['ALL', lang === 'ar' ? 'الكل' : 'All'],
                  ['WORLD_CUPS', lang === 'ar' ? 'كؤوس عالمية' : 'World Cups'],
                  ['EUROPE', lang === 'ar' ? 'أوروبا' : 'Europe'],
                  ['ARAB_AFRICA', lang === 'ar' ? 'عربي وأفريقيا' : 'Arab & CAF'],
                  ['AMERICAS_ASIA', lang === 'ar' ? 'عالمي' : 'Americas/Asia'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCat(k)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    cat === k
                      ? 'bg-primary text-white border-primary'
                      : 'bg-bg border-border text-muted hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Vertical Stacked Drag-and-Drop List */}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={orderedDirectory.map((l) => l._id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2.5">
              {orderedDirectory.map((league) => (
                <SortableDirectoryRow
                  key={league._id}
                  league={league}
                  isFav={favoriteLeagues.includes(league._id)}
                  onToggleFav={() => toggleFavoriteLeague(league._id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    );
  }

  // ==================== VIEW 2: DEDICATED STANDALONE TOURNAMENT PAGE ====================
  if (loadingDetail || !leagueData?.league) return <LeagueSkeleton />;

  const league = leagueData.league;
  const table = leagueData.standing?.table || [];
  const standingGroups: { groupNameAr: string; groupNameEn: string; table: any[] }[] =
    leagueData.standing?.groups?.length
      ? leagueData.standing.groups
      : table.length
      ? [{ groupNameAr: 'جدول الترتيب', groupNameEn: 'Standings', table }]
      : [];
  const allMatches: any[] = leagueData.matches || [];
  const topScorers: any[] = leagueData.topScorers || [];
  const topAssists: any[] = leagueData.topAssists || [];
  const history = leagueData.history;
  const liveDraw = leagueData.liveDraw;

  // Filter matches (ALL / FINISHED / UPCOMING) and group by Round!
  const filteredSeasonMatches = allMatches.filter((m) => {
    if (matchStatusFilter === 'FINISHED') return m.status === 'FT';
    if (matchStatusFilter === 'UPCOMING') return m.status === 'SCHEDULED' || m.status === 'LIVE' || m.status === 'HT';
    return true;
  });

  const roundsGrouped = (() => {
    const map = new Map<number, { roundNumber: number; roundAr: string; roundEn: string; matches: any[] }>();
    for (const m of filteredSeasonMatches) {
      const rn = Number(m.roundNumber || 1);
      if (!map.has(rn)) {
        map.set(rn, {
          roundNumber: rn,
          roundAr: m.roundAr || `الجولة ${rn}`,
          roundEn: m.roundEn || `Matchweek ${rn}`,
          matches: [],
        });
      }
      map.get(rn)!.matches.push(m);
    }
    const arr = Array.from(map.values());
    return matchStatusFilter === 'FINISHED'
      ? arr.sort((a, b) => b.roundNumber - a.roundNumber)
      : arr.sort((a, b) => a.roundNumber - b.roundNumber);
  })();

  const revealNextDrawTie = async () => {
    if (!liveDraw) return;
    setDrawBusy(true);
    try {
      await api.post(`/draws/${liveDraw._id}/reveal-next`);
      queryClient.invalidateQueries({ queryKey: ['league', id] });
    } finally {
      setDrawBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Back to Leagues Directory */}
      <Link
        to="/leagues"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
      >
        <i className={`fa-solid ${lang === 'ar' ? 'fa-arrow-right' : 'fa-arrow-left'}`} />
        <span>{lang === 'ar' ? 'العودة إلى قائمة جميع الدوريات والكؤوس' : 'Back to All Leagues & Cups'}</span>
      </Link>

      {/* Standalone Tournament Header */}
      <div className="rounded-3xl border border-border bg-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <LogoImage src={league.logoUrl} alt={league.nameEn} size={64} />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-ink">
              {lang === 'ar' ? league.nameAr : league.nameEn}
            </h1>
            <p className="text-xs text-muted mt-0.5">
              {lang === 'ar' ? league.countryAr : league.countryEn} •{' '}
              {lang === 'ar' ? 'موسم' : 'Season'} {league.currentSeason || '2026/27'}
              {history?.foundedYear && (
                <>
                  {' '}
                  • {lang === 'ar' ? `تأسست عام ${history.foundedYear}` : `Est. ${history.foundedYear}`}
                </>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleFavoriteLeague(league._id)}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-bold ${
            favoriteLeagues.includes(league._id)
              ? 'border-live bg-live/15 text-live'
              : 'border-border bg-bg text-ink hover:bg-cardHover'
          }`}
        >
          <i className={`${favoriteLeagues.includes(league._id) ? 'fa-solid text-live' : 'fa-regular'} fa-star text-xs`} />
          <span>
            {favoriteLeagues.includes(league._id)
              ? lang === 'ar'
                ? 'في المفضلة'
                : 'Favorited'
              : lang === 'ar'
              ? 'متابعة البطولة'
              : 'Follow'}
          </span>
        </button>
      </div>

      {/* Tournament Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            ['standings', lang === 'ar' ? 'جدول الترتيب' : 'Standings', 'fa-solid fa-list-ol'],
            ['matches', lang === 'ar' ? 'المباريات والجولات' : 'Matches & Rounds', 'fa-solid fa-calendar-days'],
            ['scorers', lang === 'ar' ? 'الهدافون' : 'Top Scorers', 'fa-solid fa-futbol'],
            ['assists', lang === 'ar' ? 'الأكثر صناعة' : 'Top Assists', 'fa-solid fa-wand-magic-sparkles'],
            ['details', lang === 'ar' ? 'تفاصيل وتاريخ البطولة' : 'Tournament History', 'fa-solid fa-landmark'],
            ...(liveDraw ? [['draw', lang === 'ar' ? 'القرعة الحية ومسار البطولة' : 'Live Draw & Bracket', 'fa-solid fa-shuffle']] : []),
          ] as [any, string, string][]
        ).map(([k, label, icon]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border transition-all ${
              tab === k
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card border-border text-muted hover:text-ink hover:bg-cardHover'
            }`}
          >
            <i className={`${icon} text-xs`} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: STANDINGS (Supports Single Table AND Multi-Group Tournaments like CAF Confed / UCL / World Cup!) */}
      {tab === 'standings' && (
        <div className="space-y-5">
          {!standingGroups.length ? (
            <div className="rounded-2xl border border-border bg-card p-10 text-center text-xs text-muted space-y-2">
              <i className="fa-solid fa-trophy text-2xl text-muted block" />
              <p>
                {lang === 'ar'
                  ? 'بطولة خروج مغلوب — تابع المباريات والجولات أو القرعة الحية'
                  : 'Knockout competition — view fixtures or live bracket'}
              </p>
            </div>
          ) : (
            standingGroups.map((grp, gIdx) => (
              <div key={gIdx} className="rounded-2xl border border-border bg-card overflow-hidden">
                {standingGroups.length > 1 && (
                  <div className="px-4 py-3 border-b border-border bg-bg/70 flex items-center justify-between">
                    <h3 className="text-sm font-black text-primary flex items-center gap-2">
                      <i className="fa-solid fa-layer-group text-xs" />
                      <span>{lang === 'ar' ? grp.groupNameAr : grp.groupNameEn}</span>
                    </h3>
                    <span className="text-[11px] font-bold text-muted tabular-nums">
                      {grp.table.length} {lang === 'ar' ? 'فرق' : 'teams'}
                    </span>
                  </div>
                )}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm tabular-nums">
                    <thead className="bg-bg border-b border-border text-muted text-[11px] uppercase">
                      <tr>
                        <th className="py-3 px-3 text-start">#</th>
                        <th className="py-3 px-3 text-start">{lang === 'ar' ? 'النادي' : 'Club'}</th>
                        <th className="py-3 px-2 text-center">{lang === 'ar' ? 'لعب' : 'MP'}</th>
                        <th className="py-3 px-2 text-center">{lang === 'ar' ? 'فوز' : 'W'}</th>
                        <th className="py-3 px-2 text-center">{lang === 'ar' ? 'تعادل' : 'D'}</th>
                        <th className="py-3 px-2 text-center">{lang === 'ar' ? 'خسارة' : 'L'}</th>
                        <th className="py-3 px-2 text-center hidden sm:table-cell">{lang === 'ar' ? 'الأهداف' : 'GF:GA'}</th>
                        <th className="py-3 px-2 text-center">{lang === 'ar' ? 'الفارق' : 'GD'}</th>
                        <th className="py-3 px-3 text-center font-black">{lang === 'ar' ? 'نقاط' : 'Pts'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {grp.table.map((row: any) => {
                        const zoneBar =
                          row.zone === 'UCL'
                            ? 'border-s-4 border-s-primary'
                            : row.zone === 'UEL'
                            ? 'border-s-4 border-s-amber-400'
                            : row.zone === 'RELEGATION'
                            ? 'border-s-4 border-s-red-500'
                            : 'border-s-4 border-s-transparent';
                        return (
                          <tr key={`${gIdx}-${row.teamId}`} className={`hover:bg-cardHover transition-colors ${zoneBar}`}>
                            <td className="py-3 px-3 font-extrabold text-muted">{row.rank}</td>
                            <td className="py-3 px-3">
                              <Link
                                to={`/clubs/${row.teamId}`}
                                className="inline-flex items-center gap-2.5 font-bold text-ink hover:text-primary"
                              >
                                <LogoImage src={row.logoUrl} alt={row.teamNameEn} size={24} />
                                <span>{lang === 'ar' ? row.teamNameAr : row.teamNameEn}</span>
                              </Link>
                            </td>
                            <td className="py-3 px-2 text-center">{row.played}</td>
                            <td className="py-3 px-2 text-center">{row.won}</td>
                            <td className="py-3 px-2 text-center">{row.drawn}</td>
                            <td className="py-3 px-2 text-center">{row.lost}</td>
                            <td className="py-3 px-2 text-center hidden sm:table-cell text-muted">
                              {row.goalsFor}:{row.goalsAgainst}
                            </td>
                            <td className="py-3 px-2 text-center font-bold">
                              {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                            </td>
                            <td className="py-3 px-3 text-center font-black text-live text-base">{row.points}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: FULL SEASON MATCHES GROUPED BY ROUNDS + FILTER (ALL / FINISHED / UPCOMING) */}
      {tab === 'matches' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {(
                [
                  ['ALL', lang === 'ar' ? 'كل مباريات الموسم' : 'All Season Matches'],
                  ['FINISHED', lang === 'ar' ? 'المباريات المنتهية' : 'Finished Matches'],
                  ['UPCOMING', lang === 'ar' ? 'المباريات القادمة' : 'Upcoming Matches'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setMatchStatusFilter(k)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors ${
                    matchStatusFilter === k
                      ? 'bg-primary text-white'
                      : 'bg-bg border border-border text-muted hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted tabular-nums">
                {roundsGrouped.length} {lang === 'ar' ? 'جولة' : 'rounds'}
              </span>
              {roundsGrouped.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const anyClosed = roundsGrouped.some((r, idx) =>
                      openRounds[r.roundNumber] !== undefined ? !openRounds[r.roundNumber] : idx >= 2
                    );
                    const next: Record<number, boolean> = {};
                    roundsGrouped.forEach((r) => {
                      next[r.roundNumber] = anyClosed;
                    });
                    setOpenRounds(next);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-bg border border-border text-[11px] font-bold text-primary hover:bg-cardHover"
                >
                  <i className="fa-solid fa-arrows-up-down me-1" />
                  {lang === 'ar' ? 'فتح / إغلاق الكل' : 'Expand / Collapse All'}
                </button>
              )}
            </div>
          </div>

          {!roundsGrouped.length ? (
            <div className="rounded-2xl border border-border bg-card p-10 text-center text-xs text-muted space-y-2">
              <i className="fa-regular fa-calendar-xmark text-3xl text-muted block" />
              <p>{lang === 'ar' ? 'لا توجد مباريات مطابقة للفلتر المختار' : 'No matches match this filter'}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {roundsGrouped.map((round, rIdx) => {
                const isOpen = openRounds[round.roundNumber] ?? rIdx < 2;
                return (
                  <section
                    key={round.roundNumber}
                    className="rounded-2xl border border-border bg-card overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenRounds((prev) => ({
                          ...prev,
                          [round.roundNumber]: !isOpen,
                        }))
                      }
                      className="w-full px-4 py-3.5 bg-bg/60 hover:bg-cardHover transition-colors flex items-center justify-between gap-3 text-start"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-primary/15 text-primary flex items-center justify-center text-xs">
                          <i className={`fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-chevron-down'}`} />
                        </span>
                        <h3 className="text-sm font-black text-primary">
                          {lang === 'ar' ? round.roundAr : round.roundEn}
                        </h3>
                      </div>
                      <span className="text-[11px] font-bold text-muted tabular-nums">
                        {round.matches.length} {lang === 'ar' ? 'مباريات' : 'matches'}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="p-2.5 space-y-2 border-t border-border">
                        {round.matches.map((m) => (
                          <MatchCard key={m._id} match={m} />
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TOP SCORERS */}
      {tab === 'scorers' && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-2.5">
          {!topScorers.length ? (
            <p className="text-xs text-muted text-center py-6">
              {lang === 'ar' ? 'لا تتوفر قائمة الهدافين لهذه البطولة حالياً' : 'No top scorers data available yet'}
            </p>
          ) : (
            topScorers.map((s: any, idx: number) => {
              const pNameAr = s.fullNameAr || s.nameAr || '';
              const pNameEn = s.fullNameEn || s.nameEn || '';
              const teamAr = s.team?.nameAr || s.teamAr || '';
              const teamEn = s.team?.nameEn || s.teamEn || '';
              const teamLogo = s.team?.logoUrl || s.teamLogoUrl || '';
              const goals = s.goals ?? s.value ?? 0;
              return (
                <Link
                  key={`${s.playerId}-${idx}`}
                  to={s.playerId ? `/players/${s.playerId}` : '#'}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-bg border border-border hover:border-primary transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-sm font-black text-muted w-6 tabular-nums">{idx + 1}.</span>
                    <LogoImage src={s.photoUrl} alt={pNameEn} size={40} rounded />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-ink truncate">
                        {lang === 'ar' ? pNameAr : pNameEn}
                      </div>
                      {(teamAr || teamEn) && (
                        <div className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                          <LogoImage src={teamLogo} alt={teamEn} size={16} />
                          <span>{lang === 'ar' ? teamAr : teamEn}</span>
                          {s.appearances > 0 && (
                            <span>
                              • {s.appearances} {lang === 'ar' ? 'مباراة' : 'MP'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <div className="text-end">
                      <div className="text-base font-black text-live flex items-center gap-1.5 justify-end">
                        <span>{goals}</span>
                        <i className="fa-solid fa-futbol text-xs" />
                      </div>
                      {s.assists !== undefined && (
                        <div className="text-[11px] text-muted">{s.assists} {lang === 'ar' ? 'صناعة' : 'A'}</div>
                      )}
                    </div>
                    {s.ratingAvg && <RatingBadge rating={s.ratingAvg} size="sm" />}
                  </div>
                </Link>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: TOP ASSISTS */}
      {tab === 'assists' && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-2.5">
          {!topAssists.length ? (
            <p className="text-xs text-muted text-center py-6">
              {lang === 'ar' ? 'لا تتوفر قائمة الأكثر صناعة لهذه البطولة حالياً' : 'No top assists data available yet'}
            </p>
          ) : (
            topAssists.map((s: any, idx: number) => {
              const pNameAr = s.fullNameAr || s.nameAr || '';
              const pNameEn = s.fullNameEn || s.nameEn || '';
              const teamAr = s.team?.nameAr || s.teamAr || '';
              const teamEn = s.team?.nameEn || s.teamEn || '';
              const teamLogo = s.team?.logoUrl || s.teamLogoUrl || '';
              const assists = s.assists ?? s.value ?? 0;
              return (
                <Link
                  key={`${s.playerId}-${idx}`}
                  to={s.playerId ? `/players/${s.playerId}` : '#'}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-bg border border-border hover:border-live transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-sm font-black text-muted w-6 tabular-nums">{idx + 1}.</span>
                    <LogoImage src={s.photoUrl} alt={pNameEn} size={40} rounded />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-ink truncate">
                        {lang === 'ar' ? pNameAr : pNameEn}
                      </div>
                      {(teamAr || teamEn) && (
                        <div className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                          <LogoImage src={teamLogo} alt={teamEn} size={16} />
                          <span>{lang === 'ar' ? teamAr : teamEn}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <div className="text-end">
                      <div className="text-base font-black text-primary">
                        {assists} {lang === 'ar' ? 'صناعة' : 'Assists'}
                      </div>
                      {s.goals !== undefined && (
                        <div className="text-[11px] text-muted">
                          {s.goals} <i className="fa-solid fa-futbol text-[10px]" />
                        </div>
                      )}
                    </div>
                    {s.ratingAvg && <RatingBadge rating={s.ratingAvg} size="sm" />}
                  </div>
                </Link>
              );
            })
          )}
        </div>
      )}

      {/* TAB 5: TOURNAMENT HISTORY & EXPANDABLE TOP 10 RECORDS (Font Awesome + Real Club Logos!) */}
      {tab === 'details' && history && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-black text-ink flex items-center gap-2.5">
                <i className="fa-solid fa-landmark text-primary text-lg" />
                <span>{lang === 'ar' ? 'تاريخ البطولة وتفاصيلها' : 'Tournament History & Heritage'}</span>
              </h2>
              <span className="px-3.5 py-1 rounded-full bg-primary/15 text-primary text-xs font-black tabular-nums">
                <i className="fa-regular fa-calendar me-1.5" />
                {lang === 'ar' ? `سنة التأسيس: ${history.foundedYear}` : `Founded: ${history.foundedYear}`}
              </span>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              {lang === 'ar' ? history.overviewAr : history.overviewEn}
            </p>
          </div>

          {/* 3 Clickable Leader Cards expanding Top 10 Lists (hidden if tournament has no historical table) */}
          {(history.top10Clubs?.length > 0 || history.top10Scorers?.length > 0 || history.top10Assists?.length > 0) && (
            <div className="space-y-3">
              {/* 1. Most Successful Clubs (Top 10) WITH CLUB LOGOS! */}
              {history.top10Clubs?.length > 0 && (
                <div className="rounded-2xl border border-border bg-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedRecord(expandedRecord === 'clubs' ? null : 'clubs')}
                    className="w-full p-5 flex items-center justify-between gap-4 hover:bg-cardHover transition-colors text-start"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                        <i className="fa-solid fa-trophy text-xl" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-muted">
                          {lang === 'ar' ? 'النادي الأكثر تتويجاً بالبطولة (اضغط لعرض أكثر 10 أندية)' : 'Most Successful Club (Click for Top 10)'}
                        </div>
                        <div className="text-lg font-black text-ink mt-0.5 flex items-center gap-2 flex-wrap">
                          <LogoImage src={history.top10Clubs[0]?.logoUrl} alt={history.top10Clubs[0]?.nameEn} size={24} />
                          <span>{lang === 'ar' ? history.top10Clubs[0]?.nameAr : history.top10Clubs[0]?.nameEn} —</span>
                          <span className="text-live tabular-nums">
                            {history.top10Clubs[0]?.titles} {lang === 'ar' ? 'لقباً' : 'Titles'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <i className={`fa-solid ${expandedRecord === 'clubs' ? 'fa-chevron-up' : 'fa-chevron-down'} text-muted`} />
                  </button>

                  {expandedRecord === 'clubs' && (
                    <div className="px-5 pb-5 border-t border-border pt-4 space-y-2 tabular-nums">
                      {history.top10Clubs.map((c: any) => (
                        <div
                          key={c.rank}
                          className="flex items-center justify-between p-3 rounded-xl bg-bg border border-border/70 text-xs sm:text-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-400 font-black text-xs flex items-center justify-center shrink-0">
                              #{c.rank}
                            </span>
                            <LogoImage src={c.logoUrl} alt={c.nameEn} size={26} />
                            <span className="font-bold text-ink truncate">{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs text-muted hidden sm:inline">
                              {lang === 'ar' ? 'آخر لقب:' : 'Last:'} {c.lastTitle}
                            </span>
                            <span className="px-3 py-1 rounded-lg bg-live/15 text-live font-black inline-flex items-center gap-1.5">
                              <span>{c.titles}</span>
                              <i className="fa-solid fa-trophy text-amber-400 text-xs" />
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 2. All-Time Top Scorers (Top 10) */}
              {history.top10Scorers?.length > 0 && (
                <div className="rounded-2xl border border-border bg-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedRecord(expandedRecord === 'scorers' ? null : 'scorers')}
                    className="w-full p-5 flex items-center justify-between gap-4 hover:bg-cardHover transition-colors text-start"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-live/15 text-live flex items-center justify-center shrink-0">
                        <i className="fa-solid fa-futbol text-xl" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-muted">
                          {lang === 'ar' ? 'الهداف التاريخي للبطولة (اضغط لعرض أكثر 10 لاعبين)' : 'All-Time Top Scorer (Click for Top 10)'}
                        </div>
                        <div className="text-lg font-black text-ink mt-0.5">
                          {lang === 'ar' ? history.top10Scorers[0]?.nameAr : history.top10Scorers[0]?.nameEn} —{' '}
                          <span className="text-live tabular-nums">
                            {history.top10Scorers[0]?.goals} {lang === 'ar' ? 'هدفاً' : 'Goals'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <i className={`fa-solid ${expandedRecord === 'scorers' ? 'fa-chevron-up' : 'fa-chevron-down'} text-muted`} />
                  </button>

                  {expandedRecord === 'scorers' && (
                    <div className="px-5 pb-5 border-t border-border pt-4 space-y-2 tabular-nums">
                      {history.top10Scorers.map((p: any) => (
                        <div
                          key={p.rank}
                          className="flex items-center justify-between p-3 rounded-xl bg-bg border border-border/70 text-xs sm:text-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-live/15 text-live font-black text-xs flex items-center justify-center shrink-0">
                              #{p.rank}
                            </span>
                            <LogoImage src={p.photoUrl} alt={p.nameEn} size={30} rounded />
                            <div className="min-w-0">
                              <div className="font-bold text-ink truncate">{lang === 'ar' ? p.nameAr : p.nameEn}</div>
                              <div className="text-[11px] text-muted truncate">{lang === 'ar' ? p.clubAr : p.clubEn}</div>
                            </div>
                          </div>
                          <span className="px-3 py-1 rounded-lg bg-live/15 text-live font-black inline-flex items-center gap-1.5 shrink-0">
                            <span>{p.goals}</span>
                            <i className="fa-solid fa-futbol text-xs" />
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 3. All-Time Top Assists (Top 10) */}
              {history.top10Assists?.length > 0 && (
                <div className="rounded-2xl border border-border bg-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedRecord(expandedRecord === 'assists' ? null : 'assists')}
                    className="w-full p-5 flex items-center justify-between gap-4 hover:bg-cardHover transition-colors text-start"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                        <i className="fa-solid fa-wand-magic-sparkles text-xl" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-muted">
                          {lang === 'ar' ? 'الأكثر صناعة للأهداف تاريخياً (اضغط لعرض أكثر 10 لاعبين)' : 'All-Time Top Assister (Click for Top 10)'}
                        </div>
                        <div className="text-lg font-black text-ink mt-0.5">
                          {lang === 'ar' ? history.top10Assists[0]?.nameAr : history.top10Assists[0]?.nameEn} —{' '}
                          <span className="text-primary tabular-nums">
                            {history.top10Assists[0]?.assists} {lang === 'ar' ? 'تمريرة حاسمة' : 'Assists'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <i className={`fa-solid ${expandedRecord === 'assists' ? 'fa-chevron-up' : 'fa-chevron-down'} text-muted`} />
                  </button>

                  {expandedRecord === 'assists' && (
                    <div className="px-5 pb-5 border-t border-border pt-4 space-y-2 tabular-nums">
                      {history.top10Assists.map((p: any) => (
                        <div
                          key={p.rank}
                          className="flex items-center justify-between p-3 rounded-xl bg-bg border border-border/70 text-xs sm:text-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-primary/15 text-primary font-black text-xs flex items-center justify-center shrink-0">
                              #{p.rank}
                            </span>
                            <LogoImage src={p.photoUrl} alt={p.nameEn} size={30} rounded />
                            <div className="min-w-0">
                              <div className="font-bold text-ink truncate">{lang === 'ar' ? p.nameAr : p.nameEn}</div>
                              <div className="text-[11px] text-muted truncate">{lang === 'ar' ? p.clubAr : p.clubEn}</div>
                            </div>
                          </div>
                          <span className="px-3 py-1 rounded-lg bg-primary/15 text-primary font-black inline-flex items-center gap-1.5 shrink-0">
                            <span>{p.assists}</span>
                            <i className="fa-solid fa-bullseye text-xs" />
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: LIVE CUP DRAW & KNOCKOUT BRACKET INSIDE THE TOURNAMENT! */}
      {tab === 'draw' && liveDraw && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-live/15 text-live text-xs font-extrabold">
                <i className="fa-solid fa-tower-broadcast animate-pulse" />
                {lang === 'ar' ? liveDraw.stageAr : liveDraw.stageEn}
              </span>
              <h2 className="text-base font-black text-ink mt-1.5 flex items-center gap-2">
                <i className="fa-solid fa-shuffle text-primary" />
                {lang === 'ar' ? 'نتائج القرعة الحية ومسار البطولة' : 'Live Draw & Road to the Final'}
              </h2>
            </div>
            {liveDraw.status !== 'COMPLETED' && (
              <button
                type="button"
                disabled={drawBusy}
                onClick={revealNextDrawTie}
                className="px-4 py-2 rounded-xl bg-live text-[#0b0e14] text-xs font-extrabold"
              >
                {lang === 'ar' ? 'تحديث سحب المواجهة التالية' : 'Reveal Next Tie'}
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 overflow-x-auto">
            <div className="grid grid-cols-4 gap-4 min-w-[860px]">
              {(liveDraw.rounds || []).map((round: any) => (
                <div key={round.roundKey} className="space-y-3 flex flex-col justify-around">
                  <div className="text-center py-2 rounded-xl bg-bg border border-border text-xs font-extrabold text-primary">
                    {lang === 'ar' ? round.titleAr : round.titleEn}
                  </div>
                  <div className="space-y-2.5 flex-1 flex flex-col justify-around">
                    {round.ties.map((tie: any) => (
                      <div
                        key={tie.tieId}
                        className="rounded-xl border border-border bg-bg p-3 space-y-2 text-xs"
                      >
                        <div className="text-[10px] font-bold text-muted">{tie.tieId}</div>
                        <div className="flex items-center gap-2 font-bold text-ink">
                          {tie.homeTeam?.logoUrl && <LogoImage src={tie.homeTeam.logoUrl} alt="" size={18} />}
                          <span className="truncate">
                            {lang === 'ar' ? tie.homeTeam?.nameAr : tie.homeTeam?.nameEn}
                          </span>
                        </div>
                        <div className="border-t border-border/60" />
                        <div className="flex items-center gap-2 font-bold text-ink">
                          {tie.awayTeam?.logoUrl && <LogoImage src={tie.awayTeam.logoUrl} alt="" size={18} />}
                          <span className="truncate">
                            {lang === 'ar' ? tie.awayTeam?.nameAr : tie.awayTeam?.nameEn}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
