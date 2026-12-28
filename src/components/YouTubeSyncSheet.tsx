import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ChevronLeft,
  ExternalLink,
  ListMusic,
  LogOut,
  Plus,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  clearInMemoryYouTubeToken,
  getInMemoryYouTubeToken,
  signInWithGoogleForYouTube,
  signOutGoogle,
} from '../utils/googleAuth';
import { safeExternalUrl } from '../utils/playerFeatures';
import {
  fetchUserYouTubePlaylists,
  fetchYouTubePlaylistTracks,
  YouTubeApiError,
  type YouTubePlaylistSummary,
  type YouTubeTrackItem,
} from '../utils/youtubeApi';

interface YouTubeSyncSheetProps {
  accentHex: string;
  user: User | null;
  onUserChange: (user: User | null) => void;
  onImportPlaylist: (name: string, description: string, trackTitles: string[]) => void;
  onClose: () => void;
}

export function YouTubeSyncSheet({
  accentHex,
  user,
  onUserChange,
  onImportPlaylist,
  onClose,
}: YouTubeSyncSheetProps) {
  const [playlists, setPlaylists] = useState<YouTubePlaylistSummary[]>([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState<YouTubePlaylistSummary | null>(null);
  const [tracks, setTracks] = useState<YouTubeTrackItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPlaylists = useCallback(async (token: string) => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchUserYouTubePlaylists(token);
      setPlaylists(list);
    } catch (err) {
      if (err instanceof YouTubeApiError && err.status === 401) {
        clearInMemoryYouTubeToken();
        setError('Your Google session expired. Please sign in again.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to load YouTube playlists.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = getInMemoryYouTubeToken();
    if (user && token) {
      void loadPlaylists(token);
    }
  }, [user, loadPlaylists]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setError(null);
    try {
      const { user: signedInUser, accessToken } = await signInWithGoogleForYouTube();
      onUserChange(signedInUser);
      await loadPlaylists(accessToken);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sign-in was cancelled or blocked. Allow pop-ups and try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogle();
    onUserChange(null);
    setPlaylists([]);
    setSelectedPlaylist(null);
    setTracks([]);
    setError(null);
  };

  const handleOpenPlaylist = async (pl: YouTubePlaylistSummary) => {
    const token = getInMemoryYouTubeToken();
    if (!token) {
      setError('Please sign in again to inspect playlist tracks.');
      return;
    }
    setSelectedPlaylist(pl);
    setLoading(true);
    setError(null);
    try {
      const items = await fetchYouTubePlaylistTracks(token, pl.id);
      setTracks(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load playlist items.');
    } finally {
      setLoading(false);
    }
  };

  const openSafeUrl = (rawUrl: string) => {
    const safe = safeExternalUrl(rawUrl);
    if (safe) {
      window.open(safe, '_blank', 'noopener,noreferrer');
    }
  };

  const tokenPresent = Boolean(getInMemoryYouTubeToken());

  return (
    <div
      className="fixed inset-0 z-[58] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="YouTube Music sync"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full sm:max-w-md max-h-[88vh] flex flex-col rounded-t-[32px] sm:rounded-[30px] p-5 pb-7 sm:pb-5 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gloss-sheen" aria-hidden="true" />
        <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 min-w-0">
            {selectedPlaylist && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPlaylist(null);
                  setTracks([]);
                }}
                aria-label="Back to YouTube playlists"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-slate-200 hover:bg-white/14"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-white truncate">
                {selectedPlaylist ? selectedPlaylist.title : 'YouTube Music'}
              </h2>
              <p className="text-[11px] text-slate-400">
                Read-only playlist sync via Google Sign-In
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close YouTube sync"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar space-y-3">
          {!user || !tokenPresent ? (
            <div className="rounded-[24px] bg-black/35 border border-white/10 p-5 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/8 border border-white/15">
                <ListMusic className="h-6 w-6" style={{ color: accentHex }} />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-white">
                  Connect your YouTube library
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Sign in with Google to browse and import your real YouTube and YouTube Music playlists in read-only mode. Tokens stay strictly in memory for this session.
                </p>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-3 py-2 text-xs text-rose-200">
                  {error}
                </div>
              )}

              {/* Official-style Sign in with Google button */}
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn}
                className="mx-auto inline-flex items-center justify-center gap-3 rounded-full bg-white px-5 h-11 text-sm font-medium text-[#1f1f1f] shadow-lg hover:bg-slate-100 disabled:opacity-60 transition"
              >
                <svg className="h-4 w-4" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>{signingIn ? 'Signing in…' : 'Sign in with Google'}</span>
              </button>

              <p className="text-[11px] text-slate-500">
                Note: Google does not expose a native YouTube Music audio stream API. Track links open in YouTube Music while local audio plays right inside Echo.
              </p>
            </div>
          ) : (
            <>
              {/* Account bar */}
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.05] border border-white/10 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    {user.displayName || user.email || 'Connected Google Account'}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const token = getInMemoryYouTubeToken();
                      if (token) void loadPlaylists(token);
                    }}
                    aria-label="Refresh playlists"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-slate-200 hover:bg-white/14"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    aria-label="Sign out Google"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-rose-300 hover:bg-white/14"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-3 py-2 text-xs text-rose-200">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="space-y-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-16 rounded-2xl bg-white/[0.06] animate-pulse border border-white/8"
                    />
                  ))}
                </div>
              ) : selectedPlaylist ? (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onImportPlaylist(
                          selectedPlaylist.title,
                          selectedPlaylist.description || 'Imported from YouTube Music',
                          tracks.map((t) => t.title)
                        )
                      }
                      className="flex-1 flex items-center justify-center gap-2 rounded-full min-h-[40px] text-xs font-semibold text-on-accent"
                      style={{ backgroundColor: accentHex }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Import to Echo Library
                    </button>
                    <button
                      type="button"
                      onClick={() => openSafeUrl(selectedPlaylist.watchUrl)}
                      className="glass-button flex items-center justify-center gap-1.5 rounded-full px-4 min-h-[40px] text-xs text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open
                    </button>
                  </div>

                  {tracks.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                      No readable items in this playlist.
                    </p>
                  ) : (
                    tracks.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/8 p-2.5"
                      >
                        {t.thumbnailUrl ? (
                          <img
                            src={t.thumbnailUrl}
                            alt={t.title}
                            className="h-10 w-10 rounded-lg object-cover shrink-0"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-lg bg-white/10 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-white">{t.title}</p>
                          <p className="truncate text-xs text-slate-400">{t.artist}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openSafeUrl(t.watchUrl)}
                          aria-label={`Open ${t.title} on YouTube Music`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              ) : playlists.length === 0 ? (
                <div className="rounded-2xl bg-black/30 border border-white/10 p-6 text-center text-xs text-slate-400">
                  No playlists were found on this Google account yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {playlists.map((pl) => (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => void handleOpenPlaylist(pl)}
                      className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 p-2.5 text-left transition-colors"
                    >
                      {pl.thumbnailUrl ? (
                        <img
                          src={pl.thumbnailUrl}
                          alt={pl.title}
                          className="h-12 w-12 rounded-xl object-cover shrink-0"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                          <ListMusic className="h-5 w-5 text-slate-300" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{pl.title}</p>
                        <p className="truncate text-xs text-slate-400 tabular-nums">
                          {pl.channelTitle} · {pl.itemCount} items
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
