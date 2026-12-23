import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePrefsStore } from '../../store/usePrefsStore';

interface ThemedDatePickerProps {
  value: string; // YYYY-MM-DD
  todayYmd: string;
  isActive: boolean;
  label: string;
  onChange: (ymd: string) => void;
}

const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS_AR = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
const WEEKDAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toYmd(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export const ThemedDatePicker: React.FC<ThemedDatePickerProps> = ({
  value,
  todayYmd,
  isActive,
  label,
  onChange,
}) => {
  const { lang } = usePrefsStore();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const [initY, initM] = useMemo(() => {
    const parts = (value || todayYmd).split('-').map(Number);
    return [parts[0] || new Date().getFullYear(), (parts[1] || 1) - 1];
  }, [value, todayYmd]);

  const [viewYear, setViewYear] = useState(initY);
  const [viewMonth, setViewMonth] = useState(initM);

  useEffect(() => {
    setViewYear(initY);
    setViewMonth(initM);
  }, [initY, initM]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const cells: { ymd: string; day: number; inCurrentMonth: boolean }[] = [];

    // Leading days from previous month
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const pm = viewMonth === 0 ? 11 : viewMonth - 1;
      const py = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({ ymd: toYmd(py, pm, d), day: d, inCurrentMonth: false });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ ymd: toYmd(viewYear, viewMonth, d), day: d, inCurrentMonth: true });
    }

    // Trailing days to complete 6 rows (42 cells) or 5 rows (35 cells)
    const targetLen = cells.length <= 35 ? 35 : 42;
    let nextD = 1;
    while (cells.length < targetLen) {
      const nm = viewMonth === 11 ? 0 : viewMonth + 1;
      const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({ ymd: toYmd(ny, nm, nextD), day: nextD, inCurrentMonth: false });
      nextD++;
    }
    return cells;
  }, [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const dt = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
  };

  const monthTitle =
    lang === 'ar' ? `${MONTHS_AR[viewMonth]} ${viewYear}` : `${MONTHS_EN[viewMonth]} ${viewYear}`;
  const weekdays = lang === 'ar' ? WEEKDAYS_AR : WEEKDAYS_EN;

  return (
    <div ref={rootRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
          isActive || open
            ? 'bg-primary text-white border-primary shadow-sm'
            : 'bg-bg border-border text-ink hover:border-primary'
        }`}
      >
        <i className="fa-solid fa-calendar-days text-xs" />
        <span className="tabular-nums">{label}</span>
      </button>

      {open && (
        <div
          className="absolute top-full mt-2 start-0 z-50 w-72 sm:w-80 rounded-2xl border border-border bg-card shadow-2xl p-4 space-y-3"
          role="dialog"
          aria-label="Date Picker"
        >
          {/* Month / Year Navigation Header */}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/80">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="w-8 h-8 rounded-xl bg-bg border border-border hover:border-primary text-ink flex items-center justify-center transition-colors"
              aria-label="Previous month"
            >
              <i className={`fa-solid ${lang === 'ar' ? 'fa-chevron-right' : 'fa-chevron-left'} text-xs`} />
            </button>

            <div className="text-sm font-black text-ink tabular-nums">{monthTitle}</div>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="w-8 h-8 rounded-xl bg-bg border border-border hover:border-primary text-ink flex items-center justify-center transition-colors"
              aria-label="Next month"
            >
              <i className={`fa-solid ${lang === 'ar' ? 'fa-chevron-left' : 'fa-chevron-right'} text-xs`} />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {weekdays.map((wd) => (
              <div key={wd} className="text-[11px] font-extrabold text-muted py-1">
                {wd}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="grid grid-cols-7 gap-1 text-center tabular-nums">
            {calendarCells.map((cell) => {
              const isSelected = cell.ymd === value;
              const isToday = cell.ymd === todayYmd;
              return (
                <button
                  key={cell.ymd}
                  type="button"
                  onClick={() => {
                    onChange(cell.ymd);
                    setOpen(false);
                  }}
                  className={`h-9 w-full rounded-xl text-xs font-bold transition-all relative flex items-center justify-center ${
                    isSelected
                      ? 'bg-primary text-white font-black shadow-md shadow-primary/30'
                      : isToday
                      ? 'bg-live/15 text-live border border-live/50 font-black hover:bg-live/25'
                      : cell.inCurrentMonth
                      ? 'text-ink hover:bg-cardHover'
                      : 'text-muted/40 hover:bg-cardHover/60'
                  }`}
                >
                  <span>{cell.day}</span>
                  {isToday && !isSelected && (
                    <span className="absolute bottom-1 w-1 h-1 rounded-full bg-live" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer Shortcuts */}
          <div className="flex items-center justify-between pt-2 border-t border-border/80">
            <button
              type="button"
              onClick={() => {
                onChange(todayYmd);
                setOpen(false);
              }}
              className="px-3 py-1.5 rounded-xl bg-live/15 border border-live/40 text-live hover:bg-live/25 text-xs font-extrabold transition-colors"
            >
              <i className="fa-solid fa-calendar-day me-1.5" />
              {lang === 'ar' ? 'اليوم' : 'Today'}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3 py-1.5 rounded-xl bg-bg border border-border text-muted hover:text-ink text-xs font-bold transition-colors"
            >
              {lang === 'ar' ? 'إغلاق' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
