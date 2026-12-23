import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { usePrefsStore } from '../store/usePrefsStore';
import { SkeletonBlock } from '../components/common/Skeletons';

export const NewsArticlePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { lang } = usePrefsStore();

  const { data, isLoading } = useQuery({
    queryKey: ['news-full', id],
    queryFn: async () => (await api.get(`/news/${id}`)).data,
    enabled: Boolean(id),
  });

  const { data: relatedData } = useQuery({
    queryKey: ['news', 'related'],
    queryFn: async () => (await api.get('/news')).data,
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <SkeletonBlock className="h-8 w-40 rounded-xl" />
        <SkeletonBlock className="h-72 sm:h-96 w-full rounded-3xl" />
        <SkeletonBlock className="h-10 w-3/4 rounded-xl" />
        <SkeletonBlock className="h-5 w-full rounded-lg" />
        <SkeletonBlock className="h-5 w-full rounded-lg" />
        <SkeletonBlock className="h-5 w-5/6 rounded-lg" />
        <SkeletonBlock className="h-5 w-full rounded-lg" />
      </div>
    );
  }

  const art = data?.article;
  if (!art) {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border border-border bg-card p-10 text-center space-y-4">
        <i className="fa-solid fa-newspaper text-4xl text-muted" />
        <p className="text-sm font-bold text-ink">
          {lang === 'ar' ? 'تعذر العثور على هذا الخبر' : 'Article not found'}
        </p>
        <Link
          to="/news"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-extrabold"
        >
          <i className={`fa-solid ${lang === 'ar' ? 'fa-arrow-right' : 'fa-arrow-left'}`} />
          <span>{lang === 'ar' ? 'العودة إلى الأخبار' : 'Back to News'}</span>
        </Link>
      </div>
    );
  }

  const paragraphs: string[] = (
    (lang === 'ar' && art.paragraphsAr?.length ? art.paragraphsAr : art.paragraphs) || [
      lang === 'ar' ? art.bodyAr || art.summaryAr : art.bodyEn || art.summaryEn,
    ]
  ).filter(Boolean);

  const related = (relatedData?.news || []).filter((n: any) => n._id !== id).slice(0, 4);

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
      <article className="rounded-3xl border border-border bg-card overflow-hidden shadow-lg">
        {/* Top Back Navigation */}
        <div className="px-5 py-3.5 border-b border-border bg-bg/60 flex items-center justify-between gap-3">
          <Link
            to="/news"
            className="inline-flex items-center gap-2 text-xs font-extrabold text-primary hover:underline"
          >
            <i className={`fa-solid ${lang === 'ar' ? 'fa-arrow-right' : 'fa-arrow-left'}`} />
            <span>{lang === 'ar' ? 'العودة إلى جميع الأخبار' : 'Back to All News'}</span>
          </Link>
          <span className="px-2.5 py-1 rounded-full bg-live/15 text-live text-[11px] font-extrabold">
            <i className="fa-solid fa-rss me-1" />
            {art.sourceName || 'MyKickOff News'}
          </span>
        </div>

        {/* Full Hero Image */}
        {art.imageUrl && (
          <div className="w-full max-h-[420px] overflow-hidden bg-bg border-b border-border">
            <img
              src={art.imageUrl}
              alt={art.titleEn || ''}
              className="w-full h-full max-h-[420px] object-cover"
            />
          </div>
        )}

        {/* Complete Article Header + Multi-Paragraph Story */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
              <span className="px-2.5 py-0.5 rounded-full bg-primary/15 text-primary font-extrabold">
                {art.region === 'ARABIC'
                  ? lang === 'ar'
                    ? 'خبر عربي'
                    : 'Arabic News'
                  : lang === 'ar'
                  ? 'خبر عالمي'
                  : 'Global News'}
              </span>
              {art.byline && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <i className="fa-solid fa-pen-nib text-primary" />
                  {art.byline}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <i className="fa-regular fa-clock text-live" />
                {new Date(art.publishedAt || Date.now()).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB')}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-ink leading-snug">
              {lang === 'ar' ? art.titleAr || art.titleEn : art.titleEn || art.titleAr}
            </h1>

            {(art.summaryAr || art.summaryEn) && paragraphs.length > 1 && (
              <p className="text-sm sm:text-base font-semibold text-muted leading-relaxed border-s-4 border-s-primary ps-4 py-1">
                {lang === 'ar' ? art.summaryAr || art.summaryEn : art.summaryEn || art.summaryAr}
              </p>
            )}
          </div>

          <div className="space-y-5 text-base text-ink/95 leading-9 border-t border-border pt-6">
            {paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>
      </article>

      {/* Related Stories Sidebar */}
      <aside className="rounded-3xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-sm font-extrabold text-ink flex items-center gap-2">
          <i className="fa-solid fa-bolt text-live" />
          {lang === 'ar' ? 'أخبار أخرى قد تهمك' : 'More Football News'}
        </h2>
        <div className="space-y-3">
          {related.map((n: any) => (
            <Link
              key={n._id}
              to={`/news/${encodeURIComponent(n._id)}`}
              className="flex items-center gap-3 p-2.5 rounded-2xl bg-bg border border-border/70 hover:border-primary transition-colors group"
            >
              {n.imageUrl ? (
                <img
                  src={n.imageUrl}
                  alt={n.titleEn}
                  loading="lazy"
                  className="w-16 h-14 rounded-xl object-cover shrink-0"
                />
              ) : (
                <div className="w-16 h-14 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                  <i className="fa-solid fa-newspaper text-primary" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold text-primary mb-0.5">{n.sourceName}</div>
                <div className="text-xs font-bold text-ink group-hover:text-primary line-clamp-2 leading-snug">
                  {lang === 'ar' ? n.titleAr : n.titleEn}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </aside>
    </div>
  );
};
