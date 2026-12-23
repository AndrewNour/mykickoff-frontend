import React from 'react';
import { useTranslation } from 'react-i18next';
import { Bandage, Ban, CalendarClock } from 'lucide-react';
import { AbsenceItem } from '../../types/match';
import { usePrefsStore } from '../../store/usePrefsStore';

export const AbsenceList: React.FC<{
  absences: AbsenceItem[];
  homeName: string;
  awayName: string;
}> = ({ absences, homeName, awayName }) => {
  const { t } = useTranslation();
  const { lang } = usePrefsStore();

  const homeAbs = absences.filter((a) => a.teamSide === 'home');
  const awayAbs = absences.filter((a) => a.teamSide === 'away');

  if (!absences.length) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 text-center text-xs text-muted">
        {lang === 'ar' ? 'لا توجد غيابات مسجلة في هذه المباراة' : 'No reported absences for this fixture'}
      </div>
    );
  }

  const renderGroup = (title: string, items: AbsenceItem[]) => (
    <div className="space-y-2.5">
      <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted">{title}</h4>
      {!items.length ? (
        <p className="text-xs text-muted/70">{lang === 'ar' ? 'صفوف مكتملة' : 'Full squad available'}</p>
      ) : (
        items.map((ab, idx) => (
          <div key={idx} className="rounded-xl border border-border bg-bg p-3 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span
                className={`p-1.5 rounded-lg mt-0.5 ${
                  ab.reasonType === 'SUSPENSION'
                    ? 'bg-red-500/15 text-red-400'
                    : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                {ab.reasonType === 'SUSPENSION' ? <Ban className="w-4 h-4" /> : <Bandage className="w-4 h-4" />}
              </span>
              <div>
                <div className="text-sm font-bold text-ink">
                  {lang === 'ar' ? ab.playerNameAr : ab.playerNameEn}
                </div>
                <div className="text-xs text-muted mt-0.5">
                  {lang === 'ar' ? ab.reasonAr : ab.reasonEn}
                </div>
              </div>
            </div>
            {ab.expectedReturnDate && (
              <div className="text-end shrink-0">
                <div className="text-[10px] text-muted flex items-center gap-1 justify-end">
                  <CalendarClock className="w-3 h-3" />
                  {t('match.expectedReturn')}
                </div>
                <div className="text-xs font-bold text-primary tabular-nums mt-0.5">
                  {new Date(ab.expectedReturnDate).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
        <Bandage className="w-4 h-4 text-red-400" />
        {t('match.absences')}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderGroup(homeName, homeAbs)}
        {renderGroup(awayName, awayAbs)}
      </div>
    </div>
  );
};
