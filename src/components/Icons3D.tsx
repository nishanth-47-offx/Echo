import { useId } from 'react';

interface Icon3DProps {
  className?: string;
  active?: boolean;
  accent?: string;
  size?: number;
}

/**
 * Echo Liquid-Glass 3D icon family:
 * Smooth sculptural silhouettes, glossy curved specular highlights,
 * frosted translucent bodies, and glowing neon inner cores when active.
 */

export function EchoLogoMark({ size = 34, accent = '#c92a52', active = false }: Icon3DProps) {
  const id = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="shrink-0 transition-all duration-300"
      style={{
        filter: active
          ? `drop-shadow(0 0 14px ${accent}cc)`
          : 'drop-shadow(0 4px 14px rgba(0,0,0,0.6))',
      }}
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={accent} stopOpacity="0.98" />
          <stop offset="62%" stopColor="#160910" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#070508" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="20" y1="3" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="3"
        width="34"
        height="34"
        rx="12"
        fill={`url(#${id}-bg)`}
        stroke="rgba(255,255,255,0.42)"
        strokeWidth="1.2"
      />
      <rect x="4.5" y="4.5" width="31" height="14" rx="10" fill={`url(#${id}-sheen)`} />
      {/* Sculptural 3-bar liquid Echo waveform */}
      <rect x="11.5" y="16" width="3.8" height="8" rx="1.9" fill="#ffffff" fillOpacity="0.88" />
      <rect x="18.1" y="11" width="3.8" height="18" rx="1.9" fill="#ffffff" />
      <rect x="24.7" y="14.5" width="3.8" height="11" rx="1.9" fill={active ? accent : '#f8fafc'} />
    </svg>
  );
}

export function Icon3DHome({ className = '', active = false, accent = '#c92a52', size = 26 }: Icon3DProps) {
  const fill = active ? accent : '#b4bec9';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ filter: active ? `drop-shadow(0 0 8px ${accent}88)` : undefined }}
    >
      {/* Solid filled house with true arch doorway cutout */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.75 4.2C13.48 3.6 14.52 3.6 15.25 4.2L22.9 10.5C23.6 11.08 24 11.94 24 12.85V21.5C24 22.88 22.88 24 21.5 24H6.5C5.12 24 4 22.88 4 21.5V12.85C4 11.94 4.4 11.08 5.1 10.5L12.75 4.2ZM11 24V18.2C11 16.54 12.34 15.2 14 15.2C15.66 15.2 17 16.54 17 18.2V24H11Z"
        fill={fill}
      />
    </svg>
  );
}

export function Icon3DExplore({ className = '', active = false, accent = '#c92a52', size = 26 }: Icon3DProps) {
  const fill = active ? accent : '#b4bec9';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ filter: active ? `drop-shadow(0 0 8px ${accent}88)` : undefined }}
    >
      {/* Solid filled compass circle with diagonal diamond needle cutout */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14 3.5C8.2 3.5 3.5 8.2 3.5 14C3.5 19.8 8.2 24.5 14 24.5C19.8 24.5 24.5 19.8 24.5 14C24.5 8.2 19.8 3.5 14 3.5ZM18.9 9.1L16.2 16.2L9.1 18.9L11.8 11.8L18.9 9.1Z"
        fill={fill}
      />
    </svg>
  );
}

