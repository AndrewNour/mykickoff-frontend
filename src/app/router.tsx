import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { HomePage } from '../pages/HomePage';
import { MatchDetailsPage } from '../pages/MatchDetailsPage';
import { LeaguePage } from '../pages/LeaguePage';
import { ClubProfilePage } from '../pages/ClubProfilePage';
import { PlayerProfilePage } from '../pages/PlayerProfilePage';
import { ComparePlayersPage } from '../pages/ComparePlayersPage';
import {
  CoachProfilePage,
  StadiumProfilePage,
  RefereeProfilePage,
  CommentatorProfilePage,
} from '../pages/EntityPages';
import { LiveDrawsPage } from '../pages/LiveDrawsPage';
import { PrivateLeaguesPage } from '../pages/PrivateLeaguesPage';
import { NewsPage } from '../pages/NewsPage';
import { NewsArticlePage } from '../pages/NewsArticlePage';
import { SettingsPage } from '../pages/SettingsPage';
import { AuthPage } from '../pages/AuthPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'matches/:id', element: <MatchDetailsPage /> },
      { path: 'leagues', element: <LeaguePage /> },
      { path: 'leagues/:id', element: <LeaguePage /> },
      { path: 'clubs/:id', element: <ClubProfilePage /> },
      { path: 'players/:id', element: <PlayerProfilePage /> },
      { path: 'compare', element: <ComparePlayersPage /> },
      { path: 'coaches/:id', element: <CoachProfilePage /> },
      { path: 'stadiums/:id', element: <StadiumProfilePage /> },
      { path: 'referees/:id', element: <RefereeProfilePage /> },
      { path: 'commentators/:id', element: <CommentatorProfilePage /> },
      { path: 'draws', element: <LiveDrawsPage /> },
      { path: 'predictions', element: <PrivateLeaguesPage /> },
      { path: 'news', element: <NewsPage /> },
      { path: 'news/:id', element: <NewsArticlePage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'auth', element: <AuthPage /> },
    ],
  },
]);
