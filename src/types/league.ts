export interface LeagueItem {
  _id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  shortName: string;
  logoUrl: string;
  countryCode: string;
  countryAr: string;
  countryEn: string;
  type: 'LEAGUE' | 'CUP';
  category?: 'WORLD_CUPS' | 'EUROPE' | 'ARAB_AFRICA' | 'AMERICAS_ASIA';
  currentSeason: string;
  priority: number;
}
