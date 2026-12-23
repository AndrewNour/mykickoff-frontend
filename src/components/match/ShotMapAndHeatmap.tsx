import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MatchItem, ShotPoint } from '../../types/match';
import { usePrefsStore } from '../../store/usePrefsStore';

// Standalone Shot Map ONLY — Player Touch Heatmap now appears strictly on clicking a player in Lineups!
export const ShotMapAndHeatmap: React.FC<{ match: MatchItem }> = ({ match }) => {
  const { t } = useTranslation();
  const { lang } = usePrefsStore();
  const [activeShot, setActiveShot] = useState<ShotPoint | null>(null);

  const shots = match.shotMap || [];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
          <i className="fa-solid fa-crosshairs text-primary" />
          {t('match.shotMap')}
        </h3>
        <div className="flex items-center gap-3 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1 text-live">● {lang === 'ar' ? 'هدف' : 'Goal'}</span>
          <span className="inline-flex items-center gap-1 text-primary">● {lang === 'ar' ? 'تصدى' : 'Saved'}</span>
          <span className="inline-flex items-center gap-1 text-muted">● {lang === 'ar' ? 'خارج/حُجبت' : 'Off/Blk'}</span>
        </div>
      </div>

      <div dir="ltr" className="relative w-full max-w-2xl mx-auto aspect-[16/10] rounded-xl overflow-hidden border border-border bg-[#0f3d24]">
        <svg viewBox="0 0 100 64" className="w-full h-full">
          <rect x="2" y="2" width="96" height="60" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.5" />
          <line x1="50" y1="2" x2="50" y2="62" stroke="rgba(255,255,255,0.35)" strokeWidth="0.5" />
          <circle cx="50" cy="32" r="8" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.5" />
          <rect x="2" y="16" width="14" height="32" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.5" />
          <rect x="84" y="16" width="14" height="32" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.5" />

          {shots.map((s, idx) => {
            const cx = Math.max(4, Math.min(96, s.x));
            const cy = Math.max(4, Math.min(60, (s.y / 100) * 60 + 2));
            const r = Math.max(2, Math.min(4.8, 1.8 + s.xG * 4));
            const fill =
              s.outcome === 'GOAL'
                ? '#84cc16'
                : s.outcome === 'SAVED'
                ? '#3b82f6'
                : s.outcome === 'POST'
                ? '#f59e0b'
                : '#94a3b8';
            return (
              <g
                key={idx}
                onMouseEnter={() => setActiveShot(s)}
                onClick={() => setActiveShot(s)}
                className="cursor-pointer"
              >
                {s.outcome === 'GOAL' && <circle cx={cx} cy={cy} r={r + 2} fill="#84cc16" fillOpacity="0.28" />}
                <circle cx={cx} cy={cy} r={r} fill={fill} stroke="#0b0e14" strokeWidth="0.6" />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="min-h-[42px] max-w-2xl mx-auto rounded-xl bg-bg border border-border/70 px-3 py-2 text-xs flex items-center justify-between">
        {activeShot ? (
          <>
            <span className="font-bold text-ink">
              {activeShot.minute}' — {lang === 'ar' ? activeShot.playerNameAr : activeShot.playerNameEn} ({activeShot.outcome})
            </span>
            <span className="font-extrabold text-live tabular-nums">xG: {activeShot.xG.toFixed(2)}</span>
          </>
        ) : (
          <span className="text-muted">
            {shots.length > 0
              ? lang === 'ar'
                ? 'مرر أو اضغط على أي تسديدة لمعرفة اللاعب وقيمة الأهداف المتوقعة xG'
                : 'Hover or click any shot marker to inspect player & xG details'
              : lang === 'ar'
              ? 'ستظهر أماكن التسديدات مع توافر إحداثيات التسديد من المباراة'
              : 'Shot coordinates appear as shots are recorded in the match'}
          </span>
        )}
      </div>
    </div>
  );
};
