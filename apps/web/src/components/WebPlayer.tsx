'use client';

import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import type { StreamSourceDTO } from '@cineflow/shared-types';
import { proxyHlsUrl } from '@/lib/api';
import { FastForward, Lightbulb, PictureInPicture2, Settings, SkipForward } from 'lucide-react';

interface WebPlayerProps {
  source: StreamSourceDTO;
  initialPositionSeconds?: number;
  hasNextEpisode?: boolean;
  cinemaMode?: boolean;
  onToggleCinemaMode?: () => void;
  onNextEpisode?: () => void;
  onProgress?: (positionSeconds: number, durationSeconds: number) => void;
  onEnded?: () => void;
}

const SPEEDS = [0.5, 1, 1.25, 1.5, 2];

export function WebPlayer({
  source,
  initialPositionSeconds = 0,
  hasNextEpisode = false,
  cinemaMode = false,
  onToggleCinemaMode,
  onNextEpisode,
  onProgress,
  onEnded,
}: WebPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [levels, setLevels] = useState<Array<{ index: number; label: string }>>([]);
  const [currentLevel, setCurrentLevel] = useState<number>(-1);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setLevels([]);
    setCurrentLevel(-1);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const seekInitial = () => {
      if (initialPositionSeconds > 5 && video.duration > initialPositionSeconds) {
        video.currentTime = initialPositionSeconds;
      }
    };

    if (source.streamType === 'hls' && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });
      hlsRef.current = hls;
      const isIptv = source.providerName?.toLowerCase().includes('iptv');
      let triedProxy = Boolean(isIptv);
      hls.loadSource(isIptv ? proxyHlsUrl(source.streamUrl) : source.streamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal && data.type === Hls.ErrorTypes.NETWORK_ERROR && !triedProxy) {
          triedProxy = true;
          hls.loadSource(proxyHlsUrl(source.streamUrl));
          hls.startLoad();
        }
      });

      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        const mapped = data.levels.map((lvl, idx) => ({
          index: idx,
          label: lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`,
        }));
        setLevels(mapped);
        seekInitial();
        video.play().catch(() => {});
      });
    } else {
      video.src = source.streamUrl;
      video.addEventListener('loadedmetadata', seekInitial, { once: true });
      video.play().catch(() => {});
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [source.id, source.streamUrl, source.streamType, initialPositionSeconds]);

  // Keyboard shortcuts: Space (play/pause), ArrowLeft/Right (-/+10s), M (mute), F (fullscreen)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const video = videoRef.current;
      if (!video) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (video.paused) video.play().catch(() => {});
        else video.pause();
      } else if (e.code === 'ArrowRight') {
        video.currentTime = Math.min(video.duration || video.currentTime + 10, video.currentTime + 10);
      } else if (e.code === 'ArrowLeft') {
        video.currentTime = Math.max(0, video.currentTime - 10);
      } else if (e.key.toLowerCase() === 'm') {
        video.muted = !video.muted;
      } else if (e.key.toLowerCase() === 'f') {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else video.requestFullscreen?.().catch(() => {});
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const video = videoRef.current;
      if (!video || video.paused || !video.duration) return;
      onProgress?.(Math.floor(video.currentTime), Math.floor(video.duration));
    }, 8000);
    return () => clearInterval(timer);
  }, [onProgress]);

  const handleQualityChange = (levelIndex: number) => {
    setCurrentLevel(levelIndex);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIndex;
    }
    setShowSettings(false);
  };

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const handlePiP = async () => {
    const video = videoRef.current;
    if (!video || !document.pictureInPictureEnabled) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {
      // ignore PiP errors
    }
  };

  const canSkipIntro =
    typeof source.introStartSec === 'number' &&
    typeof source.introEndSec === 'number' &&
    currentTime >= source.introStartSec &&
    currentTime < source.introEndSec;

  const handleSkipIntro = () => {
    if (videoRef.current && typeof source.introEndSec === 'number') {
      videoRef.current.currentTime = source.introEndSec;
    }
  };

  if (source.streamType === 'youtube' || source.streamType === 'embed') {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/15">
        <iframe
          src={source.streamUrl}
          title={source.serverLabel}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
        {onToggleCinemaMode && (
          <button
            onClick={onToggleCinemaMode}
            title="Chế độ rạp phim (Tắt đèn)"
            className={`absolute right-4 top-4 z-20 flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20 backdrop-blur ${
              cinemaMode ? 'bg-amber-500 text-black' : 'bg-black/75 text-white hover:bg-black'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Tắt đèn
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/15">
      <video
        ref={videoRef}
        controls
        playsInline
        crossOrigin="anonymous"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={onEnded}
        className="h-full w-full"
      >
        {source.subtitles.map((sub) => (
          <track
            key={`${sub.lang}-${sub.url}`}
            kind="subtitles"
            srcLang={sub.lang}
            label={sub.label}
            src={sub.url}
          />
        ))}
      </video>

      {canSkipIntro && (
        <button
          onClick={handleSkipIntro}
          className="absolute bottom-16 right-4 z-20 flex items-center gap-2 rounded-lg bg-white/95 px-4 py-2 text-sm font-bold text-black shadow-lg transition hover:bg-white"
        >
          <FastForward className="h-4 w-4" />
          Bỏ qua giới thiệu
        </button>
      )}

      <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
        {hasNextEpisode && onNextEpisode && (
          <button
            onClick={onNextEpisode}
            title="Tập tiếp theo"
            className="flex items-center gap-1 rounded-lg bg-black/75 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur hover:bg-black"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Tập sau
          </button>
        )}

        {onToggleCinemaMode && (
          <button
            onClick={onToggleCinemaMode}
            title="Chế độ rạp phim (Tắt đèn)"
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20 backdrop-blur ${
              cinemaMode ? 'bg-amber-500 text-black' : 'bg-black/75 text-white hover:bg-black'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Tắt đèn
          </button>
        )}

        <button
          onClick={handlePiP}
          title="Thu nhỏ nổi (Picture-in-Picture)"
          className="hidden items-center gap-1 rounded-lg bg-black/75 px-2.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur hover:bg-black sm:flex"
        >
          <PictureInPicture2 className="h-3.5 w-3.5" />
          PiP
        </button>

        <div className="relative">
          <button
            onClick={() => setShowSettings((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg bg-black/75 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur hover:bg-black"
          >
            <Settings className="h-3.5 w-3.5" />
            {currentLevel === -1
              ? `Auto • ${playbackRate}x`
              : `${levels.find((l) => l.index === currentLevel)?.label || 'Auto'} • ${playbackRate}x`}
          </button>

          {showSettings && (
            <div className="absolute right-0 mt-1.5 w-44 rounded-xl border border-white/15 bg-[#141821]/95 p-2 shadow-xl backdrop-blur">
              <div className="mb-1 px-2 text-[10px] font-bold uppercase text-slate-400">
                Tốc độ phát
              </div>
              <div className="mb-2 flex flex-wrap gap-1 px-1">
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSpeedChange(s)}
                    className={`rounded px-2 py-1 text-xs ${
                      playbackRate === s
                        ? 'bg-[#E50914] font-bold text-white'
                        : 'bg-white/5 text-slate-200 hover:bg-white/15'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>

              {levels.length > 0 && (
                <>
                  <div className="mb-1 border-t border-white/10 px-2 pt-2 text-[10px] font-bold uppercase text-slate-400">
                    Độ phân giải
                  </div>
                  <button
                    onClick={() => handleQualityChange(-1)}
                    className={`block w-full rounded-lg px-3 py-1.5 text-left text-xs ${
                      currentLevel === -1
                        ? 'bg-[#E50914] font-bold text-white'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    Auto (ABR)
                  </button>
                  {levels.map((lvl) => (
                    <button
                      key={lvl.index}
                      onClick={() => handleQualityChange(lvl.index)}
                      className={`block w-full rounded-lg px-3 py-1.5 text-left text-xs ${
                        currentLevel === lvl.index
                          ? 'bg-[#E50914] font-bold text-white'
                          : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
