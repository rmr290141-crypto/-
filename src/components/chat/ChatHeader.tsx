import React from 'react';
import { ArrowLeft, Phone, Video } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Friend } from '../../types';
import { Avatar } from '../common/Avatar';

interface ChatHeaderProps {
  friend: Friend;
  onBackMobile: () => void;
}

export function ChatHeader({ friend, onBackMobile }: ChatHeaderProps) {
  const { t, language, startCall } = useApp();

  const statusText = (status: string) => {
    if (status === 'online') return t.chat.online;
    if (status === 'in_room') return t.chat.inRoom;
    if (status === 'busy') return t.chat.busy;
    return t.chat.offline;
  };

  const name = language === 'bn' ? friend.nameBn : friend.name;

  return (
    <div className="px-4 sm:px-6 py-3.5 bg-white border-b border-[#EAE1F4] flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onBackMobile}
          aria-label={t.chat.backToList}
          className="md:hidden min-h-[40px] min-w-[40px] rounded-xl hover:bg-[#F5EFFB] flex items-center justify-center text-[#4E3D6E]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <Avatar
          src={friend.avatar}
          name={name}
          size="md"
          vipTier={friend.vipTier}
          status={friend.status}
        />
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#1A1329] truncate">{name}</p>
          <p className="text-xs text-[#6E6287] truncate">
            {statusText(friend.status)} · {friend.bondhuId}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => startCall(friend, 'audio')}
          title={t.chat.audioCall}
          aria-label={t.chat.audioCall}
          className="min-h-[42px] min-w-[42px] rounded-xl bg-[#F5EFFB] hover:bg-purple-100 text-purple-700 flex items-center justify-center transition-colors"
        >
          <Phone className="h-4 w-4" />
        </button>
        <button
          onClick={() => startCall(friend, 'video')}
          title={t.chat.videoCall}
          aria-label={t.chat.videoCall}
          className="min-h-[42px] min-w-[42px] rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:opacity-95 flex items-center justify-center transition-opacity"
        >
          <Video className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
