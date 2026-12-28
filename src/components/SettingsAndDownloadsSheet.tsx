import { useRef, useState } from 'react';
import {
  Check,
  Download,
  FileJson,
  HardDrive,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import type { Track } from '../data/tracks';
import { usePWAInstall } from '../hooks/usePWA';
import { parseSpotifyPlaylistJson, type ImportedSpotifyPlaylist } from '../utils/playerFeatures';
import { UI_THEMES, type UiThemeOption } from './Views';

export interface IntegrationFlags {
  lastFm: boolean;
  listenBrainz: boolean;
  discordPresence: boolean;
  androidAuto: boolean;
  wearOs: boolean;
  listenTogether: boolean;
}

interface SettingsSheetProps {
  activeThemeId: UiThemeOption['id'];
  accentHex: string;
  reducedMotion: boolean;
  wifiOnlyDownloads: boolean;
  integrations: IntegrationFlags;
  downloadsCount: number;
  historyCount: number;
  onSelectTheme: (id: UiThemeOption['id']) => void;
  onToggleReducedMotion: () => void;
  onToggleWifiOnly: () => void;
  onToggleIntegration: (key: keyof IntegrationFlags) => void;
  onImportSpotifyPlaylist: (data: ImportedSpotifyPlaylist) => void;
  onClearHistory: () => void;
  onClearAllDownloads: () => void;
  onOpenYouTube: () => void;
  onClose: () => void;
}

export function SettingsAndIntegrationsSheet({
  activeThemeId,
  accentHex,
  reducedMotion,
  wifiOnlyDownloads,
  integrations,
  downloadsCount,
  historyCount,
  onSelectTheme,
  onToggleReducedMotion,
  onToggleWifiOnly,
  onToggleIntegration,
  onImportSpotifyPlaylist,
  onClearHistory,
  onClearAllDownloads,
  onOpenYouTube,
  onClose,
}: SettingsSheetProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'history' | 'downloads' | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const handleSpotifyFile = async (file: File) => {
    setImportError(null);
    try {
      const text = await file.text();
      const parsed = parseSpotifyPlaylistJson(text);
      onImportSpotifyPlaylist(parsed);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to parse JSON file.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[56] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Echo settings and integrations"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full sm:max-w-md max-h-[88vh] flex flex-col rounded-t-[32px] sm:rounded-[30px] p-5 pb-7 sm:pb-5 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gloss-sheen" aria-hidden="true" />
        <div className="relative z-10 flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-white">Settings & Integrations</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar space-y-4 pr-0.5">
          {/* PWA Install Button */}
          {!isInstalled && (isInstallable || isIOS) && (
            <div className="rounded-2xl bg-black/35 border border-white/15 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">Install Echo App</p>
                <p className="text-[11px] text-slate-400">Add to home screen for offline use</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (isInstallable) void install();
                  else setShowIOSGuide(true);
                }}
                className="flex items-center gap-1.5 rounded-full px-4 min-h-[38px] text-xs font-semibold text-on-accent shrink-0"
                style={{ backgroundColor: accentHex }}
              >
                <Download className="h-3.5 w-3.5" />
                Install
              </button>
            </div>
          )}

          {showIOSGuide && (
            <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-3.5 text-xs text-slate-200 space-y-1.5">
              <p className="font-semibold text-white">Install on iPhone / iPad</p>
              <p>1. Tap the <strong>Share</strong> icon in Safari.</p>
              <p>2. Select <strong>Add to Home Screen</strong>.</p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-1 rounded-full bg-white/12 px-3 py-1 text-[11px] text-white"
              >
                Got it
              </button>
            </div>
          )}

          {/* Official Android APK from GitHub Releases */}
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-1">
            <p className="text-xs font-semibold text-white">Android APK on GitHub</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Push a <code className="text-slate-200">v*</code> tag on GitHub to publish a downloadable <code className="text-slate-200">Echo.apk</code> in your repository&apos;s <strong>Releases</strong> tab.
            </p>
          </div>

          {/* Theme */}
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Theme</p>
            <div className="space-y-1.5">
              {UI_THEMES.map((t) => {
                const active = t.id === activeThemeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTheme(t.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium border transition-colors ${
                      active ? 'bg-white/12 border-white/25 text-white' : 'bg-white/[0.03] border-white/8 text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-4 w-4 rounded-full border border-white/30"
                        style={{ background: `linear-gradient(135deg, ${t.accentHex}, ${t.accentSecondary})` }}
                      />
                      {t.label}
                    </span>
                    {active && <Check className="h-4 w-4" style={{ color: t.accentHex }} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Playback & Accessibility Preferences */}
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Preferences</p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white font-medium">Reduced motion</p>
                <p className="text-[11px] text-slate-400">Pause disc spin and ambient glow</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                onClick={onToggleReducedMotion}
                className="h-7 w-12 rounded-full p-0.5 transition-colors border border-white/15"
                style={{ backgroundColor: reducedMotion ? accentHex : 'rgba(255,255,255,0.1)' }}
              >
                <span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${reducedMotion ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-sm text-white font-medium">Wi-Fi only downloads</p>
                  <p className="text-[11px] text-slate-400">Avoid mobile data usage</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={wifiOnlyDownloads}
                onClick={onToggleWifiOnly}
                className="h-7 w-12 rounded-full p-0.5 transition-colors border border-white/15"
                style={{ backgroundColor: wifiOnlyDownloads ? accentHex : 'rgba(255,255,255,0.1)' }}
              >
                <span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${wifiOnlyDownloads ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

          {/* Connected Accounts & Imports */}
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Accounts & Imports
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenYouTube();
              }}
              className="glass-button w-full rounded-xl px-3.5 min-h-[44px] flex items-center justify-between text-xs font-medium text-white"
            >
              <span>YouTube Music (Google Sign-In)</span>
              <span style={{ color: accentHex }}>Connect →</span>
            </button>

            <input
              ref={jsonInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleSpotifyFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="glass-button w-full rounded-xl px-3.5 min-h-[44px] flex items-center justify-between text-xs font-medium text-white"
            >
              <span className="flex items-center gap-2">
                <FileJson className="h-4 w-4 text-slate-300" />
                Import Spotify playlist JSON
              </span>
              <span className="text-slate-400">Upload</span>
            </button>
            {importError && (
              <p className="text-[11px] text-rose-300 px-1">{importError}</p>
            )}
          </div>

          {/* Optional Integration Adapters (No hardcoded keys) */}
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Optional Adapters
            </p>
            {(
              [
                { key: 'lastFm', label: 'Last.fm scrobbling', hint: 'Requires API key in Android build' },
                { key: 'listenBrainz', label: 'ListenBrainz scrobbling', hint: 'Token-based optional sync' },
                { key: 'discordPresence', label: 'Discord Rich Presence', hint: 'Desktop / companion relay' },
                { key: 'androidAuto', label: 'Android Auto media service', hint: 'Included in Kotlin export' },
                { key: 'wearOs', label: 'Wear OS companion control', hint: 'Included in Kotlin export' },
                { key: 'listenTogether', label: 'Listen Together rooms', hint: 'Disables AutoMix when active' },
              ] as const
            ).map(({ key, label, hint }) => (
              <div key={key} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate">{label}</p>
                  <p className="text-[10px] text-slate-500 truncate">{hint}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={integrations[key]}
                  onClick={() => onToggleIntegration(key)}
                  className="h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors border border-white/15"
                  style={{ backgroundColor: integrations[key] ? accentHex : 'rgba(255,255,255,0.1)' }}
                >
                  <span className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${integrations[key] ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            ))}
          </div>

          {/* Privacy & Clear Data (with explicit confirmation) */}
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Privacy & Storage
            </p>
            {confirmAction ? (
              <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 p-3 space-y-2">
                <p className="text-xs text-rose-100">
                  {confirmAction === 'history'
                    ? `Clear ${historyCount} listening history entries?`
                    : `Delete all ${downloadsCount} offline downloads?`}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmAction === 'history') onClearHistory();
                      else onClearAllDownloads();
                      setConfirmAction(null);
                    }}
                    className="rounded-full bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Confirm delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="rounded-full bg-white/12 px-3.5 py-1.5 text-xs text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={historyCount === 0}
                  onClick={() => setConfirmAction('history')}
                  className="glass-button rounded-xl px-3 min-h-[40px] text-xs text-slate-200 disabled:opacity-40"
                >
                  Clear history
                </button>
                <button
                  type="button"
                  disabled={downloadsCount === 0}
                  onClick={() => setConfirmAction('downloads')}
                  className="glass-button rounded-xl px-3 min-h-[40px] text-xs text-rose-300 disabled:opacity-40"
                >
                  Clear downloads
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface DownloadJob {
  trackId: string;
  progress: number; // 0..100
  status: 'downloading' | 'paused' | 'failed' | 'done';
}

interface DownloadsManagerSheetProps {
  tracks: Track[];
  downloadedIds: string[];
  downloadJobs: DownloadJob[];
  wifiOnly: boolean;
  accentHex: string;
  onPauseResume: (trackId: string) => void;
  onRetry: (trackId: string) => void;
  onCancelOrDelete: (trackId: string) => void;
  onDownloadAll: () => void;
  onClose: () => void;
}

export function DownloadsManagerSheet({
  tracks,
  downloadedIds,
  downloadJobs,
  wifiOnly,
  accentHex,
  onPauseResume,
  onRetry,
  onCancelOrDelete,
  onDownloadAll,
  onClose,
}: DownloadsManagerSheetProps) {
  const estMb = (downloadedIds.length * 4.8).toFixed(1);
  return (
    <div
      className="fixed inset-0 z-[56] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Offline downloads manager"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full sm:max-w-md max-h-[85vh] flex flex-col rounded-t-[32px] sm:rounded-[30px] p-5 pb-7 sm:pb-5 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gloss-sheen" aria-hidden="true" />
        <div className="relative z-10 flex items-center justify-between mb-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Downloads Manager</h2>
            <p className="text-xs text-slate-400">
              {wifiOnly ? 'Wi-Fi only enabled' : 'All networks'} · Lyrics cached offline
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close downloads manager"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative z-10 rounded-2xl bg-black/35 border border-white/10 p-3.5 mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <HardDrive className="h-5 w-5" style={{ color: accentHex }} />
            <div>
              <p className="text-sm font-semibold text-white tabular-nums">{estMb} MB cached</p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                {downloadedIds.length} of {tracks.length} tracks offline
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDownloadAll}
            className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-on-accent"
            style={{ backgroundColor: accentHex }}
          >
            Download all
          </button>
        </div>

        <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar space-y-2">
          {downloadJobs.map((job) => {
            const tr = tracks.find((t) => t.id === job.trackId);
            if (!tr) return null;
            return (
              <div
                key={job.trackId}
                className="rounded-2xl bg-white/[0.04] border border-white/10 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{tr.title}</p>
                    <p className="text-[11px] text-slate-400">
                      {job.status === 'done'
                        ? 'Offline · Lyrics saved'
                        : job.status === 'paused'
                          ? `Paused · ${job.progress}%`
                          : job.status === 'failed'
                            ? 'Download failed'
                            : `Downloading · ${job.progress}%`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {job.status === 'failed' ? (
                      <button
                        type="button"
                        onClick={() => onRetry(job.trackId)}
                        aria-label={`Retry ${tr.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    ) : job.status !== 'done' ? (
                      <button
                        type="button"
                        onClick={() => onPauseResume(job.trackId)}
                        aria-label={job.status === 'paused' ? 'Resume download' : 'Pause download'}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white"
                      >
                        {job.status === 'paused' ? (
                          <Play className="h-3.5 w-3.5" />
                        ) : (
                          <Pause className="h-3.5 w-3.5" />
                        )}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onCancelOrDelete(job.trackId)}
                      aria-label={`Delete ${tr.title} download`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {job.status !== 'done' && (
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${job.progress}%`,
                        backgroundColor: job.status === 'failed' ? '#f43f5e' : accentHex,
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {downloadJobs.length === 0 &&
            downloadedIds.map((id) => {
              const tr = tracks.find((t) => t.id === id);
              if (!tr) return null;
              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.04] border border-white/10 p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{tr.title}</p>
                    <p className="text-[11px] text-emerald-400">Saved offline · Lyrics included</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCancelOrDelete(id)}
                    aria-label={`Remove ${tr.title} offline`}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}

          {downloadJobs.length === 0 && downloadedIds.length === 0 && (
            <p className="py-6 text-center text-xs text-slate-400">
              No offline tracks saved yet. Tap &ldquo;Download all&rdquo; above or use the ⋮ menu on any track.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
