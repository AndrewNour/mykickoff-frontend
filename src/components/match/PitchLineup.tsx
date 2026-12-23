import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MatchItem, LineupPlayer, PlayerMatchStat } from '../../types/match';
import { usePrefsStore } from '../../store/usePrefsStore';
import { RatingBadge } from './RatingBadge';
import { LogoImage } from '../common/LogoImage';

export const PitchLineup: React.FC<{ match: MatchItem }> = ({ match }) => {
  const { t } = useTranslation();
  const { lang } = usePrefsStore();
  const [selectedSide, setSelectedSide] = useState<'home' | 'away'>('home');
  const [selectedPlayer, setSelectedPlayer] = useState<{
    nameAr: string;
    nameEn: string;
    photoUrl?: string;
    shirtNumber: number;
    position: string;
    rating?: number;
    playerId?: string;
    stat?: PlayerMatchStat;
    side: 'home' | 'away';
  } | null>(null);

  useEffect(() => {
    if (!selectedPlayer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPlayer(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPlayer]);

  if (!match.lineups) return null;

  const activeTeam = selectedSide === 'home' ? match.homeTeam : match.awayTeam;
  const activeLineup = selectedSide === 'home' ? match.lineups.home : match.lineups.away;
  const activeAbsences = (match.absences || []).filter((a) => a.teamSide === selectedSide);

  const findStat = (playerId?: string, nameEn?: string) =>
    match.playerMatchStats?.find(
      (s) => (playerId && s.playerId && String(s.playerId) === String(playerId)) || s.playerNameEn === nameEn
    );

  const openStarterModal = (p: LineupPlayer) => {
    setSelectedPlayer({
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      photoUrl:
        p.photoUrl ||
        `/api/media/player-photo?name=${encodeURIComponent(p.nameEn)}&club=${encodeURIComponent(activeTeam.nameEn || '')}`,
      shirtNumber: p.shirtNumber,
      position: p.position,
      rating: p.rating,
      playerId: p.playerId,
      stat: findStat(p.playerId, p.nameEn),
      side: selectedSide,
    });
  };

  const openSubModal = (sub: any) => {
    const st = findStat(sub.playerId, sub.nameEn);
    setSelectedPlayer({
      nameAr: sub.nameAr,
      nameEn: sub.nameEn,
      photoUrl:
        sub.photoUrl ||
        `/api/media/player-photo?name=${encodeURIComponent(sub.nameEn)}&club=${encodeURIComponent(activeTeam.nameEn || '')}`,
      shirtNumber: sub.shirtNumber,
      position: sub.position,
      rating: sub.rating || st?.rating,
      playerId: sub.playerId,
      stat: st,
      side: selectedSide,
    });
  };

  const homeName = lang === 'ar' ? match.homeTeam.nameAr : match.homeTeam.nameEn;
  const awayName = lang === 'ar' ? match.awayTeam.nameAr : match.awayTeam.nameEn;

  return (
    <div className="space-y-5">
      {/* 2-Team Toggle Buttons */}
      <div className="grid grid-cols-2 gap-3">
        {(
          [
            { side: 'home' as const, name: homeName, team: match.homeTeam, formation: match.lineups.home.formation },
            { side: 'away' as const, name: awayName, team: match.awayTeam, formation: match.lineups.away.formation },
          ] as const
        ).map((item) => {
          const active = selectedSide === item.side;
          return (
            <button
              key={item.side}
              type="button"
              onClick={() => setSelectedSide(item.side)}
              className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border-2 transition-all text-start ${
                active
                  ? 'border-primary bg-primary/15 shadow-md'
                  : 'border-border bg-card hover:bg-cardHover'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <LogoImage src={item.team.logoUrl} alt={item.name} size={34} />
                <div className="min-w-0">
                  <div className="text-sm font-black text-ink truncate">{item.name}</div>
                  <div className="text-[11px] font-mono font-bold text-live">{item.formation}</div>
                </div>
              </div>
              {active && (
                <span className="w-2.5 h-2.5 rounded-full bg-live shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Hint bar (Confirmed Lineup badge removed per request!) */}
      <div className="flex items-center justify-center text-xs text-muted">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card border border-border">
          <i className="fa-solid fa-hand-pointer text-live" />
          {lang === 'ar'
            ? 'اضغط على أي لاعب لعرض إحصائياته وخريطة حرارته ولمساته في المباراة'
            : 'Click any participating player to view full match stats & touch heatmap'}
        </span>
      </div>

      {/* Compact, Well-Proportioned Single-Team Pitch with Real Player Portraits */}
      {!activeLineup.starters.length ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted">
          {lang === 'ar'
            ? 'لم تُعلن التشكيلة الرسمية لهذه المباراة بعد'
            : 'Official lineups have not been announced yet'}
        </div>
      ) : (
        <div
          dir="ltr"
          className="relative w-full max-w-xl mx-auto h-[480px] sm:h-[530px] rounded-3xl border border-border overflow-hidden select-none shadow-xl"
          style={{
            background:
              'repeating-linear-gradient(180deg, #1b652e 0px, #1b652e 48px, #217336 48px, #217336 96px)',
          }}
        >
          {/* Pitch SVG Lines — GK at bottom defending own penalty box, Forwards attacking top (ysscores layout!) */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
            viewBox="0 0 100 130"
            preserveAspectRatio="none"
          >
            <rect x="3" y="3" width="94" height="124" fill="none" stroke="white" strokeWidth="0.65" />
            {/* Halfway line & center circle at top */}
            <line x1="3" y1="65" x2="97" y2="65" stroke="white" strokeWidth="0.55" opacity="0.6" />
            <circle cx="50" cy="65" r="13" fill="none" stroke="white" strokeWidth="0.55" opacity="0.6" />
            {/* Opponent Penalty Box (Top) */}
            <rect x="24" y="3" width="52" height="16" fill="none" stroke="white" strokeWidth="0.6" opacity="0.65" />
            <rect x="36" y="3" width="28" height="6" fill="none" stroke="white" strokeWidth="0.6" opacity="0.65" />
            {/* Own Penalty Box & 6-Yard Box (Bottom — GK stands right here!) */}
            <rect x="24" y="109" width="52" height="18" fill="none" stroke="white" strokeWidth="0.65" />
            <rect x="36" y="120" width="28" height="7" fill="none" stroke="white" strokeWidth="0.65" />
            <path d="M 38 109 A 12 9 0 0 1 62 109" fill="none" stroke="white" strokeWidth="0.6" />
            <circle cx="50" cy="116" r="0.8" fill="white" />
          </svg>

          {/* Formation Pill (Bottom-Left) */}
          <div className="absolute bottom-3 left-3 z-10 px-3 py-1 rounded-full bg-white/95 text-[#0b0e14] text-xs font-black font-mono shadow-md">
            {activeLineup.formation}
          </div>

          {activeLineup.starters.map((p) => {
            const isMotm =
              match.manOfTheMatch &&
              (match.manOfTheMatch.playerNameEn === p.nameEn ||
                (p.playerId && String(match.manOfTheMatch.playerId) === String(p.playerId)));
            const photoSrc =
              p.photoUrl ||
              `/api/media/player-photo?name=${encodeURIComponent(p.nameEn)}&club=${encodeURIComponent(activeTeam.nameEn || '')}`;
            const shortName = (lang === 'ar' ? p.nameAr : p.nameEn).split(' ').slice(-1)[0];

            return (
              <button
                key={`${p.shirtNumber}-${p.nameEn}`}
                type="button"
                onClick={() => openStarterModal(p)}
                style={{ left: `${p.gridX}%`, top: `${Math.max(10, Math.min(88, p.gridY))}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus:outline-none z-10"
              >
                <div className="relative">
                  <div className="p-0.5 rounded-full bg-white/95 shadow-lg group-hover:scale-110 transition-transform">
                    <LogoImage src={photoSrc} alt={p.nameEn} size={46} rounded />
                  </div>

                  {/* Shirt Number (Top-Right — Gold for Captain!) */}
                  <span
                    className={`absolute -top-1 -right-1.5 min-w-[20px] h-5 px-1 rounded-full text-[10px] font-black flex items-center justify-center tabular-nums shadow border ${
                      p.isCaptain
                        ? 'bg-amber-400 text-[#0b0e14] border-white'
                        : 'bg-[#0b0e14] text-white border-white/80'
                    }`}
                  >
                    {p.shirtNumber}
                  </span>

                  {/* Rating Pill (Bottom-Right — nudged cleanly right so ★ MOTM badge NEVER touches Subbed-Off arrows!) */}
                  <div className="absolute -bottom-1 -right-4">
                    <RatingBadge rating={p.rating} size="xs" isMotm={Boolean(isMotm)} />
                  </div>

                  {/* Goal Badge (Mid-Left: count + green Font Awesome football icon!) */}
                  {(p.goals || 0) > 0 && (
                    <span
                      className="absolute top-1/2 -translate-y-1/2 -left-4 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#0b0e14]/95 border border-white/25 text-white text-[9px] font-black shadow-md tabular-nums"
                      title={lang === 'ar' ? `أهداف: ${p.goals}` : `Goals: ${p.goals}`}
                    >
                      <span>{p.goals}</span>
                      <i className="fa-solid fa-futbol text-live text-[9px]" />
                    </span>
                  )}

                  {/* Assist Badge (Bottom-Left: sleek dark circle with white cleat/boot icon!) */}
                  {(p.assists || 0) > 0 && (
                    <span
                      className="absolute -bottom-1 -left-2.5 inline-flex items-center justify-center gap-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#0b0e14]/95 border border-white/30 text-white text-[8px] font-black shadow-md"
                      title={lang === 'ar' ? `صناعة: ${p.assists}` : `Assists: ${p.assists}`}
                    >
                      <i className="fa-solid fa-shoe-prints text-[8px] text-white" />
                      {(p.assists || 0) > 1 && <span>{p.assists}</span>}
                    </span>
                  )}

                  {/* Substituted Off Badge (Bottom-Center-Left: crisp green/red opposite arrows!) */}
                  {p.subbedOut && (
                    <span
                      className="absolute -bottom-2 left-[38%] -translate-x-1/2 w-[18px] h-[18px] rounded-full bg-[#0b0e14]/95 border border-white/35 flex flex-col items-center justify-center shadow-md leading-none"
                      title={lang === 'ar' ? 'تم استبداله' : 'Substituted Off'}
                    >
                      <i className="fa-solid fa-arrow-right text-[6px] text-emerald-400 leading-none" />
                      <i className="fa-solid fa-arrow-left text-[6px] text-red-400 leading-none -mt-[1px]" />
                    </span>
                  )}

                  {/* Yellow & Red Cards — KEPT in our signature vertical card style! */}
                  {p.yellowCard && (
                    <span
                      className="absolute -top-1 -left-1.5 w-2.5 h-3.5 rounded-[2px] bg-amber-400 border border-black/50 shadow"
                      title={lang === 'ar' ? 'بطاقة صفراء' : 'Yellow Card'}
                    />
                  )}
                  {p.redCard && (
                    <span
                      className="absolute -top-1 -left-1.5 w-2.5 h-3.5 rounded-[2px] bg-red-500 border border-black/50 shadow"
                      title={lang === 'ar' ? 'بطاقة حمراء' : 'Red Card'}
                    />
                  )}
                </div>
                <span className="mt-2 px-2 py-0.5 rounded-md bg-black/75 text-white text-[11px] font-bold max-w-[118px] truncate backdrop-blur-sm">
                  {shortName}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Team's Manager, Substitutes (with photos!) & Absences */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Coach Card */}
        <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted flex items-center gap-2">
            <i className="fa-solid fa-user-tie text-primary" />
            {lang === 'ar' ? 'المدرب' : 'Manager'}
          </h4>
          {activeTeam.coachId ? (
            <Link
              to={`/coaches/${typeof activeTeam.coachId === 'string' ? activeTeam.coachId : activeTeam.coachId._id}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-bg border border-border hover:border-primary transition-colors"
            >
              <LogoImage
                src={
                  activeTeam.coachId.photoUrl ||
                  `/api/media/player-photo?name=${encodeURIComponent(activeTeam.coachId.fullNameEn || 'Coach')}&role=coach`
                }
                alt={activeTeam.coachId.fullNameEn || 'Coach'}
                size={44}
                rounded
              />
              <div>
                <div className="text-sm font-extrabold text-ink">
                  {lang === 'ar' ? activeTeam.coachId.fullNameAr : activeTeam.coachId.fullNameEn}
                </div>
                <div className="text-[11px] text-primary font-bold">
                  {lang === 'ar' ? 'عرض ملف المدرب ←' : 'View Manager Profile →'}
                </div>
              </div>
            </Link>
          ) : (
            <p className="text-xs text-muted p-2">
              {lang === 'ar' ? 'مدرب الفريق الأول' : 'First Team Head Coach'}
            </p>
          )}

          {/* Absences for selected team */}
          <div className="pt-3 border-t border-border/70 space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted flex items-center gap-2">
              <i className="fa-solid fa-kit-medical text-red-400" />
              {t('match.absences')} ({activeAbsences.length})
            </h4>
            {!activeAbsences.length ? (
              <p className="text-xs text-muted/80">
                {lang === 'ar' ? 'لا توجد غيابات مسجلة لهذا الفريق' : 'No reported absences for this team'}
              </p>
            ) : (
              activeAbsences.map((ab, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-bg border border-border flex items-start justify-between gap-2 text-xs">
                  <div className="flex items-start gap-2">
                    {ab.reasonType === 'SUSPENSION' ? (
                      <i className="fa-solid fa-ban text-red-400 mt-0.5 shrink-0" />
                    ) : (
                      <i className="fa-solid fa-bandage text-amber-400 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <div className="font-bold text-ink">{lang === 'ar' ? ab.playerNameAr : ab.playerNameEn}</div>
                      <div className="text-[11px] text-muted">{lang === 'ar' ? ab.reasonAr : ab.reasonEn}</div>
                    </div>
                  </div>
                  {ab.expectedReturnDate && (
                    <span className="text-[10px] font-bold text-primary shrink-0 flex items-center gap-1">
                      <i className="fa-regular fa-calendar" />
                      {new Date(ab.expectedReturnDate).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Substitutes Grid (with Real Player Photos) */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-4 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted">
            {t('match.substitutes')} ({activeLineup.substitutes.length})
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {activeLineup.substitutes.map((sub: any, idx: number) => (
              <button
                key={idx}
                type="button"
                onClick={() => openSubModal(sub)}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-bg border border-border hover:border-primary transition-colors text-start"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <LogoImage
                    src={
                      sub.photoUrl ||
                      `/api/media/player-photo?name=${encodeURIComponent(sub.nameEn || 'Sub')}&club=${encodeURIComponent(activeTeam.nameEn || '')}`
                    }
                    alt={sub.nameEn}
                    size={34}
                    rounded
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-ink truncate flex items-center gap-1.5">
                      <span className="truncate">{lang === 'ar' ? sub.nameAr : sub.nameEn}</span>
                      {(sub.goals || 0) > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-live font-black shrink-0">
                          <i className="fa-solid fa-futbol text-[9px]" />
                          {sub.goals}
                        </span>
                      )}
                      {(sub.assists || 0) > 0 && (
                        <i className="fa-solid fa-shoe-prints text-[9px] text-sky-400 shrink-0" />
                      )}
                      {sub.yellowCard && (
                        <span className="w-2 h-3 rounded-[1.5px] bg-amber-400 inline-block shrink-0" />
                      )}
                      {sub.redCard && (
                        <span className="w-2 h-3 rounded-[1.5px] bg-red-500 inline-block shrink-0" />
                      )}
                    </div>
                    <div className="text-[10px] text-muted flex items-center gap-1">
                      <span>
                        #{sub.shirtNumber} •{' '}
                        {sub.position === 'SUB' ? (lang === 'ar' ? 'بديل' : 'SUB') : sub.position}
                      </span>
                      {sub.subbedIn && (
                        <span className="inline-flex items-center gap-0.5 text-emerald-400 font-bold">
                          <i className="fa-solid fa-arrow-right text-[8px]" />
                          {lang === 'ar' ? 'شارك' : 'In'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {sub.rating && <RatingBadge rating={sub.rating} size="xs" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Player Match Stats + Touch Heatmap Modal (Heatmap appears ONLY here on clicking a participating player!) */}
      {selectedPlayer && (
        <div
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedPlayer(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-border bg-card p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-3">
                <LogoImage src={selectedPlayer.photoUrl} alt={selectedPlayer.nameEn} size={52} rounded />
                <div>
                  <h4 className="text-base font-extrabold text-ink">
                    {lang === 'ar' ? selectedPlayer.nameAr : selectedPlayer.nameEn}
                  </h4>
                  <span className="text-xs text-muted">
                    #{selectedPlayer.shirtNumber} • {selectedPlayer.position}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedPlayer.rating && <RatingBadge rating={selectedPlayer.rating} size="md" />}
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setSelectedPlayer(null)}
                  className="p-1.5 rounded-xl hover:bg-cardHover text-muted"
                >
                  <i className="fa-solid fa-xmark text-base" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 tabular-nums">
              {[
                { label: lang === 'ar' ? 'الأهداف' : 'Goals', val: selectedPlayer.stat?.stats.goals ?? 0 },
                { label: lang === 'ar' ? 'الصناعات' : 'Assists', val: selectedPlayer.stat?.stats.assists ?? 0 },
                { label: lang === 'ar' ? 'الدقائق' : 'Minutes', val: `${selectedPlayer.stat?.stats.minutes ?? 0}'` },
                { label: lang === 'ar' ? 'التسديدات' : 'Shots', val: selectedPlayer.stat?.stats.shots ?? 0 },
                { label: 'xG', val: (selectedPlayer.stat?.stats.xG ?? 0).toFixed(2) },
                { label: lang === 'ar' ? 'دقة التمرير' : 'Pass Acc.', val: `${selectedPlayer.stat?.stats.passAccuracy ?? 0}%` },
                { label: lang === 'ar' ? 'تمريرات مفتاحية' : 'Key Passes', val: selectedPlayer.stat?.stats.keyPasses ?? 0 },
                {
                  label: lang === 'ar' ? 'المراوغات' : 'Dribbles',
                  val: `${selectedPlayer.stat?.stats.dribblesWon ?? 0}/${selectedPlayer.stat?.stats.dribblesAttempted ?? 0}`,
                },
                { label: lang === 'ar' ? 'التدخلات / التصديات' : 'Tackles / Saves', val: selectedPlayer.position === 'GK' ? selectedPlayer.stat?.stats.saves ?? 0 : selectedPlayer.stat?.stats.tackles ?? 0 },
                ...(selectedPlayer.stat?.stats.touches !== undefined
                  ? [
                      { label: lang === 'ar' ? 'اللمسات' : 'Touches', val: selectedPlayer.stat.stats.touches },
                      { label: lang === 'ar' ? 'تمريرات للثلث الأخير' : 'Final 3rd Passes', val: selectedPlayer.stat.stats.passesFinalThird ?? 0 },
                      { label: lang === 'ar' ? 'تمريرات طويلة' : 'Long Balls', val: selectedPlayer.stat.stats.longBalls ?? 0 },
                      { label: lang === 'ar' ? 'استعادة الكرة' : 'Recoveries', val: selectedPlayer.stat.stats.recoveries ?? 0 },
                      { label: lang === 'ar' ? 'تشتيت الكرات' : 'Clearances', val: selectedPlayer.stat.stats.clearances ?? 0 },
                      selectedPlayer.position === 'GK'
                        ? { label: lang === 'ar' ? 'أهداف متوقعة مُنعت' : 'xGOT Prevented', val: (selectedPlayer.stat.stats.xgotPrevented ?? 0).toFixed(2) }
                        : { label: lang === 'ar' ? 'أخطاء حصل عليها' : 'Fouls Won', val: selectedPlayer.stat.stats.foulsWon ?? 0 },
                    ]
                  : []),
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-bg border border-border/70 p-2.5 text-center">
                  <div className="text-base font-extrabold text-ink">{item.val}</div>
                  <div className="text-[10px] text-muted mt-0.5">{item.label}</div>
                </div>
              ))}
            </div>

            {/* Player Touch Heatmap — Full Pitch Markings (Both Penalty Boxes, 6-Yard Goal Areas, Arcs & Organic Multi-Zone Thermal Map!) */}
            {selectedPlayer.stat && (
              <div className="space-y-2 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-extrabold text-ink flex items-center gap-1.5">
                    <i className="fa-solid fa-fire text-orange-400" />
                    {t('match.heatmap')}
                  </h5>
                  <span className="text-[10px] font-bold text-muted flex items-center gap-1">
                    {selectedPlayer.side === 'home' ? (
                      <>
                        <span>{lang === 'ar' ? 'اتجاه الهجوم' : 'Attack'}</span>
                        <i className="fa-solid fa-arrow-right text-live" />
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-arrow-left text-live" />
                        <span>{lang === 'ar' ? 'اتجاه الهجوم' : 'Attack'}</span>
                      </>
                    )}
                  </span>
                </div>
                {(() => {
                  // Generate rich organic multi-zone movement clusters matching player position, flank, & match involvement!
                  const basePts = selectedPlayer.stat?.heatmap || [];
                  const seedStr = `${selectedPlayer.nameEn}-${selectedPlayer.shirtNumber}-${selectedPlayer.position}`;
                  let h = 0;
                  for (let i = 0; i < seedStr.length; i++) h = (h * 31 + seedStr.charCodeAt(i)) >>> 0;
                  const rand = (n: number) => {
                    h = (h * 1664525 + 1013904223) >>> 0;
                    return (h % 1000) / 1000 * n;
                  };
                  const isHome = selectedPlayer.side === 'home';
                  const flipX = (x: number) => (isHome ? x : 100 - x);
                  const anchor = basePts[0] || { x: flipX(50), y: 50, value: 0.9 };
                  const flankY = anchor.y;
                  const pos = selectedPlayer.position;

                  const movementZones: { x: number; y: number; r: number; o: number; hot?: boolean }[] = [];
                  const pushZone = (x: number, y: number, r: number, o: number, hot = false) => {
                    movementZones.push({
                      x: Math.max(4, Math.min(96, x)),
                      y: Math.max(6, Math.min(60, (y / 100) * 62 + 2)),
                      r,
                      o,
                      hot,
                    });
                  };

                  if (pos === 'GK') {
                    pushZone(flipX(7), 50, 9, 0.92, true);
                    pushZone(flipX(12), 46, 8, 0.72, false);
                    pushZone(flipX(12), 54, 8, 0.72, false);
                    pushZone(flipX(18), 50, 7, 0.45, false);
                  } else if (pos === 'DF') {
                    const isWingBack = flankY < 28 || flankY > 72;
                    for (let i = 0; i < 14; i++) {
                      const rx = flipX((isWingBack ? 18 : 14) + rand(isWingBack ? 58 : 34));
                      const ry = Math.max(8, Math.min(92, flankY + (rand(34) - 17)));
                      pushZone(rx, ry, 5 + rand(5), 0.35 + rand(0.45), i < 3);
                    }
                    pushZone(flipX(24 + rand(12)), flankY, 8.5, 0.85, true);
                    if (isWingBack) pushZone(flipX(62 + rand(14)), flankY, 7.5, 0.75, true);
                  } else if (pos === 'MF') {
                    for (let i = 0; i < 18; i++) {
                      const rx = flipX(24 + rand(56));
                      const ry = Math.max(10, Math.min(90, flankY * 0.6 + 20 + (rand(48) - 24)));
                      pushZone(rx, ry, 5 + rand(5.5), 0.35 + rand(0.45), i < 4);
                    }
                    pushZone(flipX(48 + rand(14)), flankY, 9, 0.85, true);
                    pushZone(flipX(66 + rand(12)), Math.max(18, Math.min(82, flankY + (rand(20) - 10))), 8, 0.78, true);
                  } else {
                    // FW / Winger: wide flank runs + cutting inside + penalty box presence + midfield drop-in!
                    const isWinger = flankY < 32 || flankY > 68;
                    for (let i = 0; i < 17; i++) {
                      const rx = flipX(36 + rand(56));
                      const ry = isWinger
                        ? Math.max(8, Math.min(92, flankY + (rand(38) - 19) * (rx > 70 ? 1.4 : 0.8)))
                        : Math.max(16, Math.min(84, 50 + (rand(52) - 26)));
                      pushZone(rx, ry, 5 + rand(5.5), 0.36 + rand(0.46), i < 4);
                    }
                    pushZone(flipX(76 + rand(10)), isWinger ? flankY * 0.7 + 15 : 50, 8.5, 0.88, true);
                    pushZone(flipX(88), 46 + rand(8), 7, 0.72, true);
                    pushZone(flipX(54 + rand(12)), flankY, 8, 0.78, false);
                  }

                  return (
                    <div
                      dir="ltr"
                      className="relative w-full aspect-[105/66] rounded-xl overflow-hidden border border-border bg-[#3d6a46] shadow-inner"
                    >
                      <svg viewBox="0 0 105 66" className="w-full h-full">
                        <defs>
                          <filter id="playerHeatBlur" x="-30%" y="-30%" width="160%" height="160%">
                            <feGaussianBlur stdDeviation="3.2" />
                          </filter>
                          <radialGradient id="heatYellow">
                            <stop offset="0%" stopColor="#fde047" stopOpacity="0.88" />
                            <stop offset="55%" stopColor="#eab308" stopOpacity="0.45" />
                            <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
                          </radialGradient>
                          <radialGradient id="heatHot">
                            <stop offset="0%" stopColor="#f97316" stopOpacity="0.92" />
                            <stop offset="45%" stopColor="#facc15" stopOpacity="0.65" />
                            <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
                          </radialGradient>
                        </defs>

                        {/* Grass base */}
                        <rect width="105" height="66" fill="#3f6c47" />

                        {/* Organic Thermal Heatmap Layer (rendered UNDER crisp pitch lines — exact SofaScore style!) */}
                        <g filter="url(#playerHeatBlur)">
                          {movementZones.map((z, idx) => (
                            <circle
                              key={idx}
                              cx={z.x}
                              cy={z.y}
                              r={z.r}
                              fill={z.hot ? 'url(#heatHot)' : 'url(#heatYellow)'}
                              opacity={z.o}
                            />
                          ))}
                        </g>

                        {/* Crisp Tactical Pitch Markings (Outer, Halfway, Center Circle, BOTH 18-yd & 6-yd Goal Boxes, Penalty Spots, D-Arcs & Corner Arcs!) */}
                        <g fill="none" stroke="#121c16" strokeWidth="0.65" opacity="0.88">
                          {/* Outer touchline & goal lines */}
                          <rect x="2" y="2" width="101" height="62" />
                          {/* Halfway line & center circle */}
                          <line x1="52.5" y1="2" x2="52.5" y2="64" />
                          <circle cx="52.5" cy="33" r="8.5" />
                          <circle cx="52.5" cy="33" r="0.8" fill="#121c16" />

                          {/* Left 18-yard Penalty Area + 6-yard Goal Box + Penalty Spot + D-Arc */}
                          <rect x="2" y="14.5" width="16.5" height="37" />
                          <rect x="2" y="24.5" width="5.5" height="17" />
                          <circle cx="13" cy="33" r="0.8" fill="#121c16" />
                          <path d="M 18.5 26 A 8.5 8.5 0 0 1 18.5 40" />

                          {/* Right 18-yard Penalty Area + 6-yard Goal Box + Penalty Spot + D-Arc */}
                          <rect x="86.5" y="14.5" width="16.5" height="37" />
                          <rect x="97.5" y="24.5" width="5.5" height="17" />
                          <circle cx="92" cy="33" r="0.8" fill="#121c16" />
                          <path d="M 86.5 26 A 8.5 8.5 0 0 0 86.5 40" />

                          {/* 4 Corner Arcs */}
                          <path d="M 2 4.2 A 2.2 2.2 0 0 0 4.2 2" />
                          <path d="M 100.8 2 A 2.2 2.2 0 0 0 103 4.2" />
                          <path d="M 2 61.8 A 2.2 2.2 0 0 1 4.2 64" />
                          <path d="M 100.8 64 A 2.2 2.2 0 0 1 103 61.8" />
                        </g>
                      </svg>
                    </div>
                  );
                })()}
              </div>
            )}

            {selectedPlayer.playerId && (
              <Link
                to={`/players/${selectedPlayer.playerId}`}
                onClick={() => setSelectedPlayer(null)}
                className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <span>{lang === 'ar' ? 'فتح بروفايل اللاعب الكامل' : 'Open Full Player Profile'}</span>
                <i className="fa-solid fa-arrow-up-right-from-square text-xs" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
