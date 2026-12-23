import React, { useState } from 'react';
import { usePrefsStore } from '../../store/usePrefsStore';

export interface HighlightProps {
  videoId: string;
  title: string;
  source: 'bein' | 'onsport';
  thumbnailUrl: string;
  durationSec: number;
  embeddable: boolean;
}

export const HighlightCard: React.FC<HighlightProps> = ({
  videoId,
  title,
  source,
  thumbnailUrl,
  durationSec,
  embeddable,
}) => {
  const { lang } = usePrefsStore();
  const [play, setPlay] = useState(false);
  const mins = Math.floor(durationSec / 60);
  const secs = String(durationSec % 60).padStart(2, '0');

  return (
    <div className="rounded-2xl overflow-hidden bg-card border border-border hover:border-primary/60 transition-all shadow-sm">
      <div className="relative aspect-video bg-[#0b0e14]">
        {play && embeddable ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={title}
            loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() =>
              embeddable
                ? setPlay(true)
                : window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank', 'noopener,noreferrer')
            }
            className="w-full h-full relative group block text-start"
          >
            {thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt={title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-bg">
                <i className="fa-brands fa-youtube text-4xl text-red-500" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <div
                className={`w-14 h-14 rounded-full text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform ${
                  embeddable ? 'bg-primary/90' : 'bg-red-600/95'
                }`}
              >
                <i className={`fa-solid ${embeddable ? 'fa-play ms-0.5' : 'fa-arrow-up-right-from-square'} text-lg`} />
              </div>
            </div>
            <span className="absolute bottom-2 end-2 px-2 py-0.5 text-xs font-extrabold rounded-md bg-black/80 text-white tabular-nums">
              {mins}:{secs}
            </span>
            <span
              className={`absolute top-2 start-2 px-2.5 py-0.5 text-[11px] font-black rounded-md text-white shadow ${
                source === 'bein' ? 'bg-[#6d28d9]' : 'bg-[#2563eb]'
              }`}
            >
              <i className="fa-solid fa-tv me-1" />
              {source === 'bein' ? 'beIN SPORTS' : 'ON Sport'}
            </span>
            {!embeddable && (
              <span className="absolute bottom-2 start-2 px-2.5 py-1 text-[11px] font-extrabold rounded-lg bg-red-600/95 text-white shadow-md inline-flex items-center gap-1.5">
                <i className="fa-brands fa-youtube text-xs" />
                <span>{lang === 'ar' ? 'مشاهدة على YouTube' : 'Watch on YouTube'}</span>
              </span>
            )}
          </button>
        )}
      </div>
      <div className="p-3.5 text-sm font-bold text-ink line-clamp-2 leading-snug">{title}</div>
    </div>
  );
};
