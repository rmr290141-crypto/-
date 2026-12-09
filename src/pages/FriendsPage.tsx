import React, { useMemo, useState } from 'react';
import {
  Check,
  MessageCircle,
  Phone,
  Search,
  UserPlus,
  Video,
  X,
} from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { useApp } from '../context/AppContext';

export function FriendsPage() {
  const {
    t,
    language,
    friends,
    acceptFriendRequest,
    declineFriendRequest,
    addFriendByName,
    setSelectedFriendId,
    setRoute,
    startCall,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'online' | 'favorites'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFriendInput, setNewFriendInput] = useState('');

  const pendingRequests = friends.filter((f) => f.isPendingRequest);

  const visibleFriends = useMemo(() => {
    return friends.filter((f) => {
      if (f.isPendingRequest) return false;
      const name = (language === 'bn' ? f.nameBn : f.name).toLowerCase();
      const q = search.trim().toLowerCase();
      if (q && !name.includes(q) && !f.bondhuId.toLowerCase().includes(q)) return false;
      if (filter === 'online') return f.status === 'online' || f.status === 'in_room';
      if (filter === 'favorites') return f.isFavorite;
      return true;
    });
  }, [friends, filter, search, language]);

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendInput.trim()) return;
    addFriendByName(newFriendInput);
    setNewFriendInput('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#1A1329]">
            {t.chat.friendsDirectoryTitle}
          </h2>
          <p className="text-sm text-[#53486B] mt-1">{t.chat.friendsDirectorySubtitle}</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold flex items-center gap-2 whitespace-nowrap self-start sm:self-auto"
        >
          <UserPlus className="h-4 w-4" />
          <span>{t.chat.addFriendBtn}</span>
        </button>
      </div>

      {/* Friend Requests Queue */}
      {pendingRequests.length > 0 && (
        <section className="bg-white rounded-3xl border border-[#EAE1F4] p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#1A1329]">
            {t.chat.filterRequests} ({pendingRequests.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingRequests.map((req) => {
              const name = language === 'bn' ? req.nameBn : req.name;
              return (
                <div
                  key={req.id}
                  className="p-3.5 rounded-2xl bg-[#FAF8FC] border border-[#EAE1F4] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={req.avatar} name={name} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1A1329] truncate">{name}</p>
                      <p className="text-xs text-[#6E6287] font-mono">{req.bondhuId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => acceptFriendRequest(req.id)}
                      className="min-h-[38px] px-3 rounded-xl bg-purple-600 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{t.chat.acceptRequest}</span>
                    </button>
                    <button
                      onClick={() => declineFriendRequest(req.id)}
                      aria-label={t.chat.declineRequest}
                      className="min-h-[38px] min-w-[38px] rounded-xl border border-[#E5D9F2] bg-white text-[#6E6287] flex items-center justify-center"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'all', label: t.chat.filterAll },
              { id: 'online', label: t.chat.filterOnline },
              { id: 'favorites', label: t.chat.filterFavorites },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-[#1A1329] text-white'
                  : 'bg-white border border-[#EAE1F4] text-[#53486B] hover:bg-[#F5EFFB]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.chat.searchPlaceholder}
            className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-white border border-[#EAE1F4] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600"
          />
        </div>
      </div>

      {/* Friends Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleFriends.map((friend) => {
          const name = language === 'bn' ? friend.nameBn : friend.name;
          const bio = language === 'bn' ? friend.bioBn : friend.bio;
          const lastSeen = language === 'bn' ? friend.lastSeenBn : friend.lastSeen;

          return (
            <article
              key={friend.id}
              className="bg-white rounded-2xl border border-[#EAE1F4] p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <Avatar
                  src={friend.avatar}
                  name={name}
                  size="lg"
                  vipTier={friend.vipTier}
                  status={friend.status}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold text-[#1A1329] truncate">{name}</h3>
                  <p className="text-xs text-[#6E6287] font-mono">
                    {friend.bondhuId} · {lastSeen}
                  </p>
                  <p className="text-xs text-[#53486B] mt-1.5 line-clamp-2">{bio}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-[#F4EFFA]">
                <button
                  onClick={() => {
                    setSelectedFriendId(friend.id);
                    setRoute('chat');
                  }}
                  className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#F5EFFB] hover:bg-purple-100 text-purple-900 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>{t.chat.messageAction}</span>
                </button>
                <button
                  onClick={() => startCall(friend, 'audio')}
                  aria-label={t.chat.audioCall}
                  className="min-h-[40px] min-w-[40px] rounded-xl border border-[#EAE1F4] hover:bg-[#FAF8FC] text-purple-700 flex items-center justify-center"
                >
                  <Phone className="h-4 w-4" />
                </button>
                <button
                  onClick={() => startCall(friend, 'video')}
                  aria-label={t.chat.videoCall}
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white flex items-center justify-center"
                >
                  <Video className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add Friend Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#EAE1F4] w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1A1329]">{t.chat.addFriendTitle}</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-[#F5EFFB] flex items-center justify-center text-[#6E6287]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddFriend} className="space-y-4">
              <input
                type="text"
                value={newFriendInput}
                onChange={(e) => setNewFriendInput(e.target.value)}
                placeholder={t.chat.addFriendPlaceholder}
                className="w-full min-h-[46px] px-4 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600 focus:bg-white"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[44px] px-4 rounded-xl border border-[#E5D9F2] text-sm font-semibold text-[#53486B]"
                >
                  {t.rooms.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold"
                >
                  {t.chat.addFriendConfirm}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
