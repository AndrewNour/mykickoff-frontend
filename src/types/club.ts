export interface ClubProfile {
  _id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  shortName: string;
  logoUrl: string;
  primaryColor: string;
  countryCode: string;
  countryAr: string;
  countryEn: string;
  foundedYear: number;
  leagueIds: any[];
  stadiumId?: any;
  currentCoachId?: any;
  currentSquad: {
    playerId: any;
    position: 'GK' | 'DF' | 'MF' | 'FW';
    shirtNumber: number;
  }[];
  trophies: {
    nameAr: string;
    nameEn: string;
    seasons: string[];
    count: number;
  }[];
}
