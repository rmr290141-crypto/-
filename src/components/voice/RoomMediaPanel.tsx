import React, { useRef, useState } from 'react';
import {
  Download,
  FileAudio,
  Film,
  Image as ImageIcon,
  Mic,
  Play,
  RefreshCw,
  Square,
  Trash2,
  Upload,
  Youtube,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { convertMediaFileToWav, extractYouTubeVideoId } from '../../utils/mediaConverter';

export function RoomMediaPanel() {
  const { t, language, activeRoom, shareRoomMedia, clearRoomMedia, showToast } = useApp();
  const [mediaTab, setMediaTab] = useState<'av' | 'converter' | 'youtube' | 'photo'>('av');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [youtubeError, setYoutubeError] = useState<string | null>(null);

  const [converting, setConverting] = useState(false);
  const [convertError, setConvertError] = useState<string | null>(null);
  const [convertedResult, setConvertedResult] = useState<{
    url: string;
    fileName: string;
    durationSec: number;
  } | null>(null);

  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const avInputRef = useRef<HTMLInputElement | null>(null);
  const convertInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  if (!activeRoom) return null;

  const handlePickAudioVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const isAudio = file.type.startsWith('audio/');
    if (!isVideo && !isAudio) {
      showToast(
        language === 'bn'
          ? 'অনুগ্রহ করে অডিও বা ভিডিও ফাইল নির্বাচন করুন।'
          : 'Please pick an audio or video file.',
      );
      return;
    }
    const url = URL.createObjectURL(file);
    shareRoomMedia({
      kind: isVideo ? 'video' : 'audio',
      title: file.name,
      url,
    });
  };

  const handleToggleMicRecord = async () => {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast(
        language === 'bn'
          ? 'এই ব্রাউজারে মাইক্রোফোন রেকর্ডিং সমর্থিত নয়।'
          : 'Microphone recording is unavailable in this browser.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        shareRoomMedia({
          kind: 'audio',
          title:
            language === 'bn'
              ? `ভয়েস ক্লিপ (${new Date().toLocaleTimeString()})`
              : `Voice Clip (${new Date().toLocaleTimeString()})`,
          url,
        });
        streamRef.current?.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      };

      recorder.start();
      setRecording(true);
    } catch {
      showToast(
        language === 'bn'
          ? 'মাইক্রোফোন অনুমতি পাওয়া যায়নি।'
          : 'Microphone permission was denied.',
      );
    }
  };

  const handleConvertFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setConvertError(null);
    setConvertedResult(null);
    setConverting(true);
    try {
      const out = await convertMediaFileToWav(file);
      setConvertedResult({
        url: out.url,
        fileName: out.fileName,
        durationSec: out.durationSec,
      });
    } catch {
      setConvertError(
        `${
          language === 'bn'
            ? 'এই ফাইলটি ব্রাউজার অডিও ইঞ্জিনে ডিকোড করা যায়নি।'
            : 'Browser audio decoder could not decode this file container.'
        } ${t.voiceRoom.converterUnsupportedNote}`,
      );
    } finally {
      setConverting(false);
    }
  };

  const handleShareYouTube = (e: React.FormEvent) => {
    e.preventDefault();
    setYoutubeError(null);
    const videoId = extractYouTubeVideoId(youtubeUrl);
    if (!videoId) {
      setYoutubeError(t.voiceRoom.youtubeInvalidError);
      return;
    }
    shareRoomMedia({
      kind: 'youtube',
      title: `YouTube · ${videoId}`,
      url: `https://www.youtube.com/embed/${videoId}`,
      youtubeId: videoId,
    });
    setYoutubeUrl('');
  };

  const handlePickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 3 * 1024 * 1024) {
      showToast(t.auth.photoInvalidError);
      return;
    }
    const url = URL.createObjectURL(file);
    shareRoomMedia({
      kind: 'image',
      title: file.name,
      url,
    });
  };

  const shared = activeRoom.sharedMedia;

  return (
    <section className="bg-white rounded-3xl border border-[#EAE1F4] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm sm:text-base font-bold text-[#1A1329]">
          {t.voiceRoom.mediaStageTitle}
        </h3>
        {shared && (
          <button
            type="button"
            onClick={clearRoomMedia}
            className="min-h-[34px] px-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.voiceRoom.clearMediaBtn}</span>
          </button>
        )}
      </div>

      {/* Active Shared Media Stage Display */}
      {shared && (
        <div className="rounded-2xl bg-[#1A1329] text-white p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs text-purple-200">
            <span className="font-semibold truncate text-white">{shared.title}</span>
            <span className="shrink-0">
              {t.voiceRoom.sharedByLabel} {shared.sharedBy} · {shared.sharedAt}
            </span>
          </div>

          {shared.kind === 'audio' && (
            <audio controls src={shared.url} className="w-full" />
          )}

          {shared.kind === 'video' && (
            <video
              controls
              src={shared.url}
              className="w-full max-h-72 rounded-xl bg-black"
            />
          )}

          {shared.kind === 'image' && (
            <img
              src={shared.url}
              alt={shared.title}
              className="w-full max-h-72 object-contain rounded-xl bg-black/40"
            />
          )}

          {shared.kind === 'youtube' && shared.youtubeId && (
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${shared.youtubeId}`}
                title={shared.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          )}
        </div>
      )}

      {/* Media Tool Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#FAF8FC] rounded-2xl border border-[#EAE1F4]">
        <button
          type="button"
          onClick={() => setMediaTab('av')}
          className={`min-h-[38px] px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
            mediaTab === 'av' ? 'bg-[#1A1329] text-white' : 'text-[#53486B] hover:bg-white'
          }`}
        >
          <Film className="h-3.5 w-3.5" />
          <span>{t.voiceRoom.mediaTabAudioVideo}</span>
        </button>
        <button
          type="button"
          onClick={() => setMediaTab('converter')}
          className={`min-h-[38px] px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
            mediaTab === 'converter' ? 'bg-[#1A1329] text-white' : 'text-[#53486B] hover:bg-white'
          }`}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{t.voiceRoom.mediaTabConverter}</span>
        </button>
        <button
          type="button"
          onClick={() => setMediaTab('youtube')}
          className={`min-h-[38px] px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
            mediaTab === 'youtube' ? 'bg-[#1A1329] text-white' : 'text-[#53486B] hover:bg-white'
          }`}
        >
          <Youtube className="h-3.5 w-3.5" />
          <span>{t.voiceRoom.mediaTabYoutube}</span>
        </button>
        <button
          type="button"
          onClick={() => setMediaTab('photo')}
          className={`min-h-[38px] px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
            mediaTab === 'photo' ? 'bg-[#1A1329] text-white' : 'text-[#53486B] hover:bg-white'
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span>{t.voiceRoom.mediaTabPhoto}</span>
        </button>
      </div>

      {/* Tab Content */}
      {mediaTab === 'av' && (
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={avInputRef}
            type="file"
            accept="audio/*,video/*"
            onChange={handlePickAudioVideo}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => avInputRef.current?.click()}
            className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            <span>{t.voiceRoom.pickMediaBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleToggleMicRecord()}
            className={`min-h-[42px] px-4 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              recording
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-[#FAF8FC] text-[#4E3D6E] border-[#E5D9F2] hover:bg-[#F5EFFB]'
            }`}
          >
            {recording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span>{recording ? t.voiceRoom.stopRecordBtn : t.voiceRoom.recordVoiceBtn}</span>
          </button>
        </div>
      )}

      {mediaTab === 'converter' && (
        <div className="space-y-3">
          <p className="text-xs text-[#53486B] leading-relaxed">{t.voiceRoom.converterDesc}</p>
          <input
            ref={convertInputRef}
            type="file"
            accept="audio/*,video/*"
            onChange={(e) => void handleConvertFile(e)}
            className="hidden"
          />
          <button
            type="button"
            disabled={converting}
            onClick={() => convertInputRef.current?.click()}
            className="min-h-[42px] px-4 rounded-xl bg-[#1A1329] text-white text-xs font-semibold flex items-center gap-2 disabled:opacity-60"
          >
            <FileAudio className="h-4 w-4 text-pink-400" />
            <span>{converting ? t.voiceRoom.convertingLabel : t.voiceRoom.convertToWavBtn}</span>
          </button>

          {convertError && (
            <p className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              {convertError}
            </p>
          )}

          {convertedResult && (
            <div className="p-3.5 rounded-2xl bg-[#FAF8FC] border border-[#EAE1F4] space-y-2.5">
              <p className="text-xs font-bold text-[#1A1329]">
                {convertedResult.fileName} ({convertedResult.durationSec}s)
              </p>
              <audio controls src={convertedResult.url} className="w-full" />
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={convertedResult.url}
                  download={convertedResult.fileName}
                  className="min-h-[38px] px-3.5 rounded-xl bg-white border border-[#E5D9F2] text-xs font-semibold text-[#1A1329] flex items-center gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{t.voiceRoom.downloadWavBtn}</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    shareRoomMedia({
                      kind: 'audio',
                      title: convertedResult.fileName,
                      url: convertedResult.url,
                    })
                  }
                  className="min-h-[38px] px-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{t.voiceRoom.shareToStageBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {mediaTab === 'youtube' && (
        <form onSubmit={handleShareYouTube} className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => {
                setYoutubeUrl(e.target.value);
                setYoutubeError(null);
              }}
              placeholder={t.voiceRoom.youtubePlaceholder}
              className="flex-1 min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-xs text-[#1A1329]"
            />
            <button
              type="submit"
              className="min-h-[42px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0"
            >
              <Youtube className="h-4 w-4" />
              <span>{t.voiceRoom.youtubePlayBtn}</span>
            </button>
          </div>
          {youtubeError && <p className="text-xs font-medium text-rose-700">{youtubeError}</p>}
        </form>
      )}

      {mediaTab === 'photo' && (
        <div className="flex items-center gap-3">
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            onChange={handlePickPhoto}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold flex items-center gap-2"
          >
            <ImageIcon className="h-4 w-4" />
            <span>{t.voiceRoom.pickPhotoBtn}</span>
          </button>
        </div>
      )}
    </section>
  );
}
