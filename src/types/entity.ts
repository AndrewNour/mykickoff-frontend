export interface CoachEntity {
  _id: string;
  slug: string;
  fullNameAr: string;
  fullNameEn: string;
  photoUrl: string;
  birthDate: string;
  nationalityAr: string;
  nationalityEn: string;
  flagEmoji: string;
  currentTeamId?: any;
  preferredFormations: string[];
  previousClubs: { nameAr: string; nameEn: string; fromYear: number; toYear: number | string }[];
  trophies: { nameAr: string; nameEn: string; clubAr: string; clubEn: string; season: string }[];
  bioAr: string;
  bioEn: string;
  careerStats: { matches: number; wins: number; draws: number; losses: number; winRate: number };
}

export interface StadiumEntity {
  _id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  cityAr: string;
  cityEn: string;
  countryAr: string;
  countryEn: string;
  openedYear: number;
  capacity: number;
  surfaceAr: string;
  surfaceEn: string;
  ownerTeamId?: any;
  ownerTeamNameAr: string;
  ownerTeamNameEn: string;
  ownerTeamLogoUrl: string;
  imageUrl: string;
  historyAr: string;
  historyEn: string;
}

export interface RefereeEntity {
  _id: string;
  slug: string;
  fullNameAr: string;
  fullNameEn: string;
  birthDate: string;
  nationalityAr: string;
  nationalityEn: string;
  flagEmoji: string;
  fifaBadgeSince: number;
  careerStats: {
    matchesOfficiated: number;
    avgYellowCards: number;
    avgRedCards: number;
    penaltiesAwarded: number;
    varOverturns: number;
  };
  bioAr: string;
  bioEn: string;
}

export interface CommentatorEntity {
  _id: string;
  slug: string;
  fullNameAr: string;
  fullNameEn: string;
  birthDate: string;
  nationalityAr: string;
  nationalityEn: string;
  flagEmoji: string;
  primaryChannel: string;
  languages: string[];
  signatureLinesAr: string[];
  signatureLinesEn: string[];
  majorTournamentsCovered: string[];
  bioAr: string;
  bioEn: string;
}
