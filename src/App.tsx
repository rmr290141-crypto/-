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

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8FC] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#EAE1F4] p-7 text-center space-y-4 shadow-sm">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 text-white font-bold flex items-center justify-center">
              CB
            </div>
            <h1 className="text-lg font-bold text-[#1A1329]">
              কিছুক্ষণের জন্য পেজটি লোড হতে সমস্যা হয়েছে
            </h1>
            <p className="text-sm text-[#53486B]">
              Something went wrong while rendering Chat Bondhu. Please reload to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold hover:opacity-95"
            >
              পুনরায় লোড করুন / Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <ChatBondhuRouter />
      </AppProvider>
    </AppErrorBoundary>
  );
}
