/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CallOverlay } from './components/call/CallOverlay';
import { MandatoryPasswordGate } from './components/auth/MandatoryPasswordGate';
import { AppShell } from './components/layout/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { ChatPage } from './pages/ChatPage';
import { FriendsPage } from './pages/FriendsPage';
import { HomePage } from './pages/HomePage';
import { OwnerConsolePage } from './pages/OwnerConsolePage';
import { ProfilePage } from './pages/ProfilePage';
import { VipPage } from './pages/VipPage';
import { VoiceLobbyPage } from './pages/VoiceLobbyPage';
import { VoiceRoomPage } from './pages/VoiceRoomPage';
import { WalletPage } from './pages/WalletPage';

function ChatBondhuRouter() {
  const { currentUser, route, activeRoom } = useApp();

  if (!currentUser) {
    return <AuthPage />;
  }

  if (currentUser.mustChangePassword) {
    return <MandatoryPasswordGate />;
  }

  return (
    <AppShell>
      {activeRoom ? (
        <VoiceRoomPage />
      ) : route === 'home' ? (
        <HomePage />
      ) : route === 'chat' ? (
        <ChatPage />
      ) : route === 'friends' ? (
        <FriendsPage />
      ) : route === 'rooms' ? (
        <VoiceLobbyPage />
      ) : route === 'wallet' ? (
        <WalletPage />
      ) : route === 'vip' ? (
        <VipPage />
      ) : route === 'profile' ? (
        <ProfilePage />
      ) : route === 'owner' ? (
        <OwnerConsolePage />
      ) : (
        <AdminDashboardPage />
      )}
      <CallOverlay />
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ChatBondhuRouter />
    </AppProvider>
  );
}
