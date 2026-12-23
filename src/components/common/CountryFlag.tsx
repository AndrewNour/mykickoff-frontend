import React, { useState } from 'react';

const NAME_TO_ISO: Record<string, string> = {
  england: 'gb-eng',
  'gb-eng': 'gb-eng',
  scotland: 'gb-sct',
  'gb-sct': 'gb-sct',
  wales: 'gb-wls',
  'gb-wls': 'gb-wls',
  'northern ireland': 'gb-nir',
  'united kingdom': 'gb',
  uk: 'gb',
  gb: 'gb',
  egypt: 'eg',
  مصر: 'eg',
  eg: 'eg',
  spain: 'es',
  إسبانيا: 'es',
  es: 'es',
  france: 'fr',
  فرنسا: 'fr',
  fr: 'fr',
  germany: 'de',
  ألمانيا: 'de',
  de: 'de',
  italy: 'it',
  إيطاليا: 'it',
  it: 'it',
  portugal: 'pt',
  البرتغال: 'pt',
  pt: 'pt',
  brazil: 'br',
  البرازيل: 'br',
  br: 'br',
  argentina: 'ar',
  الأرجنتين: 'ar',
  ar: 'ar',
  netherlands: 'nl',
  هولندا: 'nl',
  nl: 'nl',
  belgium: 'be',
  بلجيكا: 'be',
  be: 'be',
  norway: 'no',
  النرويج: 'no',
  no: 'no',
  sweden: 'se',
  السويد: 'se',
  se: 'se',
  denmark: 'dk',
  الدنمارك: 'dk',
  dk: 'dk',
  switzerland: 'ch',
  سويسرا: 'ch',
  ch: 'ch',
  croatia: 'hr',
  كرواتيا: 'hr',
  hr: 'hr',
  serbia: 'rs',
  rs: 'rs',
  poland: 'pl',
  بولندا: 'pl',
  pl: 'pl',
  ukraine: 'ua',
  أوكرانيا: 'ua',
  ua: 'ua',
  austria: 'at',
  at: 'at',
  morocco: 'ma',
  المغرب: 'ma',
  ma: 'ma',
  algeria: 'dz',
  الجزائر: 'dz',
  dz: 'dz',
  tunisia: 'tn',
  تونس: 'tn',
  tn: 'tn',
  'saudi arabia': 'sa',
  السعودية: 'sa',
  sa: 'sa',
  senegal: 'sn',
  السنغال: 'sn',
  sn: 'sn',
  nigeria: 'ng',
  نيجيريا: 'ng',
  ng: 'ng',
  ghana: 'gh',
  غانا: 'gh',
  gh: 'gh',
  cameroon: 'cm',
  الكاميرون: 'cm',
  cm: 'cm',
  'ivory coast': 'ci',
  "cote d'ivoire": 'ci',
  ci: 'ci',
  colombia: 'co',
  كولومبيا: 'co',
  co: 'co',
  uruguay: 'uy',
  أوروغواي: 'uy',
  uy: 'uy',
  ecuador: 'ec',
  الإكوادور: 'ec',
  ec: 'ec',
  chile: 'cl',
  cl: 'cl',
  mexico: 'mx',
  المكسيك: 'mx',
  mx: 'mx',
  usa: 'us',
  'united states': 'us',
  us: 'us',
  canada: 'ca',
  ca: 'ca',
  japan: 'jp',
  اليابان: 'jp',
  jp: 'jp',
  'south korea': 'kr',
  kr: 'kr',
  australia: 'au',
  au: 'au',
  turkey: 'tr',
  تركيا: 'tr',
  tr: 'tr',
  greece: 'gr',
  gr: 'gr',
  grenada: 'gd',
  gd: 'gd',
  jamaica: 'jm',
  jm: 'jm',
  ireland: 'ie',
  ie: 'ie',
  czechia: 'cz',
  'czech republic': 'cz',
  cz: 'cz',
  slovakia: 'sk',
  sk: 'sk',
  hungary: 'hu',
  hu: 'hu',
  romania: 'ro',
  ro: 'ro',
  georgia: 'ge',
  ge: 'ge',
  mali: 'ml',
  ml: 'ml',
  guinea: 'gn',
  gn: 'gn',
  'dr congo': 'cd',
  cd: 'cd',
  'south africa': 'za',
  za: 'za',
  palestine: 'ps',
  فلسطين: 'ps',
  ps: 'ps',
  jordan: 'jo',
  الأردن: 'jo',
  jo: 'jo',
  iraq: 'iq',
  العراق: 'iq',
  iq: 'iq',
  qatar: 'qa',
  قطر: 'qa',
  qa: 'qa',
  uae: 'ae',
  ae: 'ae',
};

function resolveIso(code?: string, name?: string): string {
  for (const candidate of [name, code]) {
    const s = String(candidate || '').trim().toLowerCase();
    if (!s || s === 'int' || s === 'un' || s === 'world') continue;
    if (NAME_TO_ISO[s]) return NAME_TO_ISO[s];
    for (const [k, v] of Object.entries(NAME_TO_ISO)) {
      if (k.length > 2 && s.includes(k)) return v;
    }
    if (/^[a-z]{2}(-[a-z]{3})?$/.test(s)) return s;
  }
  return '';
}

export const CountryFlag: React.FC<{
  code?: string;
  name?: string;
  size?: number;
  className?: string;
}> = ({ code, name, size = 18, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const iso = resolveIso(code, name);

  if (!iso || failed) {
    return <i className={`fa-solid fa-flag text-muted text-[11px] ${className}`} aria-hidden="true" />;
  }

  return (
    <img
      src={`https://flagcdn.com/w40/${iso}.png`}
      alt={name || code || iso}
      width={size}
      height={Math.round(size * 0.72)}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`inline-block rounded-[3px] object-cover shrink-0 border border-border/40 ${className}`}
      style={{ width: size, height: Math.round(size * 0.72) }}
    />
  );
};
