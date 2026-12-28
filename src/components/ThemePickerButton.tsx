import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import type { UiThemeOption } from './Views';

interface ThemePickerButtonProps {
  themes: UiThemeOption[];
  activeTheme: UiThemeOption;
  onSelectTheme: (id: UiThemeOption['id']) => void;
  size?: 'sm' | 'md';
}

/**
 * Single circular glossy theme button that opens a dropdown popover
 * displaying all 3 color theme combinations.
 */
export function ThemePickerButton({
  themes,
  activeTheme,
  onSelectTheme,
  size = 'md',
}: ThemePickerButtonProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const btnDim = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const iconDim = size === 'sm' ? 'h-[17px] w-[17px]' : 'h-[18px] w-[18px]';

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Customize UI color theme"
        aria-haspopup="menu"
        aria-expanded={open}
        title={`Theme: ${activeTheme.label}`}
        className={`${btnDim} flex items-center justify-center rounded-full border transition-all hover:scale-105 active:scale-95`}
        style={{
          background: `linear-gradient(145deg, ${activeTheme.accentHex}38 0%, ${activeTheme.accentSecondary}aa 100%)`,
          borderColor: open ? activeTheme.accentHex : 'rgba(255,255,255,0.24)',
          boxShadow: open
            ? `0 0 18px -2px ${activeTheme.accentHex}`
            : `inset 0 1px 0 rgba(255,255,255,0.32), 0 6px 16px -6px rgba(0,0,0,0.65)`,
        }}
      >
        <Palette className={iconDim} style={{ color: '#ffffff' }} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Select UI color theme"
          className="absolute right-0 mt-2.5 w-60 rounded-2xl p-2 z-50 backdrop-blur-2xl border border-white/15 shadow-2xl"
          style={{
            background: 'rgba(10, 8, 13, 0.94)',
            boxShadow: `0 18px 42px rgba(0,0,0,0.82), 0 0 24px -10px ${activeTheme.accentHex}88`,
          }}
        >
          <p className="px-2.5 pt-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Color Theme
          </p>
          <div className="space-y-1">
            {themes.map((theme) => {
              const selected = theme.id === activeTheme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onSelectTheme(theme.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-sm transition-colors ${
                    selected
                      ? 'bg-white/[0.11] text-white font-semibold'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 rounded-full shrink-0 border border-white/35"
                    style={{
                      background: `linear-gradient(135deg, ${theme.accentHex} 0%, ${theme.accentSecondary} 100%)`,
                      boxShadow: selected ? `0 0 10px ${theme.accentHex}` : undefined,
                    }}
                  />
                  <span className="flex-1 truncate">{theme.label}</span>
                  {selected && (
                    <Check
                      className="h-4 w-4 shrink-0"
                      style={{ color: theme.accentHex }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
