import React, { useMemo, useState } from 'react';
import { Headphones, Lock, Mic, Plus, Search, Users, X } from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { useApp } from '../context/AppContext';
import { VoiceRoomCategory } from '../types';

export function VoiceLobbyPage() {
  const { t, language, voiceRooms, enterVoiceRoom, createVoiceRoom } = useApp();
  const [category, setCategory] = useState<VoiceRoomCategory>('all');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<VoiceRoomCategory, 'all'>>('adda');
  const [newSeats, setNewSeats] = useState<6 | 8>(8);
  const [newPrivate, setNewPrivate] = useState(false);
  const [newAnnouncement, setNewAnnouncement] = useState('');

  const filteredRooms = useMemo(() => {
    return voiceRooms.filter((room) => {
      if (category !== 'all' && room.category !== category) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        room.title.toLowerCase().includes(q) ||
        room.titleBn.toLowerCase().includes(q) ||
        room.hostName.toLowerCase().includes(q) ||
        room.hostNameBn.toLowerCase().includes(q)
      );
    });
  }, [voiceRooms, category, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createVoiceRoom({
      title: newTitle,
      category: newCategory,
      totalSeats: newSeats,
      isPrivate: newPrivate,
      announcement: newAnnouncement,
    });
    setShowCreateModal(false);
    setNewTitle('');
    setNewAnnouncement('');
  };

  const categories: VoiceRoomCategory[] = ['all', 'adda', 'music', 'poetry', 'gaming', 'tech'];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#1A1329]">{t.rooms.lobbyTitle}</h2>
          <p className="text-sm text-[#53486B] mt-1">{t.rooms.lobbySubtitle}</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold hover:opacity-95 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap shadow-sm self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>{t.rooms.createRoomBtn}</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#1A1329] text-white'
                  : 'bg-white border border-[#EAE1F4] text-[#53486B] hover:bg-[#F5EFFB]'
              }`}
            >
              {t.rooms.categories[cat]}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.rooms.searchPlaceholder}
            className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-white border border-[#EAE1F4] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600"
          />
        </div>
      </div>

      {/* Room Cards Grid */}
      {filteredRooms.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#EAE1F4] p-10 text-center space-y-4">
          <Mic className="h-10 w-10 text-purple-400 mx-auto" />
          <p className="text-sm text-[#53486B]">{t.rooms.emptyRooms}</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold"
          >
            {t.rooms.createRoomBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRooms.map((room) => {
            const title = language === 'bn' ? room.titleBn : room.title;
            const host = language === 'bn' ? room.hostNameBn : room.hostName;
            const speakers = room.seats.filter((s) => s.userId !== null);
            const totalParticipants = speakers.length + room.listenerCount;
            const isFull = speakers.length >= room.totalSeats;
            const statusText = room.isPrivate
              ? t.rooms.statusPrivate
              : isFull
              ? t.rooms.statusFull
              : t.rooms.liveNow;

            return (
              <article
                key={room.id}
                className="bg-white rounded-2xl border border-[#EAE1F4] p-5 flex flex-col justify-between gap-4 hover:border-purple-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6E6287]">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold ${
                          isFull ? 'text-amber-700' : 'text-pink-700'
                        }`}
                      >
                        {statusText}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{t.rooms.categories[room.category]}</span>
                    </div>
                    {room.isPrivate && (
                      <span className="flex items-center gap-1 text-purple-700 font-medium">
                        <Lock className="h-3 w-3" />
                        <span>{t.rooms.privateRoom}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-[#1A1329] leading-snug">{title}</h3>

                  {/* Speaker Mini Avatars Preview */}
                  <div className="flex items-center gap-2 pt-1">
                    <div className="flex -space-x-2">
                      {speakers.slice(0, 4).map((seat) => (
                        <div
                          key={seat.seatNumber}
                          className="h-8 w-8 rounded-full border-2 border-white overflow-hidden bg-purple-100"
                        >
                          {seat.avatar && (
                            <img
                              src={seat.avatar}
                              alt={seat.name ?? ''}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    <span className="text-xs text-[#6E6287] tabular-nums">
                      {speakers.length}/{room.totalSeats} {t.home.seatsLabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F5EFFB]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar src={room.hostAvatar} name={host} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1A1329] truncate">
                        {t.rooms.ownerLabel}: {host}
                      </p>
                      <p className="text-xs text-[#6E6287] flex items-center gap-1 tabular-nums">
                        <Headphones className="h-3 w-3" />
                        <span>
                          {totalParticipants} {t.rooms.participantsLabel}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => enterVoiceRoom(room.id)}
                    className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold hover:opacity-95 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>{t.home.joinRoom}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Voice Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#EAE1F4] w-full max-w-lg p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1A1329]">{t.rooms.createModalTitle}</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-[#F5EFFB] flex items-center justify-center text-[#6E6287]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                  {t.rooms.roomTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.rooms.roomTitlePlaceholder}
                  className="w-full min-h-[46px] px-4 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                  {t.rooms.roomCategoryLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['adda', 'music', 'poetry', 'gaming', 'tech'] as const).map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setNewCategory(cat)}
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
                        newCategory === cat
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-[#FAF8FC] text-[#4E3D6E] border-[#E5D9F2]'
                      }`}
                    >
                      {t.rooms.categories[cat]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                    {t.rooms.seatCountLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {([6, 8] as const).map((cnt) => (
                      <button
                        type="button"
                        key={cnt}
                        onClick={() => setNewSeats(cnt)}
                        className={`min-h-[42px] rounded-xl text-xs font-semibold border tabular-nums ${
                          newSeats === cnt
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-[#FAF8FC] text-[#4E3D6E] border-[#E5D9F2]'
                        }`}
                      >
                        {cnt} {t.home.seatsLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                    {t.rooms.privacyLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewPrivate(false)}
                      className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold border truncate ${
                        !newPrivate
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-[#FAF8FC] text-[#4E3D6E] border-[#E5D9F2]'
                      }`}
                    >
                      {t.rooms.publicRoom}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewPrivate(true)}
                      className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold border truncate ${
                        newPrivate
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-[#FAF8FC] text-[#4E3D6E] border-[#E5D9F2]'
                      }`}
                    >
                      {t.rooms.privateRoom}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                  {t.rooms.announcementLabel}
                </label>
                <textarea
                  rows={2}
                  value={newAnnouncement}
                  onChange={(e) => setNewAnnouncement(e.target.value)}
                  placeholder={t.rooms.announcementPlaceholder}
                  className="w-full p-3 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="min-h-[44px] px-4 rounded-xl border border-[#E5D9F2] text-sm font-semibold text-[#53486B]"
                >
                  {t.rooms.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold"
                >
                  {t.rooms.launchRoomBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
