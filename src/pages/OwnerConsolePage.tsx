import React from 'react';
import { Crown, Lock, Mic, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function OwnerConsolePage() {
  const { t, language, currentUser, ownerDashboard, enterVoiceRoom, setRoute } = useApp();

  const isAuthorizedOwner =
    currentUser?.platformRole === 'owner' || currentUser?.platformRole === 'super_admin';

  if (!isAuthorizedOwner) {
    return (
      <section className="bg-white rounded-3xl border border-rose-200 p-8 max-w-xl mx-auto text-center space-y-3">
        <Lock className="h-10 w-10 text-rose-600 mx-auto" />
        <h2 className="text-xl font-bold text-[#1A1329]">{t.ownerConsole.accessDeniedTitle}</h2>
        <p className="text-sm text-[#53486B]">{t.ownerConsole.accessDeniedDesc}</p>
      </section>
    );
  }

  const managedRooms = ownerDashboard?.managedRooms ?? [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <section className="bg-gradient-to-r from-[#1A1329] via-purple-900 to-pink-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-pink-300 flex items-center gap-1.5">
            <Crown className="h-4 w-4" />
            <span>{t.ownerConsole.roleBadge}</span>
          </p>
          <h2 className="text-2xl font-bold">{t.ownerConsole.title}</h2>
          <p className="text-sm text-purple-100/90 max-w-xl">{t.ownerConsole.subtitle}</p>
        </div>
        <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 text-xs space-y-1 shrink-0">
          <div className="flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            <span>{language === 'bn' ? currentUser.nameBn : currentUser.name}</span>
          </div>
          <p className="font-mono text-purple-200">{currentUser.bondhuId}</p>
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-base font-bold text-[#1A1329]">{t.ownerConsole.managedRoomsTitle}</h3>
          <button
            onClick={() => setRoute('rooms')}
            className="min-h-[38px] px-4 rounded-xl border border-[#E5D9F2] text-xs font-semibold text-purple-800 hover:bg-[#F5EFFB]"
          >
            {t.nav.rooms}
          </button>
        </div>

        {managedRooms.length === 0 ? (
          <p className="text-sm text-[#6E6287] py-6 text-center">
            {t.ownerConsole.noManagedRooms}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {managedRooms.map((room) => (
              <div
                key={room.id}
                className="rounded-2xl border border-[#EAE1F4] bg-[#FAF8FC] p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-xs text-[#6E6287] flex items-center gap-2">
                    <Mic className="h-3.5 w-3.5 text-pink-600" />
                    <span>{t.rooms.categories[room.category]}</span>
                    <span aria-hidden="true">·</span>
                    <Users className="h-3.5 w-3.5 text-purple-600" />
                    <span className="tabular-nums">{room.listenerCount}</span>
                  </p>
                  <h4 className="text-base font-bold text-[#1A1329] truncate">
                    {language === 'bn' ? room.titleBn : room.title}
                  </h4>
                  <p className="text-xs text-[#53486B]">
                    {language === 'bn' ? room.hostNameBn : room.hostName}
                  </p>
                </div>
                <button
                  onClick={() => {
                    enterVoiceRoom(room.id);
                    setRoute('rooms');
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold hover:opacity-95 whitespace-nowrap shrink-0"
                >
                  {t.ownerConsole.openRoomBtn}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
