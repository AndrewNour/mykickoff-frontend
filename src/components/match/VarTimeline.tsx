import React from 'react';
import { useTranslation } from 'react-i18next';
import { VarEvent } from '../../types/match';
import { usePrefsStore } from '../../store/usePrefsStore';

export const VarTimeline: React.FC<{ events: VarEvent[] }> = ({ events }) => {
  const { t } = useTranslation();
  const { lang } = usePrefsStore();

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
          <i className="fa-solid fa-tv text-amber-400" />
          {t('match.varTracker')}
        </h3>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 tabular-nums">
          {events.length} {lang === 'ar' ? 'مراجعات' : 'Reviews'}
        </span>
      </div>

      {!events.length ? (
        <p className="text-xs text-muted py-4 text-center">{t('match.noVar')}</p>
      ) : (
        <div className="space-y-3">
          {events.map((ev, idx) => {
            const badgeStyle =
              ev.status === 'DISALLOWED'
                ? 'bg-red-500/15 text-red-400 border-red-500/30'
                : ev.status === 'CONFIRMED'
                ? 'bg-live/15 text-live border-live/30'
                : ev.status === 'OVERTURNED'
                ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                : 'bg-primary/15 text-primary border-primary/30';

            const iconCls =
              ev.status === 'DISALLOWED'
                ? 'fa-solid fa-circle-xmark'
                : ev.status === 'CONFIRMED'
                ? 'fa-solid fa-circle-check'
                : ev.status === 'OVERTURNED'
                ? 'fa-solid fa-arrows-rotate'
                : 'fa-solid fa-triangle-exclamation';

            const statusLabel =
              lang === 'ar'
                ? ev.status === 'DISALLOWED'
                  ? 'تم إلغاء الهدف'
                  : ev.status === 'CONFIRMED'
                  ? 'تم تأكيد القرار'
                  : ev.status === 'OVERTURNED'
                  ? 'تم تعديل القرار'
                  : 'قيد المراجعة'
                : ev.status;

            return (
              <div key={idx} className="rounded-2xl border border-border bg-bg p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-lg bg-card border border-border text-xs font-extrabold tabular-nums text-ink">
                      {ev.minute}'
                    </span>
                    <span className="text-xs font-bold text-ink">
                      {lang === 'ar' ? ev.playerNameAr : ev.playerNameEn}
                    </span>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeStyle}`}>
                    <i className={`${iconCls} text-xs`} />
                    {statusLabel}
                  </span>
                </div>
                <div className="text-sm font-bold text-ink">
                  {lang === 'ar' ? ev.decisionAr : ev.decisionEn}
                </div>
                <p className="text-xs text-muted leading-relaxed bg-card/80 p-2.5 rounded-xl border border-border/60">
                  <strong className="text-ink me-1">
                    {lang === 'ar' ? 'سبب القرار:' : 'Decision Reason:'}
                  </strong>
                  {lang === 'ar' ? ev.reasonAr : ev.reasonEn}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
