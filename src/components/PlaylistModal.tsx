import { useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import type { Playlist, Track } from '../data/tracks';

interface PlaylistModalProps {
  mode: 'create' | 'assign';
  trackToAdd?: Track | null;
  playlists: Playlist[];
  accentHex: string;
  onClose: () => void;
  onCreatePlaylist: (name: string, description: string, initialTrackId?: string) => void;
  onToggleTrackInPlaylist: (playlistId: string, trackId: string) => void;
}

export function PlaylistModal({
  mode,
  trackToAdd,
  playlists,
  accentHex,
  onClose,
  onCreatePlaylist,
  onToggleTrackInPlaylist,
}: PlaylistModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a playlist name.');
      return;
    }
    onCreatePlaylist(trimmed, description.trim() || 'Curated neon session.', trackToAdd?.id);
    setName('');
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="playlist-modal-title"
    >
      <div className="glass-panel w-full sm:max-w-md rounded-t-[32px] sm:rounded-[30px] p-6 pb-8 sm:pb-6">
        <div className="gloss-sheen" aria-hidden="true" />
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />

        <div className="relative z-10 flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 id="playlist-modal-title" className="font-display text-xl font-semibold text-white">
              {mode === 'assign' && trackToAdd ? `Save "${trackToAdd.title}"` : 'Create Playlist'}
            </h2>
            {mode === 'assign' && trackToAdd && (
              <p className="text-xs text-slate-400 mt-0.5">
                Choose a playlist or create a new one below.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-full text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === 'assign' && trackToAdd && playlists.length > 0 && (
          <div className="relative z-10 mb-5 space-y-2 max-h-[190px] overflow-y-auto no-scrollbar">
            {playlists.map((pl) => {
              const included = pl.trackIds.includes(trackToAdd.id);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => onToggleTrackInPlaylist(pl.id, trackToAdd.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left hover:bg-white/[0.09] transition-colors min-h-[52px]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{pl.name}</p>
                    <p className="text-xs text-slate-400 tabular-nums">
                      {pl.trackIds.length} {pl.trackIds.length === 1 ? 'track' : 'tracks'}
                    </p>
                  </div>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      included
                        ? 'border-transparent text-on-accent'
                        : 'border-white/25 text-transparent'
                    }`}
                    style={included ? { backgroundColor: accentHex } : undefined}
                  >
                    <Check className="h-4 w-4" />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative z-10 space-y-3.5">
          <div>
            <label htmlFor="playlist-name-input" className="block text-xs font-medium text-slate-300 mb-1.5">
              {mode === 'assign' ? 'Or start a new playlist' : 'Playlist name'}
            </label>
            <input
              id="playlist-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Late Night Drive"
              className="w-full rounded-2xl border border-white/15 bg-black/35 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-white/40 focus:outline-none"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs text-rose-400">
                {error}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="playlist-desc-input" className="block text-xs font-medium text-slate-300 mb-1.5">
              Description (optional)
            </label>
            <input
              id="playlist-desc-input"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mood, tempo, or moment"
              className="w-full rounded-2xl border border-white/15 bg-black/35 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-white/40 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="glass-button rounded-full px-5 py-2.5 text-sm font-medium text-slate-200 min-h-[44px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full px-6 py-2.5 text-sm font-semibold text-on-accent transition-transform active:scale-95 min-h-[44px]"
              style={{
                backgroundColor: accentHex,
                boxShadow: `0 8px 24px -6px ${accentHex}aa`,
              }}
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
