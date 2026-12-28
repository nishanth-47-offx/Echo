import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWA';

export function PWAStatusBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-14 lg:top-4 right-4 z-[65] flex items-center gap-2 rounded-full bg-amber-500/95 px-3.5 py-1.5 text-xs font-semibold text-black shadow-xl"
    >
      <WifiOff className="h-3.5 w-3.5" />
      <span>Offline Mode — Playing cached library</span>
    </div>
  );
}
