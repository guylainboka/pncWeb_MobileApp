/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sidebar } from './components/Sidebar';
import { PncProvider, usePnc } from './context/PncContext';
import { AlertDetailView } from './views/AlertDetailView';
import { AmendesStatistiquesView } from './views/AmendesStatistiquesView';
import { AuthMfaView } from './views/AuthMfaView';
import { CartographieView } from './views/CartographieView';
import { DashboardView } from './views/DashboardView';
import { DiffusionAlertesView } from './views/DiffusionAlertesView';
import { GestionAgentsView } from './views/GestionAgentsView';
import { InterventionsView } from './views/InterventionsView';
import { MessagerieAvisView } from './views/MessagerieAvisView';
import { PatrouillesPostesView } from './views/PatrouillesPostesView';
import { PlaintesConvocationsView } from './views/PlaintesConvocationsView';
import { SecuriteParametresView } from './views/SecuriteParametresView';
import { SignalementsSosView } from './views/SignalementsSosView';
import { VerificationsDisparusView } from './views/VerificationsDisparusView';

const AppShell: React.FC = () => {
  const { isAuthenticated, activeScreen } = usePnc();

  if (!isAuthenticated) {
    return <AuthMfaView />;
  }

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return <DashboardView />;
      case 'reports':
        return <SignalementsSosView />;
      case 'alert-detail':
        return <AlertDetailView />;
      case 'broadcast':
        return <DiffusionAlertesView />;
      case 'verifications':
        return <VerificationsDisparusView />;
      case 'patrols':
        return <PatrouillesPostesView />;
      case 'complaints':
        return <PlaintesConvocationsView />;
      case 'messaging':
        return <MessagerieAvisView />;
      case 'fines':
        return <AmendesStatistiquesView />;
      case 'map':
        return <CartographieView />;
      case 'interventions':
        return <InterventionsView />;
      case 'agents':
        return <GestionAgentsView />;
      case 'settings':
        return <SecuriteParametresView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-light-surface-container-low">
      <Sidebar />
      {renderScreen()}
    </div>
  );
};

export default function App() {
  return (
    <PncProvider>
      <AppShell />
    </PncProvider>
  );
}
