import React from 'react';
import {
  Crown,
  Gem,
  Globe,
  Home,
  KeyRound,
  LogOut,
  MessageCircle,
  Mic,
  ShieldCheck,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppRoute } from '../../types';
import { Avatar } from '../common/Avatar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    t,
    language,
    toggleLanguage,
    currentUser,
    adminStatus,
    route,
    setRoute,
    friends,
    logout,
    activeRoom,
    toastMessage,
  } = useApp();

  if (!currentUser) return <>{children}</>;

  const totalUnread = friends.reduce((acc, f) => acc + f.unreadCount, 0);
  const pendingRequests = friends.filter((f) => f.isPendingRequest).length;
  const displayName = language === 'bn' ? currentUser.nameBn : currentUser.name;

  const isPrivilegedAdmin =
    (currentUser.platformRole === 'super_admin' || currentUser.platformRole === 'admin') &&
    currentUser.approvedByOwner === true &&
    currentUser.adminApprovalStatus === 'approved';
  const isPrivilegedOwner = currentUser.platformRole === 'owner';

  const bannerText =
    language === 'bn'
      ? adminStatus.maintenanceBannerBn || adminStatus.maintenanceBanner
      : adminStatus.maintenanceBanner || adminStatus.maintenanceBannerBn;

  const desktopNavItems: {
    id: AppRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'chat', label: t.nav.chat, icon: MessageCircle, badge: totalUnread || undefined },
    { id: 'friends', label: t.nav.friends, icon: Users, badge: pendingRequests || undefined },
    { id: 'rooms', label: t.nav.rooms, icon: Mic },
    { id: 'wallet', label: t.nav.wallet, icon: Gem },
    { id: 'vip', label: t.nav.vip, icon: Crown },
    { id: 'profile', label: t.nav.profile, icon: UserIcon },
    ...(isPrivilegedOwner ? [{ id: 'owner' as AppRoute, label: t.nav.owner, icon: KeyRound }] : []),
    ...(isPrivilegedAdmin
      ? [{ id: 'admin' as AppRoute, label: t.nav.admin, icon: ShieldCheck }]
      : []),
  ];

  const mobileTabs: {
    id: AppRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'chat', label: t.nav.chat, icon: MessageCircle, badge: totalUnread || undefined },
    { id: 'friends', label: t.nav.friends, icon: Users, badge: pendingRequests || undefined },
    { id: 'rooms', label: t.nav.rooms, icon: Mic },
    { id: 'wallet', label: t.nav.wallet, icon: Gem },
    { id: 'profile', label: t.nav.profile, icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8FC] text-[#1A1329] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#EAE1F4] z-30">
        <div className="h-16 px-6 flex items-center justify-between border-b border-[#F2ECF9]">
          <button
            onClick={() => setRoute('home')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-purple-600 rounded-lg"
          >
            <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-base shadow-sm">
              CB
            </span>
            <span className="font-bold text-lg tracking-tight text-[#1A1329] whitespace-nowrap">
              {t.appName}
            </span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
          {desktopNavItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setRoute(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-sm'
                    : 'text-[#53486B] hover:bg-[#F5EFFB] hover:text-[#1A1329]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span
                    className={`tabular-nums text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                      active ? 'bg-white/20 text-white' : 'bg-pink-100 text-pink-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#F2ECF9] space-y-3">
          <div className="flex items-center gap-3 px-2">
            <Avatar
              src={currentUser.avatar}
              name={displayName}
              size="sm"
              vipTier={currentUser.vipTier}
              status="online"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#1A1329] truncate">{displayName}</p>
              <p className="text-xs text-[#6E6287] font-mono tabular-nums truncate">
                {currentUser.diamonds.toLocaleString()} {t.wallet.diamondsUnit}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="flex-1 min-h-[40px] px-3 py-2 rounded-xl border border-[#E5D9F2] text-xs font-semibold text-[#4E3D6E] hover:bg-[#F5EFFB] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{t.switchLangLabel}</span>
            </button>
            <button
              onClick={() => void logout()}
              title={t.nav.logout}
              aria-label={t.nav.logout}
              className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-xl border border-[#E5D9F2] text-[#6E6287] hover:text-pink-700 hover:bg-pink-50 flex items-center justify-center transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Viewport Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {bannerText && (
          <div className="bg-[#1A1329] text-white text-xs font-medium px-4 py-2 text-center">
            {bannerText}
          </div>
        )}

        {/* Mobile Compact Sticky Header */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[#EAE1F4] px-4 flex items-center justify-between gap-3">
          <button
            onClick={() => setRoute('home')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-xs">
              CB
            </span>
            <span className="font-bold text-base text-[#1A1329]">{t.appName}</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {isPrivilegedAdmin && (
              <button
                onClick={() => setRoute('admin')}
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#1A1329] text-white text-[11px] font-semibold whitespace-nowrap"
              >
                {t.nav.admin}
              </button>
            )}
            {isPrivilegedOwner && !isPrivilegedAdmin && (
              <button
                onClick={() => setRoute('owner')}
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#1A1329] text-white text-[11px] font-semibold whitespace-nowrap"
              >
                {t.nav.owner}
              </button>
            )}
            <button
              onClick={() => setRoute('wallet')}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#F5EFFB] text-purple-900 text-xs font-semibold tabular-nums flex items-center gap-1.5 whitespace-nowrap"
            >
              <Gem className="h-3.5 w-3.5 text-pink-600" />
              <span>{currentUser.diamonds}</span>
            </button>
            <button
              onClick={toggleLanguage}
              className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E5D9F2] text-xs font-semibold text-[#4E3D6E] whitespace-nowrap"
            >
              {t.switchLangLabel}
            </button>
          </div>
        </header>

        {/* Desktop Contextual Header */}
        <header className="hidden lg:flex h-16 sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-[#EAE1F4] px-8 items-center justify-between gap-8">
          <h1 className="text-lg font-semibold text-[#1A1329] whitespace-nowrap">
            {desktopNavItems.find((i) => i.id === route)?.label}
          </h1>
          <div className="flex items-center gap-5">
            <button
              onClick={() => setRoute('vip')}
              className="text-sm font-medium text-[#53486B] hover:text-purple-700 transition-colors whitespace-nowrap"
            >
              {t.nav.vip}
            </button>
            {isPrivilegedOwner && (
              <button
                onClick={() => setRoute('owner')}
                className="text-sm font-medium text-[#53486B] hover:text-purple-700 transition-colors whitespace-nowrap"
              >
                {t.nav.owner}
              </button>
            )}
            {isPrivilegedAdmin && (
              <button
                onClick={() => setRoute('admin')}
                className="text-sm font-medium text-[#53486B] hover:text-purple-700 transition-colors whitespace-nowrap"
              >
                {t.nav.admin}
              </button>
            )}
            <button
              onClick={() => setRoute('rooms')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shadow-sm"
            >
              {t.home.startRoomCta}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 py-5 pb-24 lg:px-8 lg:py-7 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Thumb Navigation (6 core destinations: Home, Messages, Friends, Rooms, Wallet, Profile) */}
      {!activeRoom && (
        <nav
          aria-label="Mobile Bottom Navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#EAE1F4] grid grid-cols-6 items-center px-1"
        >
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = route === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setRoute(tab.id)}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                  active ? 'text-purple-700' : 'text-[#6E6287]'
                }`}
              >
                <div className="relative">
                  <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                  {tab.badge ? (
                    <span className="absolute -top-1.5 -right-2 h-4 min-w-[16px] px-1 rounded-full bg-pink-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {tab.badge}
                    </span>
                  ) : null}
                </div>
                <span className="text-[10px] font-medium leading-tight truncate max-w-[58px]">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Subtle Floating Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-8 z-50 max-w-sm px-4 py-3 rounded-2xl bg-[#1A1329] text-white text-sm font-medium shadow-lg border border-purple-500/30"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
