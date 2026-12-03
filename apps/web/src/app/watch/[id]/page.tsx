'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { Bookmark, Check, MessageSquare, Send, Server, Star } from 'lucide-react';
import type { CommentDTO, MediaItemDTO, StreamSourceDTO } from '@cineflow/shared-types';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
import { WebPlayer } from '@/components/WebPlayer';
import { MovieCard } from '@/components/MovieCard';

export default function WatchPage() {
  const params = useParams<{ id: string }>();
  const { user, activeProfile } = useAuth();
  const [media, setMedia] = useState<MediaItemDTO | null>(null);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [initialPos, setInitialPos] = useState(0);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [comments, setComments] = useState<CommentDTO[]>([]);
  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState(5);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) return;
    let decodedId = params.id;
    try {
      decodedId = decodeURIComponent(params.id);
    } catch {
      decodedId = params.id;
    }
    setError(null);
    apiClient
      .getMediaDetail(decodedId)
      .then((item) => {
        setMedia(item);
        if (item.sources && item.sources.length > 0) {
          setSelectedSourceId(item.sources[0].id);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Không tải được phim'));

    apiClient.getComments(decodedId).then(setComments).catch(() => {});
  }, [params.id]);

  useEffect(() => {
    if (!activeProfile || !media) return;
    apiClient
      .getContinueWatching(activeProfile.id)
      .then((list) => {
        const found = list.find((item) => item.mediaId === media.id);
        if (found) setInitialPos(found.positionSeconds);
      })
      .catch(() => {});

    apiClient
      .getWatchlist(activeProfile.id)
      .then((list) => {
        setInWatchlist(list.some((item) => item.id === media.id));
      })
      .catch(() => {});
  }, [activeProfile, media]);

  const activeSource: StreamSourceDTO | undefined = useMemo(() => {
    if (!media?.sources?.length) return undefined;
    return media.sources.find((s) => s.id === selectedSourceId) ?? media.sources[0];
  }, [media, selectedSourceId]);

  const activeIndex = useMemo(() => {
    if (!media?.sources?.length || !activeSource) return -1;
    return media.sources.findIndex((s) => s.id === activeSource.id);
  }, [media, activeSource]);

  const hasNextEpisode =
    Boolean(media?.mediaType === 'tv') &&
    activeIndex >= 0 &&
    activeIndex + 1 < (media?.sources?.length ?? 0);

  const handleNextEpisode = useCallback(() => {
    if (!media?.sources?.length || activeIndex < 0) return;
    if (activeIndex + 1 < media.sources.length) {
      setSelectedSourceId(media.sources[activeIndex + 1].id);
      setInitialPos(0);
    }
  }, [media, activeIndex]);

  const handleProgress = useCallback(
    (positionSeconds: number, durationSeconds: number) => {
      if (!activeProfile || !media || !activeSource) return;
      apiClient
        .saveWatchProgress({
          profileId: activeProfile.id,
          mediaId: media.id,
          season: activeSource.season,
          episode: activeSource.episode,
          positionSeconds,
          durationSeconds,
        })
        .catch(() => {});
    },
    [activeProfile, media, activeSource]
  );

  const handleToggleWatchlist = async () => {
    if (!activeProfile || !media) return;
    const res = await apiClient.toggleWatchlist(activeProfile.id, media.id);
    setInWatchlist(res.added);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!media || !commentText.trim()) return;
    const created = await apiClient.addComment(media.id, rating, commentText.trim());
    setComments((prev) => [created, ...prev]);
    setCommentText('');
  };

  if (error) {
    return <div className="rounded-2xl bg-red-950/30 p-8 text-center text-red-300">{error}</div>;
  }

  if (!media) {
    return <div className="aspect-video w-full animate-pulse rounded-2xl bg-white/5" />;
  }

  return (
    <div className="space-y-8">
      {cinemaMode && (
        <div
          onClick={() => setCinemaMode(false)}
          className="fixed inset-0 z-30 bg-black/90 transition-opacity"
        />
      )}

      <div className={cinemaMode ? 'relative z-40 -mx-4 sm:mx-0' : '-mx-4 sm:mx-0'}>
        {activeSource ? (
          <WebPlayer
            source={activeSource}
            initialPositionSeconds={initialPos}
            hasNextEpisode={hasNextEpisode}
            cinemaMode={cinemaMode}
            onToggleCinemaMode={() => setCinemaMode((v) => !v)}
            onNextEpisode={handleNextEpisode}
            onProgress={handleProgress}
            onEnded={handleNextEpisode}
          />
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-2xl bg-[#141821] text-slate-400">
            Chưa có nguồn phát khả dụng cho phim này.
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{media.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-400">
                <span>{media.releaseYear || '—'}</span>
                {media.durationMinutes && <span>{media.durationMinutes} phút</span>}
                {media.rating && (
                  <span className="flex items-center gap-1 text-amber-400">
                    <Star className="h-4 w-4 fill-current" />
                    {media.rating.toFixed(1)}
                  </span>
                )}
                {media.genres.map((g) => (
                  <span key={g} className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-slate-200">
                    {g}
                  </span>
                ))}
              </div>
            </div>

            {activeProfile && (
              <button
                onClick={handleToggleWatchlist}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  inWatchlist
                    ? 'bg-emerald-600 text-white'
                    : 'border border-white/15 bg-white/5 text-white hover:bg-white/10'
                }`}
              >
                {inWatchlist ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                {inWatchlist ? 'Đã lưu' : 'Yêu thích'}
              </button>
            )}
          </div>

          {media.overview && <p className="leading-relaxed text-slate-300">{media.overview}</p>}

          <div className="rounded-xl border border-white/10 bg-[#141821]/60 px-4 py-2.5 text-xs text-slate-400">
            Phím tắt: <strong className="text-slate-200">Space</strong> (Tạm dừng/Phát) •{' '}
            <strong className="text-slate-200">← / →</strong> (Tua 10s) •{' '}
            <strong className="text-slate-200">F</strong> (Toàn màn hình) •{' '}
            <strong className="text-slate-200">M</strong> (Tắt tiếng)
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#141821] p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-300">
            <Server className="h-4 w-4 text-[#E50914]" />
            Chọn Server / Tập phim
          </h2>
          <div className="space-y-2">
            {(media.sources ?? []).map((src) => {
              const active = src.id === activeSource?.id;
              return (
                <button
                  key={src.id}
                  onClick={() => {
                    setSelectedSourceId(src.id);
                    setInitialPos(0);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                    active
                      ? 'bg-[#E50914] font-semibold text-white'
                      : 'bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <div>
                    <div>{src.serverLabel}</div>
                    <div className="text-xs opacity-80">
                      {src.providerName} • {src.language}
                    </div>
                  </div>
                  <span className="rounded bg-black/40 px-2 py-0.5 text-xs font-bold">
                    {src.quality}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bình luận & Đánh giá */}
      <section className="rounded-2xl border border-white/10 bg-[#141821] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
          <MessageSquare className="h-5 w-5 text-[#E50914]" />
          Đánh giá & Bình luận ({comments.length})
        </h2>

        {user ? (
          <form onSubmit={handleCommentSubmit} className="mb-6 space-y-3">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <span>Chấm điểm:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className={star <= rating ? 'text-amber-400' : 'text-slate-600'}
                >
                  <Star className="h-5 w-5 fill-current" />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Chia sẻ cảm nhận của bạn về bộ phim..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white focus:border-[#E50914] focus:outline-none"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
              >
                <Send className="h-4 w-4" />
                Gửi
              </button>
            </div>
          </form>
        ) : (
          <p className="mb-4 text-sm text-slate-400">Đăng nhập để viết đánh giá và bình luận.</p>
        )}

        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="rounded-xl bg-white/5 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">{c.userName}</span>
                <span className="flex items-center gap-1 text-xs text-amber-400">
                  <Star className="h-3.5 w-3.5 fill-current" /> {c.rating}/5
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-300">{c.content}</p>
            </div>
          ))}
        </div>
      </section>

      {media.related && media.related.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-bold text-white">Phim Tương Tự</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {media.related.map((m) => (
              <MovieCard key={m.id} media={m} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
