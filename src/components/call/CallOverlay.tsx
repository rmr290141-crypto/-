import React, { useEffect, useState } from 'react';
import {
  Camera,
  CameraOff,
  Gift,
  Mic,
  MicOff,
  PhoneOff,
  Shield,
  Video,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GIFT_CATALOG } from '../../data/mockData';
import { Avatar } from '../common/Avatar';

export function CallOverlay() {
  const {
    t,
    language,
    activeCall,
    currentUser,
    endCall,
    toggleCallMute,
    toggleCallSpeaker,
    toggleCallCamera,
    switchCallType,
    sendGiftToFriend,
  } = useApp();

  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!activeCall || activeCall.status !== 'connected') {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeCall?.id, activeCall?.status]);

  if (!activeCall) return null;

  const peerName = language === 'bn' ? activeCall.peerNameBn : activeCall.peerName;
  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');

  const isVideo = activeCall.type === 'video';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isVideo ? t.call.videoCallTitle : t.call.audioCallTitle}
      className="fixed inset-0 z-50 bg-[#180E2E] text-white flex flex-col justify-between overflow-hidden"
    >
      {/* Background Visual for Video vs Audio */}
      {isVideo ? (
        <div className="absolute inset-0">
          <img
            src={activeCall.videoPortrait || activeCall.peerAvatar}
            alt={peerName}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-black/85" />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#2B1258] via-[#4A1768] to-[#831843]"
        />
      )}

      {/* Top Status Bar */}
      <div className="relative z-10 px-5 sm:px-8 pt-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-purple-200 flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5" />
            <span>{t.call.hdEncrypted}</span>
          </p>
          <p className="text-sm font-semibold text-white mt-0.5">
            {isVideo ? t.call.videoCallTitle : t.call.audioCallTitle}
          </p>
        </div>

        <div className="text-right">
          <span className="text-sm font-mono tabular-nums font-semibold px-3 py-1.5 rounded-xl bg-black/30 border border-white/15">
            {activeCall.status === 'ringing' ? t.call.ringing : `${mins}:${secs}`}
          </span>
        </div>
      </div>

      {/* Center Stage */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6">
        {!isVideo ? (
          <div className="flex flex-col items-center text-center space-y-5">
            <div className="relative">
              <span className="voice-speaking-ring absolute -inset-3 rounded-full border-2 border-pink-400/60" />
              <Avatar src={activeCall.peerAvatar} name={peerName} size="xl" />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-bold">{peerName}</h2>
              <p className="text-sm text-purple-200">
                {activeCall.status === 'ringing' ? t.call.ringing : t.call.connected}
              </p>
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col justify-end items-end pb-4">
            {/* Self-view Picture-in-Picture */}
            <div className="w-28 sm:w-36 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-white/40 bg-[#251745] shadow-xl flex flex-col items-center justify-center relative">
              {activeCall.isCameraOn && currentUser ? (
                <img
                  src={currentUser.avatar}
                  alt={t.call.youLabel}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <CameraOff className="h-6 w-6 text-purple-200" />
              )}
              <span className="absolute bottom-1.5 left-2 text-[11px] font-semibold bg-black/60 px-2 py-0.5 rounded-md">
                {t.call.youLabel}
              </span>
            </div>
            <div className="self-start mt-auto">
              <h2 className="text-2xl font-bold">{peerName}</h2>
              <p className="text-sm text-purple-100">
                {activeCall.status === 'ringing' ? t.call.ringing : t.call.connected}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Call Controls */}
      <div className="relative z-10 px-4 sm:px-8 pb-8 pt-4">
        <div className="max-w-lg mx-auto bg-black/45 backdrop-blur-md border border-white/15 rounded-3xl p-4 flex items-center justify-around gap-2">
          <button
            onClick={toggleCallMute}
            className={`min-h-[52px] min-w-[52px] px-3 rounded-2xl flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              activeCall.isMuted ? 'bg-white text-[#1A1329]' : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            {activeCall.isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            <span>{activeCall.isMuted ? t.call.unmute : t.call.mute}</span>
          </button>

          {isVideo ? (
            <button
              onClick={toggleCallCamera}
              className={`min-h-[52px] min-w-[52px] px-3 rounded-2xl flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                !activeCall.isCameraOn ? 'bg-white text-[#1A1329]' : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              {activeCall.isCameraOn ? <Camera className="h-5 w-5" /> : <CameraOff className="h-5 w-5" />}
              <span>{activeCall.isCameraOn ? t.call.cameraOn : t.call.cameraOff}</span>
            </button>
          ) : (
            <button
              onClick={toggleCallSpeaker}
              className={`min-h-[52px] min-w-[52px] px-3 rounded-2xl flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                activeCall.isSpeakerOn ? 'bg-white text-[#1A1329]' : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <Volume2 className="h-5 w-5" />
              <span>{t.call.speaker}</span>
            </button>
          )}

          <button
            onClick={switchCallType}
            className="min-h-[52px] min-w-[52px] px-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors"
          >
            <Video className="h-5 w-5" />
            <span className="truncate max-w-[68px]">
              {isVideo ? t.call.switchToAudio : t.call.switchToVideo}
            </span>
          </button>

          <button
            onClick={() => sendGiftToFriend(GIFT_CATALOG[0], peerName, activeCall.peerId)}
            className="min-h-[52px] min-w-[52px] px-3 rounded-2xl bg-pink-500/30 hover:bg-pink-500/45 text-white flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors"
          >
            <Gift className="h-5 w-5 text-pink-200" />
            <span>{t.call.sendGift}</span>
          </button>

          <button
            onClick={endCall}
            aria-label={t.call.endCall}
            className="min-h-[52px] min-w-[56px] px-4 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors"
          >
            <PhoneOff className="h-5 w-5" />
            <span>{t.call.endCall}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
