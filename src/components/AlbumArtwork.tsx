import { useState } from 'react';
import { Icon3DDisc } from './Icons3D';

interface AlbumArtworkProps {
  src: string;
  alt: string;
  accentHex: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Resilient album art surface following the Zero-Broken-Image Policy:
 * falls back gracefully to a glowing obsidian mesh and 3D disc icon if an image fails to load.
 */
export function AlbumArtwork({ src, alt, accentHex, className = '', imgClassName = '' }: AlbumArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-[#0c101b] ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 30% 25%, ${accentHex}55, transparent 62%), radial-gradient(circle at 75% 80%, rgba(255,255,255,0.08), transparent 55%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <Icon3DDisc active accent={accentHex} size={36} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0a0c14] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(155deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.02) 28%, transparent 56%)',
        }}
      />
    </div>
  );
}
