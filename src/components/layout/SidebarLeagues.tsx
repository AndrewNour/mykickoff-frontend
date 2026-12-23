import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GripVertical, Star, Trophy, Search } from 'lucide-react';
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
import { LeagueItem } from '../../types/league';
import { usePrefsStore } from '../../store/usePrefsStore';
import { LogoImage } from '../common/LogoImage';

interface SidebarLeaguesProps {
  leagues: LeagueItem[];
  selectedLeagueId?: string | null;
  onSelectLeague?: (leagueId: string | null) => void;
}

const SortableLeagueRow: React.FC<{
  league: LeagueItem;
  isSelected: boolean;
  isFavorite: boolean;
  onSelect?: () => void;
  onToggleFav: () => void;
}> = ({ league, isSelected, isFavorite, onSelect, onToggleFav }) => {
  const { lang } = usePrefsStore();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: league._id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 30 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-xl border transition-all ${
        isSelected
          ? 'bg-primary/15 border-primary/40 text-primary'
          : 'border-transparent hover:bg-cardHover text-ink'
      } ${isDragging ? 'shadow-lg bg-card border-primary' : ''}`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted/60 hover:text-ink p-0.5 shrink-0"
        title={lang === 'ar' ? 'اسحب لإعادة الترتيب' : 'Drag to reorder'}
      >
        <GripVertical className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex items-center gap-2 flex-1 min-w-0 text-start"
      >
        <LogoImage src={league.logoUrl} alt={lang === 'ar' ? league.nameAr : league.nameEn} size={20} />
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold truncate">
            {lang === 'ar' ? league.nameAr : league.nameEn}
          </div>
          <div className="text-[10px] text-muted truncate">
            {lang === 'ar' ? league.countryAr : league.countryEn}
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={onToggleFav}
        className="p-1 rounded-lg hover:bg-bg/80 transition-colors shrink-0"
        title={lang === 'ar' ? 'مفضلة' : 'Favorite'}
      >
        <Star
          className={`w-3.5 h-3.5 ${
            isFavorite ? 'fill-live text-live' : 'text-muted/50 group-hover:text-muted'
          }`}
        />
      </button>
    </div>
  );
};

export const SidebarLeagues: React.FC<SidebarLeaguesProps> = ({
  leagues,
  selectedLeagueId,
  onSelectLeague,
}) => {
  const { lang, leagueOrder, setLeagueOrder, favoriteLeagues, toggleFavoriteLeague } = usePrefsStore();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const [filterText, setFilterText] = useState('');
  const [cat, setCat] = useState<'ALL' | 'WORLD_CUPS' | 'EUROPE' | 'ARAB_AFRICA' | 'AMERICAS_ASIA'>('ALL');

  const orderedLeagues = useMemo(() => {
    const rankMap = new Map(leagueOrder.map((id, i) => [id, i]));
    const sorted = [...leagues].sort((a, b) => {
      const ra = rankMap.has(a._id) ? rankMap.get(a._id)! : 999 + a.priority;
      const rb = rankMap.has(b._id) ? rankMap.get(b._id)! : 999 + b.priority;
      return ra - rb;
    });

    const q = filterText.trim().toLowerCase();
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
  }, [leagues, leagueOrder, filterText, cat]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = orderedLeagues.findIndex((l) => l._id === active.id);
    const newIndex = orderedLeagues.findIndex((l) => l._id === over.id);
    const reordered = arrayMove(orderedLeagues, oldIndex, newIndex);
    setLeagueOrder(reordered.map((l) => l._id));
  };

  return (
    <aside className="rounded-2xl border border-border bg-card p-3 space-y-2.5 sticky top-20">
      <div className="flex items-center justify-between px-1 pt-0.5">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted flex items-center gap-1.5">
          <Trophy className="w-3.5 h-3.5 text-primary" />
          {lang === 'ar' ? `كل الدوريات والكؤوس (${leagues.length})` : `All Leagues & Cups (${leagues.length})`}
        </h2>
        {selectedLeagueId && onSelectLeague && (
          <button
            type="button"
            onClick={() => onSelectLeague(null)}
            className="text-[11px] font-bold text-primary hover:underline"
          >
            {lang === 'ar' ? 'مسح' : 'Reset'}
          </button>
        )}
      </div>

      {/* Filter Search inside Leagues & Cups */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-muted absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder={lang === 'ar' ? 'ابحث عن دوري أو كأس...' : 'Filter leagues & cups...'}
          className="w-full ps-8 pe-2.5 py-1.5 rounded-xl bg-bg border border-border text-xs text-ink placeholder:text-muted focus:outline-none focus:border-primary"
        />
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1">
        {(
          [
            ['ALL', lang === 'ar' ? 'الكل' : 'All'],
            ['WORLD_CUPS', lang === 'ar' ? 'كؤوس عالمية' : 'Cups'],
            ['EUROPE', lang === 'ar' ? 'أوروبا' : 'Europe'],
            ['ARAB_AFRICA', lang === 'ar' ? 'عربي/أفريقيا' : 'Arab & CAF'],
            ['AMERICAS_ASIA', lang === 'ar' ? 'عالمي' : 'Americas/Asia'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setCat(k)}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors ${
              cat === k
                ? 'bg-primary text-white'
                : 'bg-bg border border-border text-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="max-h-[58vh] overflow-y-auto space-y-1 pe-1">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={orderedLeagues.map((l) => l._id)} strategy={verticalListSortingStrategy}>
            {orderedLeagues.map((league) => (
              <SortableLeagueRow
                key={league._id}
                league={league}
                isSelected={selectedLeagueId === league._id}
                isFavorite={favoriteLeagues.includes(league._id)}
                onSelect={() =>
                  onSelectLeague
                    ? onSelectLeague(selectedLeagueId === league._id ? null : league._id)
                    : undefined
                }
                onToggleFav={() => toggleFavoriteLeague(league._id)}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>

      <div className="pt-2 border-t border-border/70">
        <Link
          to="/leagues"
          className="block text-center text-xs font-bold text-primary hover:text-primary/80 py-1.5 rounded-xl bg-primary/10 transition-colors"
        >
          {lang === 'ar' ? 'عرض جداول الترتيب الكاملة' : 'View All Standings'}
        </Link>
      </div>
    </aside>
  );
};
