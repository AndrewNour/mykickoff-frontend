import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { usePrefsStore } from '../../store/usePrefsStore';
import { LogoImage } from './LogoImage';
import { SearchDropdownSkeleton } from './Skeletons';

export const GlobalSearchBar: React.FC = () => {
  const { t } = useTranslation();
  const { lang } = usePrefsStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ players: any[]; clubs: any[]; leagues: any[] }>({
    players: [],
    clubs: [],
    leagues: [],
  });
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults({ players: [], clubs: [], leagues: [] });
      setLoading(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/search', { params: { q: trimmed } });
        setResults(data);
      } catch {
        setResults({ players: [], clubs: [], leagues: [] });
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const hasResults =
    results.players.length > 0 || results.clubs.length > 0 || results.leagues.length > 0;

  const go = (path: string) => {
    setOpen(false);
    setQuery('');
    navigate(path);
  };

  return (
    <div ref={wrapperRef} className="relative w-full max-w-xs lg:max-w-sm">
      <div className="relative flex items-center">
        <i className="fa-solid fa-magnifying-glass text-muted text-xs absolute start-3.5 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={t('app.searchPlaceholder')}
          className="w-full ps-9 pe-8 py-2 rounded-xl bg-bg/90 border border-border text-sm text-ink placeholder:text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute end-2.5 text-muted hover:text-ink"
          >
            <i className="fa-solid fa-xmark text-sm" />
          </button>
        )}
      </div>

      {open && query.trim().length > 0 && (
        <div className="absolute top-full mt-2 start-0 end-0 z-50 rounded-2xl border border-border bg-card shadow-2xl overflow-hidden max-h-[72vh] overflow-y-auto">
          {loading ? (
            <SearchDropdownSkeleton />
          ) : !hasResults ? (
            <div className="p-5 text-center text-sm text-muted">
              {lang === 'ar' ? `لا توجد نتائج لـ "${query}"` : `No results for "${query}"`}
            </div>
          ) : (
            <div className="divide-y divide-border/70">
              {results.players.length > 0 && (
                <div className="p-2">
                  <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                    <i className="fa-solid fa-user text-live" />
                    {lang === 'ar' ? 'اللاعبون' : 'Players'}
                  </div>
                  {results.players.map((p) => (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => go(`/players/${p._id}`)}
                      className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-cardHover text-start transition-colors"
                    >
                      <LogoImage src={p.photoUrl} alt={lang === 'ar' ? p.fullNameAr : p.fullNameEn} size={32} rounded />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-ink truncate">
                          {lang === 'ar' ? p.fullNameAr : p.fullNameEn}
                        </div>
                        <div className="text-xs text-muted flex items-center gap-1.5 truncate">
                          <span>{p.position}</span>
                          <span>•</span>
                          <span>#{p.shirtNumber}</span>
                          {p.currentTeamId && (
                            <>
                              <span>•</span>
                              <span>{lang === 'ar' ? p.currentTeamId.nameAr : p.currentTeamId.nameEn}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.clubs.length > 0 && (
                <div className="p-2">
                  <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                    <i className="fa-solid fa-shield-halved text-primary" />
                    {lang === 'ar' ? 'الأندية' : 'Clubs'}
                  </div>
                  {results.clubs.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => go(`/clubs/${c._id}`)}
                      className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-cardHover text-start transition-colors"
                    >
                      <LogoImage src={c.logoUrl} alt={lang === 'ar' ? c.nameAr : c.nameEn} size={30} />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-ink truncate">
                          {lang === 'ar' ? c.nameAr : c.nameEn}
                        </div>
                        <div className="text-xs text-muted">
                          {lang === 'ar' ? c.countryAr : c.countryEn}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.leagues.length > 0 && (
                <div className="p-2">
                  <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                    <i className="fa-solid fa-trophy text-amber-400" />
                    {lang === 'ar' ? 'البطولات والدوريات' : 'Leagues & Tournaments'}
                  </div>
                  {results.leagues.map((l) => (
                    <button
                      key={l._id}
                      type="button"
                      onClick={() => go(`/leagues/${l._id}`)}
                      className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-cardHover text-start transition-colors"
                    >
                      <LogoImage src={l.logoUrl} alt={lang === 'ar' ? l.nameAr : l.nameEn} size={28} />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-ink truncate">
                          {lang === 'ar' ? l.nameAr : l.nameEn}
                        </div>
                        <div className="text-xs text-muted">
                          {lang === 'ar' ? l.countryAr : l.countryEn}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
