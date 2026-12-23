import React, { useEffect, useState } from 'react';
import { API_URL } from '../../services/api';

interface LogoImageProps {
  src?: string;
  alt: string;
  size?: number;
  className?: string;
  rounded?: boolean;
}

const CDN_BASE = import.meta.env.VITE_CDN_URL || '';
const BACKEND_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export const LogoImage: React.FC<LogoImageProps> = React.memo(
  ({ src, alt, size = 28, className = '', rounded = false }) => {
    const resolvedSrc = (() => {
      if (!src) return '';
      if (src.startsWith('/api/')) {
        const sep = src.includes('?') ? '&' : '?';
        const busted = src.startsWith('/api/media/player-photo') && !src.includes('v=10') ? `${src}${sep}v=10` : src;
        return `${BACKEND_ORIGIN}${busted}`;
      }
      if (src.startsWith('http') || src.startsWith('/')) return src;
      return CDN_BASE ? `${CDN_BASE.replace(/\/$/, '')}/${src}` : src;
    })();

    const [failed, setFailed] = useState(false);

    useEffect(() => {
      setFailed(false);
    }, [resolvedSrc]);

    const initials = (alt || 'MK')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

    if (!resolvedSrc || failed) {
      return (
        <span
          style={{ width: size, height: size, fontSize: Math.max(10, Math.floor(size * 0.36)) }}
          className={`inline-flex shrink-0 items-center justify-center bg-primary/15 text-primary font-bold border border-primary/25 select-none ${
            rounded ? 'rounded-full' : 'rounded-lg'
          } ${className}`}
          title={alt}
        >
          {initials || 'MK'}
        </span>
      );
    }

    return (
      <img
        src={resolvedSrc}
        alt={alt}
        width={size}
        height={size}
        decoding="async"
        onError={() => setFailed(true)}
        style={{ width: size, height: size }}
        className={`shrink-0 ${
          rounded
            ? 'rounded-full object-cover object-top bg-card'
            : 'object-contain dark:bg-white/90 dark:p-0.5 dark:rounded-lg'
        } ${className}`}
      />
    );
  }
);
LogoImage.displayName = 'LogoImage';
