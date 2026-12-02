import {Layers, LayoutGrid, Pencil, RotateCcw, User} from 'lucide-react';
import {useState} from 'react';
import {PWAInstallButton} from '@/src/components/PWAInstallButton';
import {StoreManagerModal} from '@/src/components/StoreManagerModal';
import type {AppSettings, StoreEntry} from '@/src/types/halocoko';

interface SalesSettingsSectionProps {
  salesName: string;
  settings: AppSettings;
  stores: StoreEntry[];
  isCustomStores: boolean;
  productsCount: number;
  confirmResetOpen: boolean;
  onSalesChange: (value: string) => void;
  onSettingsChange: (patch: Partial<AppSettings>) => void;
  onSaveStores: (nextStores: StoreEntry[]) => void;
  onResetDefaultStores: () => void;
  onRequestReset: () => void;
  onConfirmReset: () => void;
  onCancelReset: () => void;
}

export function SalesSettingsSection({
  salesName,
  settings,
  stores,
  isCustomStores,
  productsCount,
  confirmResetOpen,
  onSalesChange,
  onSettingsChange,
  onSaveStores,
  onResetDefaultStores,
  onRequestReset,
  onConfirmReset,
  onCancelReset,
}: SalesSettingsSectionProps) {
  const [storeManagerOpen, setStoreManagerOpen] = useState(false);
  return (
    <div className="space-y-3.5 max-w-2xl mx-auto">
      <section className="rounded-2xl border border-[#f1dbe2] bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <User className="w-4 h-4 text-[#7c1230] shrink-0" aria-hidden="true" />
          <h2 className="text-[15px] sm:text-[17px] font-bold text-[#7c1230] m-0">
            Data Sales
          </h2>
        </div>

        <div>
          <label
            htmlFor="sales"
            className="block text-xs font-semibold text-[#5e2a37] mb-1.5"
          >
            Nama Sales
          </label>
          <input
            id="sales"
            type="text"
            value={salesName}
            onChange={(e) => onSalesChange(e.target.value)}
            placeholder="Masukkan nama sales..."
            className="w-full min-h-[44px] rounded-xl border border-[#e8d3dc] bg-white px-3 py-2 text-[14px] text-[#3b101b] placeholder:text-[#9c7b84] focus:outline-2 focus:outline-[#6da5ff] focus:outline-offset-1"
          />
          <p className="text-xs text-[#70515a] mt-1.5 mb-0">
            Nama ini tersimpan otomatis dan tidak terhapus saat memulai pesanan
            baru.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#f1dbe2] bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <h2 className="text-[15px] sm:text-[17px] font-bold text-[#7c1230] m-0">
          Pengaturan Aplikasi
        </h2>

        <label className="min-h-[48px] flex items-center justify-between gap-3 py-1 cursor-pointer select-none border-b border-[#f5e7eb] pb-3">
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-[#3b101b]">
              Tampilkan semua varian di teks WA
            </span>
            <span className="block text-xs text-[#70515a] mt-0.5">
              Sertakan varian yang jumlahnya 0 dus pada hasil teks pesanan
            </span>
          </span>
          <input
            type="checkbox"
            checked={settings.includeAllVariants}
            onChange={(e) =>
              onSettingsChange({includeAllVariants: e.target.checked})
            }
            className="w-[20px] h-[20px] shrink-0 accent-[#b90b3b] cursor-pointer"
          />
        </label>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-[#f5e7eb] pb-3.5">
          <div>
            <span className="block text-sm font-semibold text-[#3b101b]">
              Tampilan Katalog
            </span>
            <span className="block text-xs text-[#70515a] mt-0.5">
              Pilih pengelompokan produk berdasarkan harga atau daftar penuh
            </span>
          </div>

          <div
            className="inline-flex rounded-xl border border-[#f1dbe2] bg-[#fff8fa] p-0.5 shrink-0 self-start sm:self-auto"
            role="group"
            aria-label="Pengaturan tampilan katalog"
          >
            <button
              type="button"
              onClick={() => onSettingsChange({groupByPrice: true})}
              aria-pressed={settings.groupByPrice}
              className={`min-h-[38px] px-3 rounded-[10px] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                settings.groupByPrice
                  ? 'bg-[#7c1230] text-white'
                  : 'text-[#70515a] hover:text-[#3b101b]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Per Harga</span>
            </button>
            <button
              type="button"
              onClick={() => onSettingsChange({groupByPrice: false})}
              aria-pressed={!settings.groupByPrice}
              className={`min-h-[38px] px-3 rounded-[10px] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                !settings.groupByPrice
                  ? 'bg-[#7c1230] text-white'
                  : 'text-[#70515a] hover:text-[#3b101b]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Semua</span>
            </button>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={onRequestReset}
            className="w-full min-h-[46px] px-4 rounded-xl bg-[#fff3e5] hover:bg-[#ffe8cc] active:opacity-85 text-[#9c460d] font-bold text-sm flex items-center justify-center gap-2 border border-[#ffd2a0] cursor-pointer whitespace-nowrap focus-visible:outline-3 focus-visible:outline-[#6da5ff] focus-visible:outline-offset-2"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mulai Pesanan Baru (Kosongkan Draft)</span>
          </button>

          {confirmResetOpen && (
            <div
              role="alertdialog"
              aria-label="Konfirmasi pesanan baru"
              className="mt-3 rounded-xl border border-[#ffd2a0] bg-[#fff8ee] p-3.5"
            >
              <p className="text-sm font-semibold text-[#7a3508] m-0 mb-2.5">
                Kosongkan data toko dan seluruh jumlah produk? Nama sales dan
                pengaturan tetap tersimpan.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onConfirmReset}
                  className="min-h-[44px] px-4 rounded-lg bg-[#9c460d] hover:bg-[#7d3709] text-white text-sm font-bold cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
                >
                  Ya, kosongkan
                </button>
                <button
                  type="button"
                  onClick={onCancelReset}
                  className="min-h-[44px] px-4 rounded-lg bg-white hover:bg-[#fff3e5] border border-[#ffd2a0] text-[#7a3508] text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[#f1dbe2] bg-white p-4 sm:p-5 shadow-xs">
        <h2 className="text-sm font-bold text-[#7c1230] m-0 mb-2.5">
          Data Offline Tersimpan
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#f2ccd5] bg-[#fff8fa] p-3 flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <span className="block text-xs text-[#70515a]">Daftar Toko</span>
              <span className="block text-lg font-extrabold text-[#3b101b] tabular-nums mt-0.5">
                {stores.length} toko
              </span>
              <span className="block text-[11px] text-[#8f6d77] mt-0.5">
                {isCustomStores ? 'Diedit lokal' : 'Data bawaan'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setStoreManagerOpen(true)}
              className="min-h-[40px] px-3 rounded-xl bg-[#7c1230] hover:bg-[#5f0d24] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Edit Toko</span>
            </button>
          </div>
          <div className="rounded-xl border border-[#f2ccd5] bg-[#fff8fa] p-3">
            <span className="block text-xs text-[#70515a]">Varian Produk</span>
            <span className="block text-lg font-extrabold text-[#3b101b] tabular-nums mt-0.5">
              {productsCount} varian
            </span>
          </div>
        </div>
        <p className="text-xs text-[#70515a] mt-2.5 mb-0">
          Daftar toko bawaan tersimpan di{' '}
          <code className="font-mono text-[11px] bg-[#fff5f7] px-1 py-0.5 rounded text-[#5e2a37]">
            src/data/defaultStores.ts
          </code>{' '}
          dan dapat disalin setelah mengedit lewat tombol Edit Toko.
        </p>

        <div className="mt-3 pt-3 border-t border-[#f5e7eb]">
          <PWAInstallButton variant="settings" />
        </div>
      </section>

      <StoreManagerModal
        isOpen={storeManagerOpen}
        stores={stores}
        isCustomized={isCustomStores}
        onClose={() => setStoreManagerOpen(false)}
        onSaveStores={onSaveStores}
        onResetDefaultStores={onResetDefaultStores}
      />
    </div>
  );
}
