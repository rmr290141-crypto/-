import React, { useRef, useState } from 'react';
import { FileText, Gift, Image as ImageIcon, Mic, Paperclip, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GIFT_CATALOG } from '../../data/mockData';
import { chatService } from '../../services/apiClient';
import { ChatAttachment, Friend } from '../../types';
import { GiftIcon } from '../common/GiftIcon';

interface ChatComposerProps {
  friend: Friend;
}

export function ChatComposer({ friend }: ChatComposerProps) {
  const { t, language, currentUser, sendMessage, sendGiftToFriend } = useApp();
  const [draft, setDraft] = useState('');
  const [showGiftTray, setShowGiftTray] = useState(false);
  const [stagedAttachment, setStagedAttachment] = useState<ChatAttachment | null>(null);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await chatService.prepareAttachmentUpload(file);
    if (res.ok && res.data) {
      setStagedAttachment(res.data);
    }
    e.target.value = '';
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() && !stagedAttachment) return;
    await sendMessage(friend.id, draft, 'text', stagedAttachment ?? undefined);
    setDraft('');
    setStagedAttachment(null);
  };

  const handleSendVoiceNote = async () => {
    await sendMessage(friend.id, '', 'voice');
  };

  return (
    <div className="bg-white border-t border-[#EAE1F4]">
      {/* Staged Attachment Preview */}
      {stagedAttachment && (
        <div className="px-4 py-2.5 border-b border-[#F2ECF9] bg-[#FAF8FC] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {stagedAttachment.kind === 'image' && stagedAttachment.previewUrl ? (
              <img
                src={stagedAttachment.previewUrl}
                alt={stagedAttachment.fileName}
                className="h-11 w-11 rounded-xl object-cover border border-[#EAE1F4] shrink-0"
              />
            ) : (
              <span className="h-11 w-11 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#1A1329] truncate">
                {stagedAttachment.fileName}
              </p>
              <p className="text-[11px] text-[#6E6287]">{t.chat.attachmentReady}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStagedAttachment(null)}
            aria-label={t.chat.removeAttachment}
            className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            {t.chat.removeAttachment}
          </button>
        </div>
      )}

      {/* Inline Gift Tray */}
      {showGiftTray && (
        <div className="p-3 border-b border-[#F2ECF9]">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-semibold text-[#4E3D6E]">
              {t.chat.sendGift} ({currentUser?.diamonds ?? 0} {t.wallet.diamondsUnit})
            </span>
            <button
              type="button"
              onClick={() => setShowGiftTray(false)}
              className="text-xs text-[#6E6287] hover:text-[#1A1329]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {GIFT_CATALOG.map((gift) => (
              <button
                type="button"
                key={gift.id}
                onClick={async () => {
                  await sendGiftToFriend(
                    gift,
                    language === 'bn' ? friend.nameBn : friend.name,
                    friend.id,
                  );
                  setShowGiftTray(false);
                }}
                className="p-2 rounded-xl border border-[#EAE1F4] hover:border-pink-400 hover:bg-pink-50/40 flex flex-col items-center gap-1 transition-colors"
              >
                <GiftIcon iconKey={gift.iconKey} className="h-5 w-5 text-purple-700" />
                <span className="text-[11px] font-medium text-[#1A1329] truncate w-full text-center">
                  {language === 'bn' ? gift.nameBn : gift.name}
                </span>
                <span className="text-[10px] font-semibold text-pink-700 tabular-nums">
                  {gift.diamonds}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hidden File Inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleFilePick}
        className="hidden"
      />
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFilePick}
        className="hidden"
      />

      {/* Composer Bar */}
      <form onSubmit={handleSend} className="p-3 sm:p-4 flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => imageInputRef.current?.click()}
          title={t.chat.attachImage}
          aria-label={t.chat.attachImage}
          className="min-h-[44px] min-w-[40px] sm:min-w-[44px] rounded-xl border border-[#EAE1F4] hover:bg-[#F5EFFB] text-purple-700 flex items-center justify-center shrink-0 transition-colors"
        >
          <ImageIcon className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title={t.chat.attachFile}
          aria-label={t.chat.attachFile}
          className="min-h-[44px] min-w-[40px] sm:min-w-[44px] rounded-xl border border-[#EAE1F4] hover:bg-[#F5EFFB] text-[#53486B] flex items-center justify-center shrink-0 transition-colors"
        >
          <Paperclip className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          type="button"
          onClick={() => setShowGiftTray((p) => !p)}
          title={t.chat.sendGift}
          aria-label={t.chat.sendGift}
          className="hidden sm:flex min-h-[44px] min-w-[44px] rounded-xl border border-[#EAE1F4] hover:bg-pink-50 text-pink-600 items-center justify-center shrink-0 transition-colors"
        >
          <Gift className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={handleSendVoiceNote}
          title={t.chat.voiceNoteSample}
          aria-label={t.chat.voiceNoteSample}
          className="hidden sm:flex min-h-[44px] min-w-[44px] rounded-xl border border-[#EAE1F4] hover:bg-[#F5EFFB] text-purple-700 items-center justify-center shrink-0 transition-colors"
        >
          <Mic className="h-5 w-5" />
        </button>

        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.chat.typeMessagePlaceholder}
          className="flex-1 min-w-0 min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-[#FAF8FC] border border-[#EAE1F4] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600 focus:bg-white"
        />

        <button
          type="submit"
          aria-label={t.chat.send}
          className="min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold hover:opacity-95 flex items-center gap-1.5 shrink-0"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">{t.chat.send}</span>
        </button>
      </form>
    </div>
  );
}
