import { useEffect, useRef } from 'react';
import { audioEngine } from '../utils/audioEngine';

interface NeonVisualizerProps {
  isPlaying: boolean;
  accentHex: string;
  accentSecondary: string;
  barsCount?: number;
  height?: number;
  className?: string;
}

/**
 * Smooth 60fps canvas waveform visualizer driven by Web Audio API FFT spectrum data.
 * Reacts with crisp curved glossy bars and subtle neon radiance when audio plays.
 */
export function NeonVisualizer({
  isPlaying,
  accentHex,
  accentSecondary,
  barsCount = 30,
  height = 52,
  className = '',
}: NeonVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smoothedRef = useRef<number[]>(new Array(barsCount).fill(0.12));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTime = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(120, Math.floor(rect.width));
      const h = Math.max(24, Math.floor(height));

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, h);

      const targetLevels = audioEngine.getSpectrum(barsCount, elapsed);
      const gap = width / barsCount;
      const barWidth = Math.max(2.5, gap * 0.56);

      const grad = ctx.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0, accentSecondary);
      grad.addColorStop(0.55, accentHex);
      grad.addColorStop(1, '#ffffff');

      ctx.shadowBlur = isPlaying ? 12 : 0;
      ctx.shadowColor = accentHex;

      for (let i = 0; i < barsCount; i += 1) {
        const current = smoothedRef.current[i] ?? 0.12;
        const next = current + (targetLevels[i] - current) * (isPlaying ? 0.24 : 0.12);
        smoothedRef.current[i] = next;

        const barH = Math.max(5, next * (h - 6));
        const x = i * gap + (gap - barWidth) / 2;
        const y = (h - barH) / 2;
        const r = Math.min(barWidth / 2, barH / 2);

        ctx.fillStyle = isPlaying ? grad : 'rgba(203, 213, 225, 0.26)';
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + barWidth - r, y);
        ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r);
        ctx.lineTo(x + barWidth, y + barH - r);
        ctx.quadraticCurveTo(x + barWidth, y + barH, x + barWidth - r, y + barH);
        ctx.lineTo(x + r, y + barH);
        ctx.quadraticCurveTo(x, y + barH, x, y + barH - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, accentHex, accentSecondary, barsCount, height]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="neon-visualizer"
      className={`w-full block ${className}`}
      style={{ height: `${height}px` }}
      aria-label={isPlaying ? 'Active audio waveform visualizer' : 'Idle audio waveform'}
    />
  );
}
