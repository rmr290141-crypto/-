import React, { useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Check,
  Crown,
  Gem,
  Gift,
  Hand,
  Headphones,
  Lock,
  Mic,
  MicOff,
  Plus,
  Send,
  Shield,
  ShieldAlert,
  Unlock,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { GiftIcon } from '../components/common/GiftIcon';
import { RoomMediaPanel } from '../components/voice/RoomMediaPanel';
import { useApp } from '../context/AppContext';
import { GIFT_CATALOG } from '../data/mockData';
import { voiceRoomService } from '../services/apiClient';
import { RoomRole, VoiceSeat } from '../types';

export function VoiceRoomPage() {
  const {
    t,
    language,
    currentUser,
    activeRoom,
    activeRoomRole,
    setPreviewRoomRole,
    leaveVoiceRoom,
    closeVoiceRoom,
    takeSeat,
    stepDownFromSeat,
    toggleSelfMic,
    toggleSeatLock,
    manageSeatMember,
    inviteListenerToSeat,
    banListenerFromRoom,
    unbanRoomMember,
    toggleHandRaise,
    sendRoomChat,
    sendRoomGift,
  } = useApp();

  const [sideTab, setSideTab] = useState<'chat' | 'listeners' | 'permissions'>('chat');
  const [chatInput, setChatInput] = useState('');
  const [selectedSeat, setSelectedSeat] = useState<VoiceSeat | null>(null);
  const [showGiftModal, setShowGiftModal] = useState(false);

  if (!activeRoom || !currentUser) return null;

  const roomTitle = language === 'bn' ? activeRoom.titleBn : activeRoom.title;
  const announcement = language === 'bn' ? activeRoom.announcementBn : activeRoom.announcement;
  const selfSeat = activeRoom.seats.find((s) => s.userId === currentUser.id) ?? null;
  const perms = voiceRoomService.getPermissions(activeRoomRole);
  const bannedList = activeRoom.bannedUsers ?? [];

  const roleLabel = (role: RoomRole) => t.voiceRoom.roles[role];

  const roleTextColor = (role: RoomRole) => {
    if (role === 'owner') return 'text-pink-700';
    if (role === 'admin') return 'text-purple-700';
    if (role === 'moderator') return 'text-indigo-700';
    return 'text-[#6E6287]';
  };

  const handleSeatClick = (seat: VoiceSeat) => {
    if (seat.userId) {
      setSelectedSeat(seat);
      return;
    }
    if (seat.isLocked) {
      if (perms.canLockSeats) {
        toggleSeatLock(seat.seatNumber);
      }
      return;
    }
    takeSeat(seat.seatNumber);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendRoomChat(chatInput);
    setChatInput('');
  };

  const canManageSelectedSeat =
    selectedSeat &&
    selectedSeat.userId &&
    selectedSeat.userId !== currentUser.id &&
    voiceRoomService.canManageRole(activeRoomRole, selectedSeat.role);

  const rolesForPreview: RoomRole[] = ['owner', 'admin', 'moderator', 'speaker', 'listener'];

  const permissionItems = [
    { key: 'canCloseRoom', label: t.voiceRoom.closeRoom, allowed: perms.canCloseRoom },
    { key: 'canLockSeats', label: t.voiceRoom.lockSeat, allowed: perms.canLockSeats },
    { key: 'canPromoteAdmin', label: t.voiceRoom.promoteAdmin, allowed: perms.canPromoteAdmin },
    { key: 'canPromoteMod', label: t.voiceRoom.promoteMod, allowed: perms.canPromoteModerator },
    { key: 'canMuteOthers', label: t.voiceRoom.muteSpeaker, allowed: perms.canMuteOthers },
    { key: 'canInviteToSeat', label: t.voiceRoom.inviteToSeat, allowed: perms.canInviteToSeat },
    { key: 'canKickFromSeat', label: t.voiceRoom.removeFromSeat, allowed: perms.canKickFromSeat },
    { key: 'canBanFromRoom', label: t.voiceRoom.banFromRoom, allowed: perms.canBanFromRoom },
  ];

  return (
    <div className="space-y-5 pb-24">
      {/* Top Room Header */}
      <div className="bg-white rounded-3xl border border-[#EAE1F4] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={leaveVoiceRoom}
              aria-label={t.voiceRoom.leaveRoom}
              className="min-h-[42px] min-w-[42px] rounded-xl bg-[#F5EFFB] hover:bg-purple-100 text-purple-800 flex items-center justify-center shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-[#1A1329] truncate">
                {roomTitle}
              </h2>
              <p className="text-xs text-[#6E6287] flex items-center gap-2 tabular-nums">
                <span>{t.rooms.categories[activeRoom.category]}</span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1">
                  <Headphones className="h-3.5 w-3.5" />
                  {activeRoom.listenerCount} {t.home.listenersLabel}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {perms.canCloseRoom && (
              <button
                onClick={() => closeVoiceRoom(activeRoom.id)}
                className="min-h-[40px] px-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 whitespace-nowrap"
              >
                {t.voiceRoom.closeRoom}
              </button>
            )}
            <button
              onClick={leaveVoiceRoom}
              className="min-h-[40px] px-3.5 rounded-xl border border-[#E5D9F2] text-xs font-semibold text-[#4E3D6E] hover:bg-[#F5EFFB] whitespace-nowrap"
            >
              {t.voiceRoom.leaveRoom}
            </button>
          </div>
        </div>

        {/* Announcement Strip */}
        <p className="text-xs sm:text-sm text-[#53486B] bg-[#FAF8FC] border border-[#EFE7F8] rounded-2xl px-4 py-2.5">
          <strong className="font-semibold text-purple-800 mr-1.5">
            {t.voiceRoom.announcementPrefix}
          </strong>
          {announcement}
        </p>

        {/* Interactive Role Switcher for Prototype Role Inspection */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#F4EFFA]">
          <span className="text-xs font-semibold text-[#6E6287]">
            {t.voiceRoom.rolePreviewLabel}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {rolesForPreview.map((r) => (
              <button
                key={r}
                onClick={() => setPreviewRoomRole(r)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeRoomRole === r
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : 'bg-[#F4EFFA] text-[#53486B] hover:bg-purple-100'
                }`}
              >
                {roleLabel(r)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Stage + Chat/Audience/Permissions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Speaker Seats Grid + Room Media Stage */}
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-gradient-to-b from-[#2B1258] via-[#3A176A] to-[#4B1A6B] text-white rounded-3xl p-5 sm:p-6 shadow-sm">
            <div
              className={`grid gap-4 sm:gap-5 ${
                activeRoom.totalSeats === 6 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {activeRoom.seats.map((seat) => {
                const occupied = Boolean(seat.userId);
                const seatName = language === 'bn' ? seat.nameBn : seat.name;
                const isSelf = seat.userId === currentUser.id;

                return (
                  <div key={seat.seatNumber} className="flex flex-col items-center text-center gap-2">
                    <div className="relative">
                      <button
                        onClick={() => handleSeatClick(seat)}
                        className={`h-20 w-20 sm:h-22 sm:w-22 rounded-full flex items-center justify-center transition-transform active:scale-95 ${
                          occupied
                            ? 'bg-white/10'
                            : seat.isLocked
                            ? 'bg-black/30 border border-white/15'
                            : 'bg-white/10 border border-dashed border-purple-300/50 hover:bg-white/20'
                        }`}
                      >
                        {occupied && seat.avatar ? (
                          <Avatar
                            src={seat.avatar}
                            name={seatName ?? ''}
                            size="lg"
                            vipTier={seat.vipTier}
                            showSpeakingRing={!seat.isMuted && seat.isSpeaking}
                          />
                        ) : seat.isLocked ? (
                          <Lock className="h-5 w-5 text-purple-200/80" />
                        ) : (
                          <Plus className="h-6 w-6 text-purple-200" />
                        )}
                      </button>

                      {occupied && (
                        <span
                          className={`absolute -bottom-1 right-0 h-6 w-6 rounded-full flex items-center justify-center border-2 border-[#351562] ${
                            seat.isMuted ? 'bg-rose-600 text-white' : 'bg-emerald-500 text-white'
                          }`}
                        >
                          {seat.isMuted ? (
                            <MicOff className="h-3 w-3" />
                          ) : (
                            <Mic className="h-3 w-3" />
                          )}
                        </span>
                      )}

                      {/* Lock Toggle Shortcut for Empty Seat when Owner/Admin */}
                      {!occupied && perms.canLockSeats && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSeatLock(seat.seatNumber);
                          }}
                          title={seat.isLocked ? t.voiceRoom.unlockSeat : t.voiceRoom.lockSeat}
                          className="absolute -top-1 -right-1 h-7 w-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                        >
                          {seat.isLocked ? (
                            <Unlock className="h-3.5 w-3.5" />
                          ) : (
                            <Lock className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>

                    <div className="min-w-0 w-full">
                      <p className="text-xs font-semibold truncate">
                        {occupied
                          ? `${seatName}${isSelf ? ` (${t.voiceRoom.youBadge})` : ''}`
                          : seat.isLocked
                          ? t.voiceRoom.seatLocked
                          : `${seat.seatNumber}. ${t.voiceRoom.seatEmpty}`}
                      </p>
                      {occupied && (
                        <p className="text-[11px] text-pink-200 font-medium truncate">
                          {roleLabel(seat.role)} ·{' '}
                          <span className="tabular-nums">{seat.receivedDiamonds}</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <RoomMediaPanel />
        </div>

        {/* Right Side: Live Chat, Audience Queue, and Role Permissions/Bans */}
        <section className="lg:col-span-5 bg-white rounded-3xl border border-[#EAE1F4] flex flex-col h-[460px] overflow-hidden">
          <div className="p-2 border-b border-[#F2ECF9] grid grid-cols-3 gap-1 bg-[#FAF8FC]">
            <button
              onClick={() => setSideTab('chat')}
              className={`min-h-[40px] px-2 rounded-2xl text-xs font-semibold transition-colors truncate ${
                sideTab === 'chat'
                  ? 'bg-white text-[#1A1329] shadow-sm'
                  : 'text-[#6E6287] hover:text-[#1A1329]'
              }`}
            >
              {t.voiceRoom.chatTab}
            </button>
            <button
              onClick={() => setSideTab('listeners')}
              className={`min-h-[40px] px-2 rounded-2xl text-xs font-semibold transition-colors tabular-nums truncate ${
                sideTab === 'listeners'
                  ? 'bg-white text-[#1A1329] shadow-sm'
                  : 'text-[#6E6287] hover:text-[#1A1329]'
              }`}
            >
              {t.voiceRoom.listenersTab} ({activeRoom.listeners.length})
            </button>
            <button
              onClick={() => setSideTab('permissions')}
              className={`min-h-[40px] px-2 rounded-2xl text-xs font-semibold transition-colors truncate ${
                sideTab === 'permissions'
                  ? 'bg-white text-[#1A1329] shadow-sm'
                  : 'text-[#6E6287] hover:text-[#1A1329]'
              }`}
            >
              {t.voiceRoom.permissionsTab}
            </button>
          </div>

          {sideTab === 'chat' ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {activeRoom.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      msg.type === 'gift'
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                        : msg.type === 'system'
                        ? 'bg-[#F5EFFB] text-purple-900'
                        : 'bg-[#FAF8FC] border border-[#EFE7F8] text-[#1A1329]'
                    }`}
                  >
                    <span className="font-bold mr-1.5">{msg.senderName}</span>
                    <span
                      className={`mr-1.5 text-[11px] font-semibold ${
                        msg.type === 'gift' ? 'text-pink-100' : roleTextColor(msg.senderRole)
                      }`}
                    >
                      [{roleLabel(msg.senderRole)}]
                    </span>
                    <span>{msg.text}</span>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleChatSubmit}
                className="p-3 border-t border-[#F2ECF9] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={t.voiceRoom.roomChatPlaceholder}
                  className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-[#FAF8FC] border border-[#EAE1F4] text-xs text-[#1A1329] focus:outline-none focus:border-purple-600"
                />
                <button
                  type="submit"
                  aria-label={t.chat.send}
                  className="min-h-[42px] min-w-[42px] rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white flex items-center justify-center shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          ) : sideTab === 'listeners' ? (
            <div className="flex-1 overflow-y-auto divide-y divide-[#F5EFFB] p-2">
              {activeRoom.listeners.map((listener) => {
                const lName = language === 'bn' ? listener.nameBn : listener.name;
                return (
                  <div key={listener.userId} className="p-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar src={listener.avatar} name={lName} size="sm" vipTier={listener.vipTier} />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1A1329] truncate">{lName}</p>
                        {listener.handRaised && (
                          <p className="text-[11px] text-pink-600 font-medium flex items-center gap-1">
                            <Hand className="h-3 w-3" />
                            <span>{t.voiceRoom.handRaised}</span>
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {perms.canInviteToSeat && (
                        <button
                          onClick={() => inviteListenerToSeat(listener.userId)}
                          className="min-h-[34px] px-2.5 rounded-xl bg-[#F5EFFB] hover:bg-purple-100 text-purple-800 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          <span>{t.voiceRoom.inviteToSeat}</span>
                        </button>
                      )}
                      {perms.canBanFromRoom && (
                        <button
                          onClick={() => banListenerFromRoom(listener.userId)}
                          title={t.voiceRoom.banFromRoom}
                          aria-label={t.voiceRoom.banFromRoom}
                          className="min-h-[34px] min-w-[34px] rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center"
                        >
                          <Ban className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Role-Based Permissions Summary */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-[#1A1329]">
                  {t.voiceRoom.permissionsSummaryTitle} ({roleLabel(activeRoomRole)})
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {permissionItems.map((item) => (
                    <div
                      key={item.key}
                      className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-2 ${
                        item.allowed
                          ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                          : 'bg-[#FAF8FC] border-[#EAE1F4] text-[#8B7DA8]'
                      }`}
                    >
                      {item.allowed ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className="truncate font-medium">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Banned Members List */}
              <div className="space-y-2 pt-3 border-t border-[#F2ECF9]">
                <h4 className="text-xs font-bold text-[#1A1329]">
                  {t.voiceRoom.bannedListTitle} ({bannedList.length})
                </h4>
                {bannedList.length === 0 ? (
                  <p className="text-xs text-[#6E6287]">{t.voiceRoom.noBannedUsers}</p>
                ) : (
                  <div className="space-y-2">
                    {bannedList.map((member) => {
                      const mName = language === 'bn' ? member.nameBn : member.name;
                      return (
                        <div
                          key={member.userId}
                          className="p-2.5 rounded-xl bg-rose-50/50 border border-rose-200 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1A1329] truncate">{mName}</p>
                            <p className="text-[11px] text-[#6E6287]">
                              {roleLabel(member.bannedByRole)} · {member.bannedAt}
                            </p>
                          </div>
                          {perms.canBanFromRoom && (
                            <button
                              onClick={() => unbanRoomMember(member.userId)}
                              className="min-h-[32px] px-2.5 rounded-lg bg-white border border-[#E5D9F2] text-xs font-semibold text-[#1A1329] hover:bg-[#F5EFFB]"
                            >
                              {t.voiceRoom.unbanUser}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Fixed Bottom Stage Controls Bar */}
      <div className="fixed bottom-0 left-0 right-0 lg:left-64 z-30 bg-white/95 backdrop-blur-md border-t border-[#EAE1F4] px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            {selfSeat ? (
              <>
                <button
                  onClick={toggleSelfMic}
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap ${
                    selfSeat.isMuted
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-purple-600 text-white'
                  }`}
                >
                  {selfSeat.isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  <span>{selfSeat.isMuted ? t.voiceRoom.unmuteSelf : t.voiceRoom.muteSelf}</span>
                </button>
                <button
                  onClick={stepDownFromSeat}
                  className="min-h-[44px] px-3.5 rounded-xl border border-[#E5D9F2] text-xs font-semibold text-[#4E3D6E] hover:bg-[#F5EFFB] whitespace-nowrap"
                >
                  {t.voiceRoom.stepDown}
                </button>
              </>
            ) : (
              <button
                onClick={toggleHandRaise}
                className="min-h-[44px] px-4 rounded-xl bg-[#F5EFFB] hover:bg-purple-100 text-purple-800 text-xs font-semibold flex items-center gap-2 whitespace-nowrap"
              >
                <Hand className="h-4 w-4" />
                <span>{t.voiceRoom.raiseHand}</span>
              </button>
            )}
          </div>

          <button
            onClick={() => setShowGiftModal(true)}
            className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold flex items-center gap-2 whitespace-nowrap shadow-sm"
          >
            <Gift className="h-4 w-4" />
            <span>{t.voiceRoom.sendGiftBtn}</span>
          </button>
        </div>
      </div>

      {/* Seat Role & Moderation Modal */}
      {selectedSeat && selectedSeat.userId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl border border-[#EAE1F4] w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1A1329]">{t.voiceRoom.manageSeatTitle}</h3>
              <button
                onClick={() => setSelectedSeat(null)}
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-[#F5EFFB] flex items-center justify-center text-[#6E6287]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8FC] border border-[#EAE1F4]">
              <Avatar
                src={selectedSeat.avatar}
                name={(language === 'bn' ? selectedSeat.nameBn : selectedSeat.name) ?? ''}
                size="md"
                vipTier={selectedSeat.vipTier}
              />
              <div>
                <p className="text-sm font-bold text-[#1A1329]">
                  {language === 'bn' ? selectedSeat.nameBn : selectedSeat.name}
                </p>
                <p className="text-xs font-semibold text-purple-700">
                  {roleLabel(selectedSeat.role)} · #{selectedSeat.seatNumber}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {canManageSelectedSeat ? (
                <>
                  {perms.canPromoteAdmin && selectedSeat.role !== 'admin' && (
                    <button
                      onClick={() => {
                        manageSeatMember(selectedSeat.seatNumber, 'promote_admin');
                        setSelectedSeat(null);
                      }}
                      className="w-full min-h-[44px] px-4 rounded-xl border border-[#E5D9F2] hover:bg-[#F5EFFB] text-sm font-semibold text-[#1A1329] flex items-center gap-2.5"
                    >
                      <Crown className="h-4 w-4 text-pink-600" />
                      <span>{t.voiceRoom.promoteAdmin}</span>
                    </button>
                  )}

                  {perms.canPromoteModerator && selectedSeat.role !== 'moderator' && (
                    <button
                      onClick={() => {
                        manageSeatMember(selectedSeat.seatNumber, 'promote_mod');
                        setSelectedSeat(null);
                      }}
                      className="w-full min-h-[44px] px-4 rounded-xl border border-[#E5D9F2] hover:bg-[#F5EFFB] text-sm font-semibold text-[#1A1329] flex items-center gap-2.5"
                    >
                      <Shield className="h-4 w-4 text-purple-600" />
                      <span>{t.voiceRoom.promoteMod}</span>
                    </button>
                  )}

                  {perms.canDemoteToSpeaker && selectedSeat.role !== 'speaker' && (
                    <button
                      onClick={() => {
                        manageSeatMember(selectedSeat.seatNumber, 'demote_speaker');
                        setSelectedSeat(null);
                      }}
                      className="w-full min-h-[44px] px-4 rounded-xl border border-[#E5D9F2] hover:bg-[#F5EFFB] text-sm font-semibold text-[#1A1329] flex items-center gap-2.5"
                    >
                      <ShieldAlert className="h-4 w-4 text-[#6E6287]" />
                      <span>{t.voiceRoom.demoteSpeaker}</span>
                    </button>
                  )}

                  {perms.canMuteOthers && (
                    <button
                      onClick={() => {
                        manageSeatMember(selectedSeat.seatNumber, 'toggle_mute');
                        setSelectedSeat(null);
                      }}
                      className="w-full min-h-[44px] px-4 rounded-xl border border-[#E5D9F2] hover:bg-[#F5EFFB] text-sm font-semibold text-[#1A1329] flex items-center gap-2.5"
                    >
                      {selectedSeat.isMuted ? (
                        <Mic className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <MicOff className="h-4 w-4 text-amber-600" />
                      )}
                      <span>
                        {selectedSeat.isMuted ? t.voiceRoom.unmuteSpeaker : t.voiceRoom.muteSpeaker}
                      </span>
                    </button>
                  )}

                  {perms.canKickFromSeat && (
                    <button
                      onClick={() => {
                        manageSeatMember(selectedSeat.seatNumber, 'kick');
                        setSelectedSeat(null);
                      }}
                      className="w-full min-h-[44px] px-4 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-sm font-semibold text-amber-800 flex items-center gap-2.5"
                    >
                      <UserMinus className="h-4 w-4" />
                      <span>{t.voiceRoom.removeFromSeat}</span>
                    </button>
                  )}

                  {perms.canBanFromRoom && (
                    <button
                      onClick={() => {
                        manageSeatMember(selectedSeat.seatNumber, 'ban');
                        setSelectedSeat(null);
                      }}
                      className="w-full min-h-[44px] px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-sm font-semibold text-rose-700 flex items-center gap-2.5"
                    >
                      <Ban className="h-4 w-4" />
                      <span>{t.voiceRoom.banFromRoom}</span>
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={() => {
                    setSelectedSeat(null);
                    setShowGiftModal(true);
                  }}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <Gift className="h-4 w-4" />
                  <span>{t.voiceRoom.sendGiftBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Room Gift Picker Modal */}
      {showGiftModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl border border-[#EAE1F4] w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#1A1329]">{t.voiceRoom.sendGiftBtn}</h3>
                <p className="text-xs text-[#6E6287] flex items-center gap-1 tabular-nums">
                  <Gem className="h-3.5 w-3.5 text-pink-600" />
                  <span>
                    {currentUser.diamonds} {t.wallet.diamondsUnit}
                  </span>
                </p>
              </div>
              <button
                onClick={() => setShowGiftModal(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-[#F5EFFB] flex items-center justify-center text-[#6E6287]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {GIFT_CATALOG.map((gift) => (
                <button
                  key={gift.id}
                  onClick={async () => {
                    const hostDisplay =
                      language === 'bn' ? activeRoom.hostNameBn : activeRoom.hostName;
                    await sendRoomGift(gift, hostDisplay);
                    setShowGiftModal(false);
                  }}
                  className="p-3 rounded-2xl border border-[#EAE1F4] hover:border-pink-400 hover:bg-pink-50/40 flex flex-col items-center gap-2 transition-colors"
                >
                  <span className="h-10 w-10 rounded-xl bg-[#F5EFFB] text-purple-700 flex items-center justify-center">
                    <GiftIcon iconKey={gift.iconKey} className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold text-[#1A1329] text-center">
                    {language === 'bn' ? gift.nameBn : gift.name}
                  </span>
                  <span className="text-xs font-bold text-pink-700 tabular-nums">
                    {gift.diamonds} {t.wallet.diamondsUnit}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