export function Icon3DRadio({ className = '', active = false, accent = '#c92a52', size = 26 }: Icon3DProps) {
  const fill = active ? accent : '#b4bec9';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ filter: active ? `drop-shadow(0 0 8px ${accent}88)` : undefined }}
    >
      {/* Bold solid broadcast dot and symmetrical rounded wave arcs */}
      <circle cx="14" cy="14" r="2.75" fill={fill} />
      <path
        d="M9.6 9.6C7.17 12.03 7.17 15.97 9.6 18.4"
        stroke={fill}
        strokeWidth="2.55"
        strokeLinecap="round"
      />
      <path
        d="M18.4 9.6C20.83 12.03 20.83 15.97 18.4 18.4"
        stroke={fill}
        strokeWidth="2.55"
        strokeLinecap="round"
      />
      <path
        d="M6.1 6.2C1.83 10.5 1.83 17.5 6.1 21.8"
        stroke={fill}
        strokeWidth="2.55"
        strokeLinecap="round"
      />
      <path
        d="M21.9 6.2C26.17 10.5 26.17 17.5 21.9 21.8"
        stroke={fill}
        strokeWidth="2.55"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Icon3DLibrary({ className = '', active = false, accent = '#c92a52', size = 26 }: Icon3DProps) {
  const fill = active ? accent : '#b4bec9';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ filter: active ? `drop-shadow(0 0 8px ${accent}88)` : undefined }}
    >
      {/* Two solid stacked deck bars + solid card with musical note cutout */}
      <rect x="8.8" y="3.5" width="10.4" height="2.4" rx="1.2" fill={fill} />
      <rect x="6.5" y="7.1" width="15" height="2.4" rx="1.2" fill={fill} />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.5 14C4.5 12.07 6.07 10.5 8 10.5H20C21.93 10.5 23.5 12.07 23.5 14V21C23.5 22.93 21.93 24.5 20 24.5H8C6.07 24.5 4.5 22.93 4.5 21V14ZM14.6 13.4C14.1 13.4 13.7 13.8 13.7 14.3V18.35C13.3 18.13 12.82 18 12.3 18C10.92 18 9.8 18.96 9.8 20.15C9.8 21.34 10.92 22.3 12.3 22.3C13.68 22.3 14.8 21.34 14.8 20.15V15.7L17.4 16.45C17.88 16.59 18.38 16.31 18.52 15.83C18.66 15.35 18.38 14.85 17.9 14.71L14.85 13.82C14.77 13.57 14.69 13.4 14.6 13.4Z"
        fill={fill}
      />
    </svg>
  );
}

export function Icon3DSearch({ className = '', active = false, accent = '#c92a52', size = 26 }: Icon3DProps) {
  const fill = active ? accent : '#b4bec9';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ filter: active ? `drop-shadow(0 0 8px ${accent}88)` : undefined }}
    >
      {/* Solid filled circular lens with glint cutout + bold rounded diagonal handle */}
      <path
        d="M17.2 17.2L23.2 23.2"
        stroke={fill}
        strokeWidth="3.3"
        strokeLinecap="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.3 4C7.72 4 4 7.72 4 12.3C4 16.88 7.72 20.6 12.3 20.6C16.88 20.6 20.6 16.88 20.6 12.3C20.6 7.72 16.88 4 12.3 4ZM12.3 8.1C12.85 8.1 13.3 8.55 13.3 9.1C13.3 9.65 12.85 10.1 12.3 10.1C10.97 10.1 9.9 11.17 9.9 12.5C9.9 13.05 9.45 13.5 8.9 13.5C8.35 13.5 7.9 13.05 7.9 12.5C7.9 10.07 9.87 8.1 12.3 8.1Z"
        fill={fill}
      />
    </svg>
  );
}

export function Icon3DDisc({ className = '', active = false, accent = '#c92a52', size = 24 }: Icon3DProps) {
  const id = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ filter: active ? `drop-shadow(0 0 10px ${accent}cc)` : undefined }}
    >
      <defs>
        <linearGradient id={`${id}-disc`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="48%" stopColor={active ? accent : '#64748b'} />
          <stop offset="100%" stopColor="#08060a" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="14" r="10" fill={`url(#${id}-disc)`} stroke="rgba(255,255,255,0.52)" strokeWidth="1.2" />
      <circle cx="14" cy="14" r="6.8" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
      <circle cx="14" cy="14" r="3.6" fill="#09060b" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
      <circle cx="14" cy="14" r="1.2" fill={active ? accent : '#ffffff'} />
    </svg>
  );
}

