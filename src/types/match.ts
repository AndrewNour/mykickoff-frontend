export interface TeamRef {
  teamId: string;
  nameAr: string;
  nameEn: string;
  shortName?: string;
  logoUrl: string;
  score: number;
  coachId?: any;
}

export interface LineupPlayer {
  playerId?: string;
  nameAr: string;
  nameEn: string;
  photoUrl?: string;
  shirtNumber: number;
  position: 'GK' | 'DF' | 'MF' | 'FW';
  gridX: number;
  gridY: number;
  rating: number;
  isCaptain?: boolean;
  goals?: number;
  assists?: number;
  yellowCard?: boolean;
  redCard?: boolean;
  subbedOut?: boolean;
}

export interface MatchEvent {
  minute: number;
  extraMinute?: number;
  type: string;
  teamSide: 'home' | 'away';
  playerId?: string;
  playerNameAr: string;
  playerNameEn: string;
  assistPlayerNameAr?: string;
  assistPlayerNameEn?: string;
  playerOutNameAr?: string;
  playerOutNameEn?: string;
  isInjurySub?: boolean;
  varReviewed?: boolean;
  varStatus?: 'CONFIRMED' | 'DISALLOWED' | 'OVERTURNED';
  detailAr?: string;
  detailEn?: string;
}

export interface VarEvent {
  minute: number;
  incidentType: 'GOAL_CHECK' | 'PENALTY_CHECK' | 'RED_CARD' | 'MISTAKEN_IDENTITY';
  status: 'CHECKING' | 'CONFIRMED' | 'OVERTURNED' | 'DISALLOWED';
  decisionAr: string;
  decisionEn: string;
  reasonAr: string;
  reasonEn: string;
  teamSide: 'home' | 'away';
  playerNameAr: string;
  playerNameEn: string;
}

export interface PlayerMatchStat {
  playerId?: string;
  playerNameAr: string;
  playerNameEn: string;
  teamId?: string;
  teamSide: 'home' | 'away';
  position: 'GK' | 'DF' | 'MF' | 'FW';
  shirtNumber: number;
  rating: number;
  stats: {
    minutes: number;
    goals: number;
    assists: number;
    shots: number;
    shotsOnTarget: number;
    xG: number;
    passes: number;
    passAccuracy: number;
    keyPasses: number;
    dribblesAttempted: number;
    dribblesWon: number;
    tackles: number;
    interceptions: number;
    saves: number;
    yellowCards: number;
    redCards: number;
    touches?: number;
    passesFinalThird?: number;
    longBalls?: number;
    clearances?: number;
    recoveries?: number;
    foulsWon?: number;
    foulsCommitted?: number;
    xgotPrevented?: number;
  };
  heatmap: { x: number; y: number; value: number }[];
}

export interface ShotPoint {
  x: number;
  y: number;
  xG: number;
  teamSide: 'home' | 'away';
  playerId?: string;
  playerNameAr: string;
  playerNameEn: string;
  minute: number;
  outcome: 'GOAL' | 'SAVED' | 'MISSED' | 'BLOCKED' | 'POST';
}

export interface AbsenceItem {
  playerId?: string;
  playerNameAr: string;
  playerNameEn: string;
  teamId?: string;
  teamSide: 'home' | 'away';
  reasonType: 'INJURY' | 'SUSPENSION' | 'INTERNATIONAL' | 'DOUBTFUL';
  reasonAr: string;
  reasonEn: string;
  expectedReturnDate?: string;
}

export interface MatchItem {
  _id: string;
  slug: string;
  leagueId: any;
  leagueNameAr: string;
  leagueNameEn: string;
  leagueLogoUrl: string;
  season: string;
  roundAr: string;
  roundEn: string;
  kickoffAt: string;
  status: 'SCHEDULED' | 'LIVE' | 'HT' | 'FT' | 'POSTPONED';
  minute: number;
  clockSeconds?: number;
  addedTime?: number;
  period?: number;
  displayClock?: string;
  syncedAt?: number;
  isFeatured: boolean;
  homeTeam: TeamRef;
  awayTeam: TeamRef;
  stadiumId?: any;
  broadcastChannels: { name: string; region: string; logoUrl?: string }[];
  referees?: { main?: any; assistant1?: any; assistant2?: any; var?: any };
  commentatorIds?: any[];
  halftimeScore?: string;
  manOfTheMatch?: {
    playerId?: string;
    playerNameAr: string;
    playerNameEn: string;
    photoUrl?: string;
    teamId?: string;
    rating: number;
    goals: number;
    assists: number;
    keyPasses: number;
    dribbles: string;
  };
  lineups?: {
    confirmed: boolean;
    home: { formation: string; starters: LineupPlayer[]; substitutes: any[] };
    away: { formation: string; starters: LineupPlayer[]; substitutes: any[] };
  };
  events: MatchEvent[];
  teamStats: { key: string; labelAr: string; labelEn: string; home: number; away: number; unit?: string }[];
  playerMatchStats: PlayerMatchStat[];
  shotMap: ShotPoint[];
  momentum: { minute: number; value: number }[];
  highlights: { titleAr: string; titleEn: string; type: string; url: string; thumbnailUrl: string; duration?: string; source?: string }[];
  lastFiveGames?: {
    home: { matchId?: string; result: 'W' | 'D' | 'L'; score: string; opponentNameAr: string; opponentNameEn: string; opponentLogoUrl?: string; date?: string }[];
    away: { matchId?: string; result: 'W' | 'D' | 'L'; score: string; opponentNameAr: string; opponentNameEn: string; opponentLogoUrl?: string; date?: string }[];
  };
  liveStandings?: {
    rank: number;
    teamId: string;
    teamNameAr: string;
    teamNameEn: string;
    logoUrl: string;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    points: number;
    isHome?: boolean;
    isAway?: boolean;
    liveScoreBadge?: string;
  }[];
  aiPrediction: { homeWin: number; draw: number; awayWin: number; suggestedScore: string; factorsAr: string[]; factorsEn: string[] };
  crowdVotes: { home: number; draw: number; away: number };
  overUnderPoll?: {
    titleAr: string;
    titleEn: string;
    totalVotes: number;
    underPct: number;
    overPct: number;
    underVotes: number;
    overVotes: number;
  };
  actualPlayTime?: {
    titleAr: string;
    titleEn: string;
    actualLabelAr: string;
    totalLabelAr: string;
    activePct: number;
  };
  keyLeaders?: {
    categoryAr: string;
    categoryEn: string;
    homePlayer: { playerId?: string; nameAr: string; nameEn: string; photoUrl?: string; statLabel: string; statValue: string };
    awayPlayer: { playerId?: string; nameAr: string; nameEn: string; photoUrl?: string; statLabel: string; statValue: string };
  }[];
  preMatchFacts?: { icon: string; textAr: string; textEn: string }[];
  matchRecap?: { articleId?: string; headline: string; description: string; publishedAt?: string };
  absences: AbsenceItem[];
  varEvents: VarEvent[];
}
