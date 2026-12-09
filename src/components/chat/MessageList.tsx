import React from 'react';
import { Check, CheckCheck, Clock, FileText, Gift, Mic } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ChatMessage, MessageStatus } from '../../types';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MessageList({ messages }: { messages: ChatMessage[] }) {
  const { t } = useApp();

  const renderStatus = (status?: MessageStatus) => {
    if (!status) return null;
    if (status === 'sending') {
      return (
        <span title={t.chat.statusSending} className="inline-flex items-center gap-0.5">
          <Clock className="h-3 w-3" />
          <span>{t.chat.statusSending}</span>
        </span>
      );
    }
    if (status === 'sent') {
      return (
        <span title={t.chat.statusSent} className="inline-flex items-center gap-0.5">
          <Check className="h-3 w-3" />
          <span>{t.chat.statusSent}</span>
        </span>
      );
    }
    if (status === 'delivered') {
      return (
        <span title={t.chat.statusDelivered} className="inline-flex items-center gap-0.5">
          <CheckCheck className="h-3 w-3" />
          <span>{t.chat.statusDelivered}</span>
        </span>
      );
    }
    return (
      <span title={t.chat.statusRead} className="inline-flex items-center gap-0.5 text-pink-200">
        <CheckCheck className="h-3 w-3" />
        <span>{t.chat.statusRead}</span>
      </span>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
      {messages.map((msg) => {
        const isMe = msg.sender === 'me';

        if (msg.type === 'call_log') {
          return (
            <div key={msg.id} className="flex justify-center">
              <span className="text-xs text-[#6E6287] bg-white border border-[#EAE1F4] px-3 py-1.5 rounded-xl">
                {msg.text} · {msg.timestamp}
              </span>
            </div>
          );
        }

        if (msg.type === 'gift') {
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm shadow-sm flex items-center gap-2">
                <Gift className="h-4 w-4 shrink-0" />
                <span>
                  {msg.text} ({msg.giftDiamonds} {t.wallet.diamondsUnit})
                </span>
              </div>
            </div>
          );
        }

        return (
          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[82%] sm:max-w-[68%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed space-y-2 ${
                isMe
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-br-sm'
                  : 'bg-white border border-[#EAE1F4] text-[#1A1329] rounded-bl-sm'
              }`}
            >
              {/* Image Attachment Preview */}
              {msg.type === 'image' && msg.attachment?.previewUrl && (
                <div className="rounded-xl overflow-hidden border border-white/20">
                  <img
                    src={msg.attachment.previewUrl}
                    alt={msg.attachment.fileName}
                    className="max-h-56 w-full object-cover"
                  />
                </div>
              )}

              {/* Generic File Attachment Card */}
              {msg.type === 'file' && msg.attachment && (
                <div
                  className={`p-2.5 rounded-xl flex items-center gap-2.5 ${
                    isMe ? 'bg-white/15' : 'bg-[#FAF8FC] border border-[#EAE1F4]'
                  }`}
                >
                  <FileText className="h-5 w-5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{msg.attachment.fileName}</p>
                    <p className="text-[10px] opacity-80 tabular-nums">
                      {formatBytes(msg.attachment.fileSizeBytes)}
                    </p>
                  </div>
                </div>
              )}

              {/* Voice Note */}
              {msg.type === 'voice' ? (
                <div className="flex items-center gap-3 min-w-[160px]">
                  <Mic className="h-4 w-4 shrink-0" />
                  <div className="flex-1 h-1.5 rounded-full bg-current opacity-30" />
                  <span className="text-xs tabular-nums">0:{msg.durationSec ?? 12}</span>
                </div>
              ) : (
                msg.text && <p>{msg.text}</p>
              )}

              <div
                className={`text-[10px] tabular-nums flex items-center justify-end gap-2 ${
                  isMe ? 'text-white/80' : 'text-[#8B7DA8]'
                }`}
              >
                <span>{msg.timestamp}</span>
                {isMe && renderStatus(msg.status)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
