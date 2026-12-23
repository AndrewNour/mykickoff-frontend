import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { BottomNav } from './BottomNav';
import { GoalAlertToast } from '../alerts/GoalAlertToast';
import { OnboardingWizard } from '../../features/onboarding/OnboardingWizard';

export const AppLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink pb-16 sm:pb-0">
      <Navbar />
      <GoalAlertToast />
      <OnboardingWizard />
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-5">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
};
