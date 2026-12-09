import React from 'react';
import { Check, Search, UserPlus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Friend } from '../../types';
import { Avatar } from '../common/Avatar';

interface FriendSidebarProps {
  friends: Friend[];
  selectedFriendId: string | null;
  search: string;
  onSearchChange: (val: string) => void;
  filter: 'all' | 'online' | 'favorites' | 'requests';
  onFilterChange: (f: 'all' | 'online' | 'favorites' | 'requests') => void;
  requestCount: number;
  onSelectFriend: (id: string) => void;
  onOpenAddFriend: () => void;
  className?: string;
}

export function FriendSidebar({
  friends,
  selectedFriendId,
  search,
  onSearchChange,
  filter,
  onFilterChange,
  requestCount,
  onSelectFriend,
  onOpenAddFriend,
  className = '',
}: FriendSidebarProps) {
  const { t, language, acceptFriendRequest, declineFriendRequest } = useApp();

  return (
    <section className={`flex-col border-r border-[#EAE1F4] bg-white ${className}`}>
      <div className="p-4 border-b border-[#F2ECF9] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#1A1329]">{t.chat.title}</h2>
          <button
            onClick={onOpenAddFriend}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F5EFFB] hover:bg-purple-100 text-purple-800 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>{t.chat.addFriendBtn}</span>
          </button>
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-[#8B7DA8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.chat.searchPlaceholder}
            className="w-full min-h-[42px] pl-9 pr-3 rounded-xl bg-[#FAF8FC] border border-[#EAE1F4] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600 focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-4 gap-1 p-1 bg-[#F4EFFA] rounded-xl">
          {(
            [
              { id: 'all', label: t.chat.filterAll },
              { id: 'online', label: t.chat.filterOnline },
              { id: 'favorites', label: t.chat.filterFavorites },
              {
                id: 'requests',
                label: requestCount
                  ? `${t.chat.filterRequests} (${requestCount})`
                  : t.chat.filterRequests,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => onFilterChange(tab.id)}
              className={`min-h-[34px] px-1.5 rounded-lg text-[11px] font-semibold transition-colors truncate ${
                filter === tab.id
                  ? 'bg-white text-[#1A1329] shadow-sm'
                  : 'text-[#6E6287] hover:text-[#1A1329]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#F5EFFB]">
        {friends.map((friend) => {
          const name = language === 'bn' ? friend.nameBn : friend.name;
          const subtitle = language === 'bn' ? friend.lastSeenBn : friend.lastSeen;
          const isSelected = selectedFriendId === friend.id;

          if (friend.isPendingRequest) {
            return (
              <div key={friend.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={friend.avatar} name={name} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1A1329] truncate">{name}</p>
                    <p className="text-xs text-[#6E6287] truncate">{subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => acceptFriendRequest(friend.id)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 flex items-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{t.chat.acceptRequest}</span>
                  </button>
                  <button
                    onClick={() => declineFriendRequest(friend.id)}
                    aria-label={t.chat.declineRequest}
                    className="min-h-[36px] min-w-[36px] rounded-lg border border-[#E5D9F2] text-[#6E6287] hover:bg-rose-50 hover:text-rose-700 flex items-center justify-center"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          }

          return (
            <button
              key={friend.id}
              onClick={() => onSelectFriend(friend.id)}
              className={`w-full p-4 flex items-center justify-between gap-3 text-left transition-colors ${
                isSelected ? 'bg-[#F5EFFB]' : 'hover:bg-[#FAF8FC]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  src={friend.avatar}
                  name={name}
                  size="md"
                  vipTier={friend.vipTier}
                  status={friend.status}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1A1329] truncate">{name}</p>
                  <p className="text-xs text-[#6E6287] truncate">{subtitle}</p>
                </div>
              </div>
              {friend.unreadCount > 0 && (
                <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-pink-600 text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {friend.unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
