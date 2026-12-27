import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-lg border border-[#39FF14] bg-[#050806] px-3.5 py-2 text-xs font-semibold text-white shadow-lg md:bottom-5"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#39FF14]" aria-hidden="true" />
      <span>Offline Mode — Browsing cached Shop Laptops Online catalog.</span>
    </div>
  );
}
