import {CheckCircle2, Download, Share, Smartphone, X} from 'lucide-react';
import {useState} from 'react';
import {usePWAInstall} from '@/src/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'settings';
}

export function PWAInstallButton({variant = 'header'}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'settings') {
      return (
        <div className="flex items-center gap-2 rounded-xl border border-[#b7dcc9] bg-[#eaf7ef] px-3 py-2.5 text-xs font-semibold text-[#176b40]">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Aplikasi sudah terpasang di layar utama (Mode Standalone).</span>
        </div>
      );
    }
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'header'
            ? 'min-h-[36px] px-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white'
            : 'w-full min-h-[44px] px-4 rounded-xl bg-[#7c1230] hover:bg-[#5f0d24] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#6da5ff]'
        }
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Install Aplikasi</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'header'
              ? 'min-h-[36px] px-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white'
              : 'w-full min-h-[44px] px-4 rounded-xl border border-[#f2ccd5] bg-[#fff8fa] hover:bg-[#ffecef] text-[#7c1230] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#b90b3b]'
          }
        >
          <Share className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Pasang di iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2a0710]/55 backdrop-blur-[2px] p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-[#f1dbe2] bg-white p-5 shadow-xl text-[#3b101b]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3
                  id="ios-install-title"
                  className="text-base font-extrabold text-[#7c1230] m-0"
                >
                  Pasang di iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Tutup panduan pasang"
                  className="min-w-[36px] min-h-[36px] rounded-lg border border-[#eadce0] bg-[#fff8fa] flex items-center justify-center text-[#3b101b] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="text-sm text-[#5e2a37] space-y-1.5 pl-4 m-0 mb-4">
                <li>
                  Ketuk ikon <strong>Bagikan (Share)</strong> di bilah Safari.
                </li>
                <li>
                  Gulir ke bawah lalu pilih{' '}
                  <strong>Tambahkan ke Layar Utama</strong> (Add to Home
                  Screen).
                </li>
                <li>
                  Ketuk <strong>Tambah</strong> agar aplikasi bisa dibuka tanpa
                  internet.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-[#7c1230] hover:bg-[#5f0d24] text-white text-sm font-bold cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (variant === 'settings') {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-[#f2ccd5] bg-[#fff8fa] px-3 py-2.5 text-xs text-[#5e2a37]">
        <Smartphone className="w-4 h-4 text-[#7c1230] shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          Buka di Chrome HP lalu pilih menu <strong>⋮ &rarr; Tambahkan ke layar utama</strong> untuk memasang aplikasi agar siap dipakai tanpa internet.
        </span>
      </div>
    );
  }

  return null;
}