export function Icon3DPlay({ size = 24, className = '' }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-play`} x1="9" y1="6" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f1f5f9" />
        </linearGradient>
      </defs>
      {/* Plush smooth rounded play triangle */}
      <path
        d="M9.6 8.3C9.6 6.7 11.4 5.7 12.8 6.5L22.2 12.2C23.5 13 23.5 15 22.2 15.8L12.8 21.5C11.4 22.3 9.6 21.3 9.6 19.7V8.3Z"
        fill={`url(#${id}-play)`}
        style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.35))' }}
      />
    </svg>
  );
}

export function Icon3DPause({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect x="7.5" y="6" width="5" height="16" rx="2.5" fill="#ffffff" />
      <rect x="15.5" y="6" width="5" height="16" rx="2.5" fill="#ffffff" />
    </svg>
  );
}

export function Icon3DPrev({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5.5" width="2.6" height="13" rx="1.3" fill="#ffffff" />
      <path
        d="M18.2 7.2C18.2 6 16.9 5.3 15.9 5.9L9.6 10.6C8.8 11.2 8.8 12.8 9.6 13.4L15.9 18.1C16.9 18.7 18.2 18 18.2 16.8V7.2Z"
        fill="#e2e8f0"
      />
    </svg>
  );
}

export function Icon3DNext({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="16.4" y="5.5" width="2.6" height="13" rx="1.3" fill="#ffffff" />
      <path
        d="M5.8 7.2C5.8 6 7.1 5.3 8.1 5.9L14.4 10.6C15.2 11.2 15.2 12.8 14.4 13.4L8.1 18.1C7.1 18.7 5.8 18 5.8 16.8V7.2Z"
        fill="#e2e8f0"
      />
    </svg>
  );
}

export function Icon3DHeart({ active = false, size = 22, className = '' }: { active?: boolean; size?: number; className?: string }) {
  const id = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ filter: active ? 'drop-shadow(0 0 12px rgba(255, 68, 108, 0.85))' : undefined }}
    >
      <defs>
        <radialGradient id={`${id}-h`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={active ? '#ffd6df' : '#ffffff'} stopOpacity={active ? '1' : '0.45'} />
          <stop offset="48%" stopColor={active ? '#ff3a6e' : '#94a3b8'} stopOpacity={active ? '1' : '0.32'} />
          <stop offset="100%" stopColor={active ? '#8a0f32' : '#1e293b'} stopOpacity={active ? '0.96' : '0.28'} />
        </radialGradient>
      </defs>
      {/* Smooth plump glossy 3D bubble heart */}
      <path
        d="M14 23.4C14 23.4 4.8 17.5 4.8 10.9C4.8 7.7 7.3 5.2 10.3 5.2C12 5.2 13.4 6.1 14 7.3C14.6 6.1 16 5.2 17.7 5.2C20.7 5.2 23.2 7.7 23.2 10.9C23.2 17.5 14 23.4 14 23.4Z"
        fill={`url(#${id}-h)`}
        stroke={active ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.52)'}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 10C8.8 8.8 9.8 8 10.9 8"
        stroke="#ffffff"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

export function Icon3DWave({ active = false, accent = '#c92a52', size = 22 }: Icon3DProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ filter: active ? `drop-shadow(0 0 8px ${accent}cc)` : undefined }}
    >
      <rect x="3" y="10" width="2.6" height="4" rx="1.3" fill={active ? accent : '#94a3b8'} />
      <rect x="7.5" y="6" width="2.6" height="12" rx="1.3" fill={active ? '#ffffff' : '#cbd5e1'} />
      <rect x="12" y="3.5" width="2.6" height="17" rx="1.3" fill={active ? accent : '#e2e8f0'} />
      <rect x="16.5" y="7.5" width="2.6" height="9" rx="1.3" fill={active ? '#ffffff' : '#94a3b8'} />
    </svg>
  );
}

