import { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { Track } from '../data/tracks';

interface LyricsShareModalProps {
  track: Track;
  activeLyricText: string;
  onClose: () => void;
}

export function LyricsShareModal({ track, activeLyricText, onClose }: LyricsShareModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `“${activeLyricText}”\n— ${track.title} · ${track.artist} (Echo)`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked silently
    }
  };

  const handleSaveCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, track.accentHex);
    grad.addColorStop(0.55, '#1c080f');
    grad.addColorStop(1, '#050203');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(68, 68, 944, 944);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 56px system-ui, sans-serif';
    const words = activeLyricText.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > 780 && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    let y = 420;
    for (const l of lines.slice(0, 4)) {
      ctx.fillText(l, 128, y);
      y += 78;
    }

    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '600 36px system-ui, sans-serif';
    ctx.fillText(track.title, 128, 860);
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.font = '400 28px system-ui, sans-serif';
    ctx.fillText(`${track.artist} · Echo`, 128, 908);

    const link = document.createElement('a');
    link.download = `echo-lyric-${track.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Share lyric card"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full max-w-sm rounded-[30px] p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Share lyric card</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share card"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="rounded-[24px] p-6 border border-white/20 shadow-2xl space-y-5"
          style={{
            background: `linear-gradient(145deg, ${track.accentHex}cc 0%, #1c080f 58%, #050203 100%)`,
          }}
        >
          <p className="font-display text-xl font-bold leading-snug text-white">
            &ldquo;{activeLyricText}&rdquo;
          </p>
          <div className="flex items-center justify-between text-xs text-white/80">
            <div>
              <p className="font-semibold text-white">{track.title}</p>
              <p>{track.artist}</p>
            </div>
            <span className="font-display font-bold tracking-tight text-white/90">Echo</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="glass-button flex items-center justify-center gap-2 rounded-full min-h-[44px] text-xs font-semibold text-white"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy text'}
          </button>
          <button
            type="button"
            onClick={handleSaveCard}
            className="flex items-center justify-center gap-2 rounded-full min-h-[44px] text-xs font-semibold text-on-accent"
            style={{ backgroundColor: track.accentHex }}
          >
            <Download className="h-4 w-4" />
            Save PNG
          </button>
        </div>
      </div>
    </div>
  );
}
