import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { usePrefsStore } from '../store/usePrefsStore';
import { CardsGridSkeleton } from '../components/common/Skeletons';

export const NewsPage: React.FC = () => {
  const { lang } = usePrefsStore();
  const [region, setRegion] = useState<'ALL' | 'ARABIC' | 'GLOBAL'>('ALL');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['news', region, search],
    queryFn: async () =>
      (
        await api.get('/news', {
          params: {
            ...(region !== 'ALL' ? { region } : {}),
            ...(search.trim() ? { q: search.trim() } : {}),
          },
        })
      ).data,
  });

  const articles = data?.news || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-black text-ink flex items-center gap-2.5">
          <i className="fa-solid fa-newspaper text-primary text-xl" />
          {lang === 'ar' ? 'أخبار كرة القدم العربية والعالمية' : 'Arabic & International Football News'}
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['ALL', lang === 'ar' ? 'الكل' : 'All'],
              ['ARABIC', lang === 'ar' ? 'أخبار عربية' : 'Arabic'],
              ['GLOBAL', lang === 'ar' ? 'أخبار عالمية' : 'Global'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setRegion(val)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors ${
                region === val
                  ? 'bg-primary text-white border-primary'
                  : 'bg-card border-border text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}

          <div className="relative">
            <i className="fa-solid fa-magnifying-glass text-muted text-xs absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'ar' ? 'ابحث في الأخبار...' : 'Filter news...'}
              className="ps-8 pe-3 py-2 rounded-xl bg-card border border-border text-xs text-ink"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <CardsGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((art: any) => (
            <Link
              key={art._id}
              to={`/news/${encodeURIComponent(art._id)}`}
              className="group rounded-2xl border border-border bg-card overflow-hidden hover:border-primary transition-all flex flex-col"
            >
              <div className="h-44 bg-bg overflow-hidden relative">
                {art.imageUrl ? (
                  <img
                    src={art.imageUrl}
                    alt={art.titleEn}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/10">
                    <i className="fa-solid fa-newspaper text-4xl text-primary/40" />
                  </div>
                )}
                <span className="absolute top-3 start-3 px-2.5 py-1 rounded-full bg-black/75 text-live text-[10px] font-extrabold backdrop-blur-sm">
                  {art.region === 'ARABIC'
                    ? lang === 'ar'
                      ? 'عربي'
                      : 'Arabic'
                    : lang === 'ar'
                    ? 'عالمي'
                    : 'Global'}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-primary flex items-center justify-between">
                    <span>{art.sourceName}</span>
                    <span className="text-muted">
                      {new Date(art.publishedAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}
                    </span>
                  </div>
                  <h2 className="text-base font-extrabold text-ink leading-snug group-hover:text-primary transition-colors">
                    {lang === 'ar' ? art.titleAr : art.titleEn}
                  </h2>
                  <p className="text-xs text-muted line-clamp-3 leading-relaxed">
                    {lang === 'ar' ? art.summaryAr : art.summaryEn}
                  </p>
                </div>
                <span className="text-xs font-bold text-live inline-flex items-center gap-1.5">
                  <span>{lang === 'ar' ? 'اقرأ الخبر كاملاً' : 'Read full article'}</span>
                  <i className={`fa-solid ${lang === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right'} text-[11px]`} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