export function Icon3DDownload({ active = false, accent = '#c92a52', size = 22 }: Icon3DProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ filter: active ? `drop-shadow(0 0 8px ${accent}bb)` : undefined }}
    >
      <path
        d="M12 4V13.8M12 13.8L8.2 10M12 13.8L15.8 10"
        stroke={active ? accent : '#f1f5f9'}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="5" y="17.2" width="14" height="3" rx="1.5" fill={active ? '#ffffff' : 'rgba(226,232,240,0.68)'} />
    </svg>
  );
}

export function Icon3DFolder({ accent = '#c92a52', size = 22 }: Icon3DProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.5C3.5 6.8 4.8 5.5 6.5 5.5H9.4C10.1 5.5 10.8 5.8 11.3 6.3L12.5 7.5H17.5C19.2 7.5 20.5 8.8 20.5 10.5V16.5C20.5 18.2 19.2 19.5 17.5 19.5H6.5C4.8 19.5 3.5 18.2 3.5 16.5V8.5Z"
        fill={`${accent}30`}
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="1.4"
      />
      <rect x="8.5" y="12.5" width="7" height="2" rx="1" fill={accent} />
    </svg>
  );
}

export function Icon3DHistory({ accent = '#c92a52', size = 22 }: Icon3DProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.8 12C4.8 8 8 4.8 12 4.8C16 4.8 19.2 8 19.2 12C19.2 16 16 19.2 12 19.2C9.6 19.2 7.4 18 6.1 16.1"
        stroke="rgba(255,255,255,0.86)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M4.8 7.6V12H9.2" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 8.4V12.2L14.8 13.8" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Icon3DGenreGlyph({ genre, accent, size = 28 }: { genre: string; accent: string; size?: number }) {
  const id = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={{ filter: `drop-shadow(0 4px 12px ${accent}66)` }}
    >
      <defs>
        <linearGradient id={`${id}-g`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="48%" stopColor={accent} stopOpacity="0.98" />
          <stop offset="100%" stopColor="#0b070e" stopOpacity="0.72" />
        </linearGradient>
      </defs>
      {/* Rounded frosted glass badge */}
      <rect x="3.5" y="3.5" width="25" height="25" rx="9" fill={`${accent}28`} stroke={accent} strokeOpacity="0.65" strokeWidth="1.3" />
      {genre === 'Chill' || genre === 'Ambient' || genre === 'Relax' || genre === 'Sleep' ? (
        <path d="M9.5 19.5C11 13.5 13.2 11.5 16 11.5C18.8 11.5 21 13.5 22.5 19.5" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
      ) : genre === 'Gaming' || genre === 'Electronic' || genre === 'Energize' ? (
        <path d="M17.5 8.5L11.5 17H16L14.5 23.5L20.5 15H16L17.5 8.5Z" fill={`url(#${id}-g)`} stroke="#ffffff" strokeWidth="0.9" strokeLinejoin="round" />
      ) : genre === 'Romance' || genre === 'Feel good' ? (
        <path
          d="M16 22.5C16 22.5 9.5 18 9.5 13.4C9.5 11.2 11.2 9.6 13.2 9.6C14.5 9.6 15.5 10.3 16 11.3C16.5 10.3 17.5 9.6 18.8 9.6C20.8 9.6 22.5 11.2 22.5 13.4C22.5 18 16 22.5 16 22.5Z"
          fill={`url(#${id}-g)`}
          stroke="#ffffff"
          strokeWidth="0.9"
        />
      ) : genre === 'Party' || genre === 'Workout' ? (
        <>
          <rect x="9.8" y="13" width="3" height="10" rx="1.5" fill={`url(#${id}-g)`} />
          <rect x="14.5" y="9" width="3" height="14" rx="1.5" fill="#ffffff" />
          <rect x="19.2" y="12" width="3" height="11" rx="1.5" fill={`url(#${id}-g)`} />
        </>
      ) : (
        <circle cx="16" cy="16" r="5.5" fill={`url(#${id}-g)`} stroke="#ffffff" strokeWidth="1.2" />
      )}
    </svg>
  );
}
