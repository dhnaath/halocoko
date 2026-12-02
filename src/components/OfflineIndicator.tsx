import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '@/src/hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="mb-3 rounded-xl border border-[#f5d08a] bg-[#fff6e5] px-3.5 py-2.5 text-xs font-semibold text-[#7a4b00] flex items-center gap-2"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Mode Offline — Data toko, katalog, dan foto tetap bisa digunakan.</span>
    </div>
  );
}
