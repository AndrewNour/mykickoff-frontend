import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '../locales/i18n';
import { api } from '../services/api';
import { useAuthStore } from './useAuthStore';

export interface NotificationSettings {
  goals: boolean;
  kickoff: boolean;
  lineups: boolean;
  var: boolean;
  fullTime: boolean;
  teamOverrides: Record<string, { goals: boolean; kickoff: boolean; lineups: boolean; var: boolean }>;
}

interface PrefsState {
  lang: 'ar' | 'en';
  theme: 'dark' | 'light';
  spoilerFree: boolean;
  revealedMatches: string[];
  onboardingCompleted: boolean;
  favoriteTeams: string[];
  favoriteLeagues: string[];
  leagueOrder: string[];
  matchOrder: Record<string, string[]>;
  notifications: NotificationSettings;
  setLang: (lang: 'ar' | 'en') => void;
  toggleTheme: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleSpoilerFree: () => void;
  revealMatch: (matchId: string) => void;
  toggleFavoriteTeam: (teamId: string) => void;
  toggleFavoriteLeague: (leagueId: string) => void;
  setLeagueOrder: (order: string[]) => void;
  setMatchOrder: (leagueId: string, order: string[]) => void;
  setNotifications: (partial: Partial<NotificationSettings>) => void;
  setTeamAlertOverride: (teamId: string, key: 'goals' | 'kickoff' | 'lineups' | 'var', val: boolean) => void;
  completeOnboarding: () => void;
  reopenOnboarding: () => void;
  syncToServer: () => Promise<void>;
  hydrateFromUser: (prefs: any) => void;
}

export const usePrefsStore = create<PrefsState>()(
  persist(
    (set, get) => ({
      lang: 'ar',
      theme: 'dark',
      spoilerFree: false,
      revealedMatches: [],
      onboardingCompleted: false,
      favoriteTeams: [],
      favoriteLeagues: [],
      leagueOrder: [],
      matchOrder: {},
      notifications: {
        goals: true,
        kickoff: true,
        lineups: true,
        var: true,
        fullTime: true,
        teamOverrides: {},
      },
      setLang: (lang) => {
        i18n.changeLanguage(lang);
        set({ lang });
        get().syncToServer();
      },
      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        set({ theme: next });
        get().syncToServer();
      },
      setTheme: (theme) => {
        set({ theme });
        get().syncToServer();
      },
      toggleSpoilerFree: () => {
        set((s) => ({ spoilerFree: !s.spoilerFree, revealedMatches: [] }));
        get().syncToServer();
      },
      revealMatch: (matchId) =>
        set((s) => ({
          revealedMatches: s.revealedMatches.includes(matchId)
            ? s.revealedMatches
            : [...s.revealedMatches, matchId],
        })),
      toggleFavoriteTeam: (teamId) => {
        set((s) => ({
          favoriteTeams: s.favoriteTeams.includes(teamId)
            ? s.favoriteTeams.filter((id) => id !== teamId)
            : [...s.favoriteTeams, teamId],
        }));
        get().syncToServer();
      },
      toggleFavoriteLeague: (leagueId) => {
        set((s) => ({
          favoriteLeagues: s.favoriteLeagues.includes(leagueId)
            ? s.favoriteLeagues.filter((id) => id !== leagueId)
            : [...s.favoriteLeagues, leagueId],
        }));
        get().syncToServer();
      },
      setLeagueOrder: (leagueOrder) => {
        set({ leagueOrder });
        get().syncToServer();
      },
      setMatchOrder: (leagueId, order) => {
        set((s) => ({ matchOrder: { ...s.matchOrder, [leagueId]: order } }));
        get().syncToServer();
      },
      setNotifications: (partial) => {
        set((s) => ({ notifications: { ...s.notifications, ...partial } }));
        get().syncToServer();
      },
      setTeamAlertOverride: (teamId, key, val) => {
        set((s) => {
          const cur = s.notifications.teamOverrides[teamId] || {
            goals: true,
            kickoff: true,
            lineups: true,
            var: true,
          };
          return {
            notifications: {
              ...s.notifications,
              teamOverrides: {
                ...s.notifications.teamOverrides,
                [teamId]: { ...cur, [key]: val },
              },
            },
          };
        });
        get().syncToServer();
      },
      completeOnboarding: () => {
        set({ onboardingCompleted: true });
        get().syncToServer();
      },
      reopenOnboarding: () => set({ onboardingCompleted: false }),
      syncToServer: async () => {
        const token = useAuthStore.getState().accessToken;
        if (!token) return;
        const s = get();
        try {
          await api.put('/users/preferences', {
            lang: s.lang,
            theme: s.theme,
            spoilerFree: s.spoilerFree,
            onboardingCompleted: s.onboardingCompleted,
            favoriteTeams: s.favoriteTeams,
            favoriteLeagues: s.favoriteLeagues,
            leagueOrder: s.leagueOrder,
            matchOrder: s.matchOrder,
            notifications: s.notifications,
          });
        } catch {
          // ignore offline sync error
        }
      },
      hydrateFromUser: (prefs) => {
        if (!prefs) return;
        const lang = prefs.lang || get().lang;
        i18n.changeLanguage(lang);
        set({
          lang,
          theme: prefs.theme || get().theme,
          spoilerFree: Boolean(prefs.spoilerFree),
          onboardingCompleted: Boolean(prefs.onboardingCompleted),
          favoriteTeams: (prefs.favoriteTeams || []).map((t: any) => (typeof t === 'string' ? t : t._id)),
          favoriteLeagues: (prefs.favoriteLeagues || []).map((l: any) => (typeof l === 'string' ? l : l._id)),
          leagueOrder: prefs.leagueOrder || [],
          matchOrder: prefs.matchOrder || {},
          notifications: prefs.notifications || get().notifications,
        });
      },
    }),
    { name: 'mykickoff-prefs' }
  )
);
