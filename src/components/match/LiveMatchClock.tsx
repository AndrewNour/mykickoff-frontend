import React, { useEffect, useState } from 'react';
import { usePrefsStore } from '../../store/usePrefsStore';

interface LiveMatchClockProps {
  status: string;
  minute: number;
  clockSeconds?: number;
  addedTime?: number;
  period?: number;
  displayClock?: string;
  syncedAt?: number;
  variant?: 'ring' | 'pill';
}

export const LiveMatchClock: React.FC<LiveMatchClockProps> = ({
  status,
  minute,
  clockSeconds,
  addedTime,
  period = 1,
  displayClock,
  syncedAt,
  variant = 'pill',
}) => {
  const { lang } = usePrefsStore();

  const computeCurrentSec = () => {
    const baseSec =
      typeof clockSeconds === 'number' && clockSeconds > 0
        ? clockSeconds
        : Math.max(0, minute) * 60;
    if (status !== 'LIVE') return baseSec;
    const elapsed = syncedAt ? Math.max(0, Math.floor((Date.now() - syncedAt) / 1000)) : 0;
    // Cap drift between 5s polls so clock ticks smoothly without jumping ahead of reality
    return baseSec + Math.min(elapsed, 59);
  };

  const [totalSec, setTotalSec] = useState<number>(computeCurrentSec);

  useEffect(() => {
    setTotalSec(computeCurrentSec());
    if (status !== 'LIVE') return;
    const id = setInterval(() => {
      setTotalSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [status, minute, clockSeconds, syncedAt]);

  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const formattedClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  // Detect stoppage/added time from either explicit addedTime OR displayClock like "90'+6'" / "45'+4'"
  const extraFromDisplay = (() => {
    const m = String(displayClock || '').match(/\+\s*(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  })();
  const extraMin = Math.max(addedTime || 0, extraFromDisplay);

  const periodLabel = (() => {
    if (period >= 4) return lang === 'ar' ? 'شوط إضافي ثاني' : 'Extra Time 2nd';
    if (period === 3) return lang === 'ar' ? 'شوط إضافي أول' : 'Extra Time 1st';
    if (period === 2 || mins > 45) return lang === 'ar' ? 'الشوط الثاني' : '2nd Half';
    return lang === 'ar' ? 'الشوط الأول' : '1st Half';
  })();

  if (variant === 'ring') {
    const maxReg = period >= 3 ? 120 : 90;
    const progress = Math.min(1, mins / maxReg);
    const radius = 29;
    const circ = 2 * Math.PI * radius;
    const offset = circ * (1 - progress);

    return (
      <div className="flex flex-col items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-live/15 border border-live/40 text-live text-[11px] font-extrabold">
          <span className="w-1.5 h-1.5 rounded-full bg-live animate-pulse" />
          <span>{periodLabel}</span>
        </span>

        <div className="relative w-16 h-16 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 68 68">
            <circle cx="34" cy="34" r={radius} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="4" />
            <circle
              cx="34"
              cy="34"
              r={radius}
              fill="none"
              stroke="#84cc16"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              className="transition-all duration-700"
            />
          </svg>
          <span className="absolute text-sm font-black tabular-nums text-live tracking-tight">
            {formattedClock}
          </span>
        </div>

        {extraMin > 0 && (
          <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-400 text-[11px] font-black tabular-nums">
            +{extraMin}' {lang === 'ar' ? 'وقت بدل ضائع' : 'Added Time'}
          </span>
        )}
      </div>
    );
  }

  // Compact Pill variant (for MatchCard & FeaturedMatchHero)
  return (
    <span className="inline-flex items-center gap-1 tabular-nums font-extrabold text-live">
      <span className="w-1.5 h-1.5 rounded-full bg-live animate-pulse" />
      <span>{formattedClock}</span>
      {extraMin > 0 && (
        <span className="px-1 py-0.2 rounded bg-amber-500/20 text-amber-400 text-[9px] font-black">
          +{extraMin}
        </span>
      )}
    </span>
  );
};
