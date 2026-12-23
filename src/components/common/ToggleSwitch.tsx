import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel?: string;
  onLabel?: string;
  offLabel?: string;
  size?: 'sm' | 'md';
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  ariaLabel,
  onLabel = 'ON',
  offLabel = 'OFF',
  size = 'md',
}) => {
  const isSm = size === 'sm';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      dir="ltr"
      className={`relative inline-flex items-center rounded-full border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 shrink-0 select-none ${
        isSm ? 'w-14 h-7 px-1' : 'w-16 h-8 px-1'
      } ${
        checked
          ? 'bg-live border-live text-[#0b0e14]'
          : 'bg-bg border-border text-muted'
      }`}
    >
      <span
        className={`absolute text-[10px] font-black tracking-wide transition-opacity ${
          checked ? 'left-2 opacity-100 text-[#0b0e14]' : 'right-2 opacity-100 text-muted'
        }`}
      >
        {checked ? onLabel : offLabel}
      </span>
      <span
        className={`rounded-full shadow-md transition-transform duration-200 ${
          isSm ? 'w-5 h-5' : 'w-6 h-6'
        } ${
          checked
            ? `${isSm ? 'translate-x-7' : 'translate-x-8'} bg-[#0b0e14]`
            : 'translate-x-0 bg-muted/80'
        }`}
      />
    </button>
  );
};
