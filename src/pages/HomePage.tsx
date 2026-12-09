import React from 'react';
import {
  ArrowRight,
  Clock,
  Crown,
  Gem,
  Gift,
  Headphones,
  MapPin,
  MessageCircle,
  Mic,
  Phone,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/mockData';

export function HomePage() {
  const {
    t,
    language,
    currentUser,
    friends,
    voiceRooms,
    recentActivities,
    setRoute,
    setSelectedFriendId,
    enterVoiceRoom,
    startCall,
  } = useApp();

  if (!currentUser) return null;

  const userName = language === 'bn' ? currentUser.nameBn : currentUser.name;
  const userCity = language === 'bn' ? currentUser.cityBn : currentUser.city;
  const activeFriends = friends.filter((f) => !f.isPendingRequest);

  return (
    <div className="space-y-8">
      {/* Hero Banner Split */}
      <section className="rounded-3xl bg-white border border-[#EAE1F4] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-pink-600">
              {t.home.greetingPrefix}, {userName}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1329] leading-snug">
              {t.home.heroHeadline}
            </h2>
            <p className="text-sm sm:text-base text-[#53486B] leading-relaxed max-w-xl">
              {t.home.heroBody}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setRoute('rooms')}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold hover:opacity-95 transition-opacity flex items-center gap-2 whitespace-nowrap shadow-sm"
            >
              <Mic className="h-4 w-4" />
              <span>{t.home.startRoomCta}</span>
            </button>
            <button
              onClick={() => setRoute('chat')}
              className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-[#1A1329] text-sm font-semibold hover:bg-[#F3ECFB] transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 text-purple-600" />
              <span>{t.home.openChatCta}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#F5EFFB] min-h-[200px]">
          <img
            src={ASSETS.heroCommunity}
            alt={t.appName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* User Profile Summary + Recent Activity Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* User Profile Summary Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#EAE1F4] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1A1329]">{t.home.profileCardTitle}</h3>
            <button
              onClick={() => setRoute('profile')}
              className="text-xs font-semibold text-purple-700 hover:text-pink-600 flex items-center gap-1 whitespace-nowrap"
            >
              <span>{t.home.viewProfile}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <Avatar
              src={currentUser.avatar}
              name={userName}
              size="lg"
              vipTier={currentUser.vipTier}
              status="online"
            />
            <div className="min-w-0">
              <p className="text-base font-bold text-[#1A1329] truncate">{userName}</p>
              <p className="text-xs text-[#6E6287] font-mono">
                {currentUser.bondhuId} ·{' '}
                <span className="font-sans inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {userCity}
                </span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#F4EFFA] text-center">
            <div className="p-2 rounded-xl bg-[#FAF8FC]">
              <p className="text-base font-bold text-[#1A1329] tabular-nums">
                {currentUser.friendsCount}
              </p>
              <p className="text-[11px] text-[#6E6287]">{t.profile.friendsLabel}</p>
            </div>
            <div className="p-2 rounded-xl bg-[#FAF8FC]">
              <p className="text-base font-bold text-[#1A1329] tabular-nums">
                {currentUser.followersCount}
              </p>
              <p className="text-[11px] text-[#6E6287]">{t.profile.followersLabel}</p>
            </div>
            <div className="p-2 rounded-xl bg-[#FAF8FC]">
              <p className="text-base font-bold text-pink-700 tabular-nums">
                {currentUser.diamonds.toLocaleString()}
              </p>
              <p className="text-[11px] text-[#6E6287]">{t.wallet.diamondsUnit}</p>
            </div>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EAE1F4] p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1A1329]">{t.home.recentActivityTitle}</h3>
            <Clock className="h-4 w-4 text-[#8B7DA8]" />
          </div>

          <div className="divide-y divide-[#F5EFFB]">
            {recentActivities.slice(0, 4).map((item) => {
              const Icon =
                item.kind === 'message'
                  ? MessageCircle
                  : item.kind === 'room'
                  ? Mic
                  : item.kind === 'gift'
                  ? Gift
                  : item.kind === 'friend'
                  ? UserPlus
                  : Phone;
              return (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-8 w-8 rounded-xl bg-[#F5EFFB] text-purple-700 flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="text-xs sm:text-sm text-[#1A1329] truncate">
                      {language === 'bn' ? item.titleBn : item.title}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#6E6287] whitespace-nowrap shrink-0">
                    {language === 'bn' ? item.timeAgoBn : item.timeAgo}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section aria-labelledby="quick-actions-heading" className="space-y-3">
        <h3 id="quick-actions-heading" className="text-base font-bold text-[#1A1329]">
          {t.home.quickActionsTitle}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => {
              if (activeFriends[0]) startCall(activeFriends[0], 'audio');
            }}
            className="min-h-[84px] p-4 rounded-2xl bg-white border border-[#EAE1F4] hover:border-purple-300 text-left flex flex-col justify-between transition-colors"
          >
            <span className="h-9 w-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Phone className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-[#1A1329]">{t.home.audioCallAction}</span>
          </button>

          <button
            onClick={() => {
              if (activeFriends[0]) startCall(activeFriends[0], 'video');
            }}
            className="min-h-[84px] p-4 rounded-2xl bg-white border border-[#EAE1F4] hover:border-pink-300 text-left flex flex-col justify-between transition-colors"
          >
            <span className="h-9 w-9 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center">
              <Video className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-[#1A1329]">{t.home.videoCallAction}</span>
          </button>

          <button
            onClick={() => setRoute('wallet')}
            className="min-h-[84px] p-4 rounded-2xl bg-white border border-[#EAE1F4] hover:border-purple-300 text-left flex flex-col justify-between transition-colors"
          >
            <span className="h-9 w-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Gem className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-[#1A1329]">{t.home.giftStoreAction}</span>
          </button>

          <button
            onClick={() => setRoute('vip')}
            className="min-h-[84px] p-4 rounded-2xl bg-white border border-[#EAE1F4] hover:border-pink-300 text-left flex flex-col justify-between transition-colors"
          >
            <span className="h-9 w-9 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center">
              <Crown className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-[#1A1329]">{t.home.vipClubAction}</span>
          </button>
        </div>
      </section>

      {/* Online Friends Strip */}
      <section aria-labelledby="online-friends-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 id="online-friends-heading" className="text-base font-bold text-[#1A1329]">
            {t.home.onlineFriendsTitle}
          </h3>
          <button
            onClick={() => setRoute('friends')}
            className="text-xs font-semibold text-purple-700 hover:text-pink-600 flex items-center gap-1 whitespace-nowrap"
          >
            <span>{t.home.viewAll}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {activeFriends.slice(0, 4).map((friend) => {
            const name = language === 'bn' ? friend.nameBn : friend.name;
            const seen = language === 'bn' ? friend.lastSeenBn : friend.lastSeen;
            return (
              <div
                key={friend.id}
                className="p-3.5 rounded-2xl bg-white border border-[#EAE1F4] flex items-center justify-between gap-3"
              >
                <button
                  onClick={() => {
                    setSelectedFriendId(friend.id);
                    setRoute('chat');
                  }}
                  className="flex items-center gap-3 min-w-0 text-left flex-1"
                >
                  <Avatar
                    src={friend.avatar}
                    name={name}
                    size="md"
                    vipTier={friend.vipTier}
                    status={friend.status}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1A1329] truncate">{name}</p>
                    <p className="text-xs text-[#6E6287] truncate">{seen}</p>
                  </div>
                </button>
                <button
                  onClick={() => startCall(friend, 'audio')}
                  aria-label={`${t.chat.audioCall} ${name}`}
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-[#F5EFFB] hover:bg-purple-100 text-purple-700 flex items-center justify-center transition-colors shrink-0"
                >
                  <Phone className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Voice Rooms */}
      <section aria-labelledby="live-rooms-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 id="live-rooms-heading" className="text-base font-bold text-[#1A1329]">
            {t.home.liveRoomsTitle}
          </h3>
          <button
            onClick={() => setRoute('rooms')}
            className="text-xs font-semibold text-purple-700 hover:text-pink-600 flex items-center gap-1 whitespace-nowrap"
          >
            <span>{t.home.viewAll}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {voiceRooms.map((room) => {
            const title = language === 'bn' ? room.titleBn : room.title;
            const host = language === 'bn' ? room.hostNameBn : room.hostName;
            const activeSpeakers = room.seats.filter((s) => s.userId !== null).length;
            const totalParticipants = activeSpeakers + room.listenerCount;
            return (
              <div
                key={room.id}
                className="p-5 rounded-2xl bg-white border border-[#EAE1F4] flex flex-col justify-between gap-4 hover:border-purple-300 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#6E6287]">
                    <span className="font-semibold text-pink-700">{t.home.activeNow}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.rooms.categories[room.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {activeSpeakers}/{room.totalSeats} {t.home.seatsLabel}
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-[#1A1329] leading-snug">{title}</h4>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#F5EFFB]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar src={room.hostAvatar} name={host} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1A1329] truncate">{host}</p>
                      <p className="text-xs text-[#6E6287] flex items-center gap-1 tabular-nums">
                        <Headphones className="h-3 w-3" />
                        <span>
                          {totalParticipants} {t.home.participantsLabel}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => enterVoiceRoom(room.id)}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold hover:opacity-95 transition-opacity flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>{t.home.joinRoom}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
