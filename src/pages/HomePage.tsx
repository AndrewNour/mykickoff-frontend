import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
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
import { getSocket } from '../services/socket';
import { usePrefsStore } from '../store/usePrefsStore';
import { MatchItem } from '../types/match';
import { MatchCard } from '../components/match/MatchCard';
import { LogoImage } from '../components/common/LogoImage';
import { ThemedDatePicker } from '../components/common/ThemedDatePicker';
import { HomeSkeleton } from '../components/common/Skeletons';

function formatLocalYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getOffsetDateYmd(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatLocalYmd(d);
}

const SortableMatchWrapper: React.FC<{ match: MatchItem; flashing: boolean }> = ({
  match,
  flashing,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: match._id,
  });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : 1,
  };
  return (
    <div ref={setNodeRef} style={style}>
      <MatchCard match={match} dragHandleProps={{ ...attributes, ...listeners }} flashing={flashing} />
    </div>
  );
};

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const { lang, leagueOrder, matchOrder, setMatchOrder } = usePrefsStore();

  const yesterdayYmd = useMemo(() => getOffsetDateYmd(-1), []);
  const todayYmd = useMemo(() => getOffsetDateYmd(0), []);
  const tomorrowYmd = useMemo(() => getOffsetDateYmd(1), []);

  const [selectedDate, setSelectedDate] = useState<string>(todayYmd);
  const [liveOnly, setLiveOnly] = useState(false);
  const [flashingIds, setFlashingIds] = useState<string[]>([]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const { data: matchesData, isLoading: loadingMatches } = useQuery({
    queryKey: ['matches', selectedDate, liveOnly],
    queryFn: async () => {
      const params: any = { date: selectedDate };
      if (liveOnly) params.live = 'true';
      return (await api.get('/matches', { params })).data;
    },
    refetchInterval: 10_000,
  });

  const { data: newsData } = useQuery({
    queryKey: ['news', 'quick'],
    queryFn: async () => (await api.get('/news')).data,
  });

  const { data: catalogLeaguesData } = useQuery({
    queryKey: ['leagues'],
    queryFn: async () => (await api.get('/leagues')).data,
    staleTime: 300_000,
  });

  useEffect(() => {
    const socket = getSocket();
    const onGoal = (payload: any) => {
      if (!payload?.matchId) return;
      setFlashingIds((prev) => [...prev, payload.matchId]);
      setTimeout(() => {
        setFlashingIds((prev) => prev.filter((id) => id !== payload.matchId));
      }, 4800);
    };
    socket.on('match:goal_alert', onGoal);
    return () => {
      socket.off('match:goal_alert', onGoal);
    };
  }, []);

  const matches: MatchItem[] = matchesData?.matches || [];
  const quickNews = (newsData?.news || []).slice(0, 8);

  const groupedByLeague = useMemo(() => {
    const map = new Map<
      string,
      { leagueId: string; nameAr: string; nameEn: string; logoUrl: string; matches: MatchItem[] }
    >();
    for (const m of matches) {
      const lid = typeof m.leagueId === 'string' ? m.leagueId : m.leagueId?._id;
      if (!map.has(lid)) {
        map.set(lid, {
          leagueId: lid,
          nameAr: m.leagueNameAr,
          nameEn: m.leagueNameEn,
          logoUrl: m.leagueLogoUrl,
          matches: [],
        });
      }
      map.get(lid)!.matches.push(m);
    }

    const groups = Array.from(map.values());
    const catalogList: any[] = catalogLeaguesData?.leagues || [];
    const defaultPriorityMap = new Map(catalogList.map((l, idx) => [l._id, 500 + (l.priority || idx)]));
    const rankMap = new Map(leagueOrder.map((id, i) => [id, i]));
    groups.sort((a, b) => {
      const ra = rankMap.has(a.leagueId)
        ? rankMap.get(a.leagueId)!
        : defaultPriorityMap.get(a.leagueId) ?? 9999;
      const rb = rankMap.has(b.leagueId)
        ? rankMap.get(b.leagueId)!
        : defaultPriorityMap.get(b.leagueId) ?? 9999;
      return ra - rb;
    });

    for (const g of groups) {
      const mOrder = matchOrder[g.leagueId];
      if (mOrder?.length) {
        const mRank = new Map(mOrder.map((id, i) => [id, i]));
        g.matches.sort((a, b) => {
          const ra = mRank.has(a._id) ? mRank.get(a._id)! : 999;
          const rb = mRank.has(b._id) ? mRank.get(b._id)! : 999;
          return ra - rb;
        });
      }
    }
    return groups;
  }, [matches, leagueOrder, matchOrder, catalogLeaguesData]);

  const handleMatchDragEnd = (leagueId: string, list: MatchItem[]) => (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = list.findIndex((m) => m._id === active.id);
    const newIndex = list.findIndex((m) => m._id === over.id);
    const reordered = arrayMove(list, oldIndex, newIndex);
    setMatchOrder(
      leagueId,
      reordered.map((m) => m._id)
    );
  };

  const isCustomDate =
    selectedDate !== yesterdayYmd && selectedDate !== todayYmd && selectedDate !== tomorrowYmd;

  const formattedSelectedDate = useMemo(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }, [selectedDate, lang]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
      {/* Main Live Scores Column (Spacious, clean — right Leagues sidebar removed per request!) */}
      <div className="space-y-5 min-w-0">
        {/* Date & Live Filter Toolbar */}
        <div className="rounded-2xl border border-border bg-card p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                [yesterdayYmd, t('app.yesterday')],
                [todayYmd, t('app.today')],
                [tomorrowYmd, t('app.tomorrow')],
              ] as const
            ).map(([ymd, label]) => (
              <button
                key={ymd}
                type="button"
                onClick={() => {
                  setLiveOnly(false);
                  setSelectedDate(ymd);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  !liveOnly && selectedDate === ymd
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-muted hover:text-ink hover:bg-cardHover'
                }`}
              >
                {label}
              </button>
            ))}

            {/* Custom Midnight Broadcast Themed Calendar Date Picker */}
            <ThemedDatePicker
              value={selectedDate}
              todayYmd={todayYmd}
              isActive={isCustomDate && !liveOnly}
              label={isCustomDate ? formattedSelectedDate : lang === 'ar' ? 'التقويم' : 'Calendar'}
              onChange={(ymd) => {
                setLiveOnly(false);
                setSelectedDate(ymd);
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedDate(todayYmd);
              setLiveOnly((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all whitespace-nowrap ${
              liveOnly
                ? 'bg-live text-[#0b0e14] border-live'
                : 'border-border bg-bg text-live hover:bg-live/10'
            }`}
          >
            <i className="fa-solid fa-tower-broadcast text-xs animate-pulse" />
            <span>{t('app.liveOnly')}</span>
          </button>
        </div>

        {loadingMatches ? (
          <HomeSkeleton />
        ) : (
          <>
            {!groupedByLeague.length ? (
              <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-2.5">
                <i className="fa-regular fa-calendar-xmark text-3xl text-muted mx-auto block" />
                <p className="text-sm font-bold text-ink">
                  {liveOnly
                    ? lang === 'ar'
                      ? 'لا توجد مباريات جارية مباشرة في هذه اللحظة — جرب عرض مباريات اليوم أو اختر يوماً آخر من التقويم'
                      : 'No matches are live right now — view Today’s schedule or pick another date'
                    : t('home.noMatches')}
                </p>
                {liveOnly && (
                  <button
                    type="button"
                    onClick={() => setLiveOnly(false)}
                    className="mt-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
                  >
                    {lang === 'ar' ? 'عرض جميع مباريات اليوم' : 'Show All Today’s Matches'}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {groupedByLeague.map((group) => (
                  <section
                    key={group.leagueId}
                    className="rounded-2xl border border-border bg-card overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-border/80 flex items-center justify-between bg-bg/50">
                      <Link
                        to={`/leagues/${group.leagueId}`}
                        className="inline-flex items-center gap-2.5 hover:text-primary transition-colors"
                      >
                        <LogoImage
                          src={group.logoUrl}
                          alt={lang === 'ar' ? group.nameAr : group.nameEn}
                          size={22}
                        />
                        <h3 className="text-sm font-extrabold text-ink">
                          {lang === 'ar' ? group.nameAr : group.nameEn}
                        </h3>
                      </Link>
                      <span className="text-[11px] font-bold text-muted tabular-nums">
                        {lang === 'ar'
                          ? group.matches.length === 1
                            ? 'مباراة واحدة'
                            : group.matches.length === 2
                            ? 'مباراتان'
                            : `${group.matches.length} ${group.matches.length <= 10 ? 'مباريات' : 'مباراة'}`
                          : `${group.matches.length} ${group.matches.length === 1 ? 'Match' : 'Matches'}`}
                      </span>
                    </div>

                    <div className="p-2.5 space-y-2">
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleMatchDragEnd(group.leagueId, group.matches)}
                      >
                        <SortableContext
                          items={group.matches.map((m) => m._id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {group.matches.map((match) => (
                            <SortableMatchWrapper
                              key={match._id}
                              match={match}
                              flashing={flashingIds.includes(match._id)}
                            />
                          ))}
                        </SortableContext>
                      </DndContext>
                    </div>
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* End Column: Latest Arabic & Global News WITH THUMBNAIL IMAGES */}
      <div className="space-y-5">
        <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted flex items-center gap-1.5">
              <i className="fa-solid fa-newspaper text-primary" />
              {t('home.quickNews')}
            </h3>
            <Link to="/news" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
              <span>{lang === 'ar' ? 'المزيد' : 'More'}</span>
              <i className="fa-solid fa-arrow-up-right-from-square text-[10px]" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {quickNews.map((n: any) => (
              <Link
                key={n._id}
                to={`/news/${encodeURIComponent(n._id)}`}
                className="flex items-center gap-3 p-2 rounded-xl bg-bg hover:bg-cardHover border border-border/60 transition-colors group"
              >
                {n.imageUrl ? (
                  <img
                    src={n.imageUrl}
                    alt={n.titleEn}
                    loading="lazy"
                    className="w-16 h-14 rounded-lg object-cover shrink-0 bg-card border border-border/40"
                  />
                ) : (
                  <div className="w-16 h-14 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-newspaper text-lg text-primary" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-primary/15 text-primary">
                      {n.region === 'ARABIC' ? (lang === 'ar' ? 'عربي' : 'Arab') : lang === 'ar' ? 'عالمي' : 'Global'}
                    </span>
                    <span className="text-[10px] text-muted truncate">{n.sourceName}</span>
                  </div>
                  <h4 className="text-xs font-bold text-ink group-hover:text-primary line-clamp-2 leading-snug">
                    {lang === 'ar' ? n.titleAr : n.titleEn}
                  </h4>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
