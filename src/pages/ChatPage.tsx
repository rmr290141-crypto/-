import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { ChatComposer } from '../components/chat/ChatComposer';
import { ChatHeader } from '../components/chat/ChatHeader';
import { FriendSidebar } from '../components/chat/FriendSidebar';
import { MessageList } from '../components/chat/MessageList';
import { useApp } from '../context/AppContext';

export function ChatPage() {
  const {
    t,
    language,
    friends,
    selectedFriendId,
    setSelectedFriendId,
    messages,
    addFriendByName,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'online' | 'favorites' | 'requests'>('all');
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);
  const [newFriendInput, setNewFriendInput] = useState('');

  const filteredFriends = useMemo(() => {
    return friends.filter((f) => {
      const name = (language === 'bn' ? f.nameBn : f.name).toLowerCase();
      const matchesQuery =
        !search.trim() ||
        name.includes(search.toLowerCase()) ||
        f.bondhuId.toLowerCase().includes(search.toLowerCase());
      if (!matchesQuery) return false;
      if (filter === 'requests') return Boolean(f.isPendingRequest);
      if (f.isPendingRequest) return false;
      if (filter === 'online') return f.status === 'online' || f.status === 'in_room';
      if (filter === 'favorites') return f.isFavorite;
      return true;
    });
  }, [friends, filter, search, language]);

  const activeFriend = useMemo(
    () => friends.find((f) => f.id === selectedFriendId && !f.isPendingRequest) ?? null,
    [friends, selectedFriendId],
  );

  const threadMessages = useMemo(
    () => (activeFriend ? messages.filter((m) => m.friendId === activeFriend.id) : []),
    [messages, activeFriend],
  );

  const requestCount = friends.filter((f) => f.isPendingRequest).length;

  const handleAddFriendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendInput.trim()) return;
    addFriendByName(newFriendInput);
    setNewFriendInput('');
    setShowAddFriendModal(false);
  };

  return (
    <div className="bg-white rounded-3xl border border-[#EAE1F4] overflow-hidden grid grid-cols-1 md:grid-cols-[330px_1fr] min-h-[580px] lg:h-[calc(100vh-140px)]">
      <FriendSidebar
        friends={filteredFriends}
        selectedFriendId={activeFriend?.id ?? null}
        search={search}
        onSearchChange={setSearch}
        filter={filter}
        onFilterChange={setFilter}
        requestCount={requestCount}
        onSelectFriend={(id) => {
          setSelectedFriendId(id);
          setMobileShowChat(true);
        }}
        onOpenAddFriend={() => setShowAddFriendModal(true)}
        className={mobileShowChat ? 'hidden md:flex' : 'flex'}
      />

      <section
        className={`${
          mobileShowChat ? 'flex' : 'hidden md:flex'
        } flex-col bg-[#FAF8FC] relative min-w-0`}
      >
        {activeFriend ? (
          <>
            <ChatHeader
              friend={activeFriend}
              onBackMobile={() => setMobileShowChat(false)}
            />
            <MessageList messages={threadMessages} />
            <ChatComposer friend={activeFriend} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 text-center text-sm text-[#6E6287]">
            {t.chat.noConversationSelected}
          </div>
        )}
      </section>

      {/* Add Friend Modal */}
      {showAddFriendModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#EAE1F4] w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1A1329]">{t.chat.addFriendTitle}</h3>
              <button
                onClick={() => setShowAddFriendModal(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-[#F5EFFB] flex items-center justify-center text-[#6E6287]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddFriendSubmit} className="space-y-4">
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
                  onClick={() => setShowAddFriendModal(false)}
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
