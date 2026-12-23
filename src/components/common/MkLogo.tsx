import React from 'react';

interface MkLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export const MkLogo: React.FC<MkLogoProps> = ({ size = 36, showWordmark = true, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_0_8px_rgba(132,204,22,0.28)]"
      >
        <defs>
          <linearGradient id="mkBlueGrad" x1="12" y1="22" x2="72" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id="mkLimeGrad" x1="54" y1="22" x2="108" y2="98" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="50%" stopColor="#84CC16" />
            <stop offset="100%" stopColor="#A3E635" />
          </linearGradient>
        </defs>
        <rect
          x="4"
          y="4"
          width="112"
          height="112"
          rx="24"
          fill="#0B0E14"
          stroke="#84CC16"
          strokeWidth="2.8"
          strokeOpacity="0.8"
        />
        <path d="M22 90V31H35L53 60L70 31H80L56 72L52 78L35 50V90H22Z" fill="url(#mkBlueGrad)" />
        <path d="M62 63L86 31H101L75 64L102 90H85L65 69L60 76V90H49V69L62 63Z" fill="url(#mkLimeGrad)" />
        <circle cx="96" cy="28" r="4.5" fill="#A3E635" />
        <circle cx="88" cy="21" r="2.2" fill="#3B82F6" />
        <circle cx="103" cy="37" r="2" fill="#84CC16" />
        <path d="M69 57L93 30" stroke="#D9F99D" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.85" />
      </svg>
      {showWordmark && (
        <span className="text-lg font-extrabold tracking-tight text-ink">
          My<span className="text-primary">Kick</span>
          <span className="text-live">Off</span>
        </span>
      )}
    </div>
  );
};
