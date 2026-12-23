export interface PlayerSeasonStat {
  season: string;
  leagueId?: string;
  leagueNameAr: string;
  leagueNameEn: string;
  teamId?: string;
  teamNameAr: string;
  teamNameEn: string;
  teamLogoUrl: string;
  appearances: number;
  minutes: number;
  ratingAvg: number;
  goals: number;
  assists: number;
  penaltiesScored: number;
  penaltiesMissed: number;
  disallowedGoals: number;
  yellowCards: number;
  redCards: number;
  cleanSheets: number;
  penaltiesSaved: number;
  motmCount: number;
  motmMatchIds: string[];
  motmMatches: {
    matchId?: string;
    opponentNameAr: string;
    opponentNameEn: string;
    opponentLogoUrl: string;
    scoreline: string;
    rating: number;
    goals: number;
    assists: number;
    date: string;
  }[];
  top5Matches: {
    matchId?: string;
    opponentNameAr: string;
    opponentNameEn: string;
    opponentLogoUrl: string;
    scoreline: string;
    rating: number;
    goals: number;
    assists: number;
    date: string;
  }[];
}

export interface PlayerProfile {
  _id: string;
  slug: string;
  fullNameAr: string;
  fullNameEn: string;
  photoUrl: string;
  birthDate: string;
  contractUntil?: string;
  heightCm: number;
  preferredFoot: string;
  position: 'GK' | 'DF' | 'MF' | 'FW';
  shirtNumber: number;
  currentTeamId?: any;
  nationalities: {
    countryCode: string;
    nameAr: string;
    nameEn: string;
    flagEmoji: string;
    isPrimary: boolean;
  }[];
  marketValue: {
    amountEur: number;
    updatedAt: string;
    history: { date: string; value: number }[];
  };
  seasonStats: PlayerSeasonStat[];
  trophies: {
    tournamentNameAr: string;
    tournamentNameEn: string;
    clubNameAr: string;
    clubNameEn: string;
    clubLogoUrl: string;
    season: string;
  }[];
  teamTrophies?: any[];
  individualAwards?: any[];
  transfers: {
    date: string;
    fromTeamAr: string;
    fromTeamEn: string;
    fromTeamLogoUrl: string;
    toTeamAr: string;
    toTeamEn: string;
    toTeamLogoUrl: string;
    fee: string;
    type: string;
  }[];
  injuries: {
    typeAr: string;
    typeEn: string;
    startDate: string;
    endDate: string;
    missedGames: number;
  }[];
  nationalCareer?: {
    teamNameAr: string;
    teamNameEn: string;
    countryCode?: string;
    debut?: string;
    caps: number;
    goals: number;
  }[];
  jerseyNumbers?: {
    season: string;
    clubNameAr: string;
    clubNameEn: string;
    clubLogoUrl?: string;
    jerseyNumber: number;
  }[];
  recentMatches?: {
    matchId?: string;
    date: string;
    competitionAr: string;
    competitionEn: string;
    homeNameAr: string;
    homeNameEn: string;
    homeLogoUrl?: string;
    awayNameAr: string;
    awayNameEn: string;
    awayLogoUrl?: string;
    scoreline: string;
    minutes: number;
    goals: number;
    assists: number;
    yellowCard?: boolean;
    redCard?: boolean;
    rating?: number;
  }[];
}
