import {ArrowRight, ChevronDown, Lock, MapPin, Pencil, Search, X} from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import type {OrderFormState, StoreEntry} from '@/src/types/halocoko';
import {
  buildGoogleMapsUrl,
  findStores,
  parseLatLngDisplay,
} from '@/src/utils/halocoko';

interface StoreDataSectionProps {
  stores: StoreEntry[];
  form: OrderFormState;
  resetCount: number;
  onFieldChange: (field: keyof OrderFormState, value: string) => void;
  onSelectStore: (entry: StoreEntry) => void;
  onNextTab: () => void;
}

function formatDisplayDate(dateISO: string): string {
  const parts = dateISO.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : dateISO;
}

export function StoreDataSection({
  stores,
  form,
  resetCount,
  onFieldChange,
  onSelectStore,
  onNextTab,
}: StoreDataSectionProps) {
  const [storeSearch, setStoreSearch] = useState('');
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [fieldsExpanded, setFieldsExpanded] = useState(() => !form.store.trim());
  const [coordsUnlocked, setCoordsUnlocked] = useState(false);
  const [coordsConfirmOpen, setCoordsConfirmOpen] = useState(false);
  const directoryRef = useRef<HTMLDivElement | null>(null);
  const coordsInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (resetCount === 0) return;
    setStoreSearch('');
    setDirectoryOpen(false);
    setFieldsExpanded(true);
    setCoordsUnlocked(false);
    setCoordsConfirmOpen(false);
  }, [resetCount]);

  useEffect(() => {
    if (!directoryOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        directoryRef.current &&
        !directoryRef.current.contains(event.target as Node)
      ) {
        setDirectoryOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [directoryOpen]);

  const matches = useMemo(
    () => findStores(stores, storeSearch),
    [stores, storeSearch],
  );

  const mapsUrl = useMemo(() => buildGoogleMapsUrl(form.coords), [form.coords]);
  const hasStoreSummary = Boolean(form.store.trim());

  const chooseStore = (entry: StoreEntry) => {
    onSelectStore(entry);
    setStoreSearch('');
    setDirectoryOpen(false);
    setFieldsExpanded(false);
    setCoordsUnlocked(false);
    setCoordsConfirmOpen(false);
  };

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setDirectoryOpen(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (matches.length === 1) {
        chooseStore(matches[0]);
      }
    }
  };

  const handleToggleDirectory = () => {
    if (directoryOpen) {
      setDirectoryOpen(false);
    } else {
      setStoreSearch('');
      setDirectoryOpen(true);
    }
  };

  return (
    <section className="rounded-2xl border border-[#f1dbe2] bg-white p-3.5 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-[15px] sm:text-[17px] font-bold text-[#7c1230] m-0">
          Data Warung / Toko
        </h2>
        {hasStoreSummary && (
          <button
            type="button"
            onClick={() => setFieldsExpanded((prev) => !prev)}
            aria-expanded={fieldsExpanded}
            className="min-h-[36px] px-2.5 rounded-lg border border-[#f1dbe2] bg-[#fff8fa] hover:bg-[#fff0f4] text-xs font-semibold text-[#a41539] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#b51c44]"
          >
            <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{fieldsExpanded ? 'Ringkas' : 'Ubah detail'}</span>
          </button>
        )}
      </div>

      <div ref={directoryRef} className="relative">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-[#9c7b84] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="storeSearch"
              type="text"
              value={storeSearch}
              onChange={(e) => {
                setStoreSearch(e.target.value);
                setDirectoryOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder={`Cari (Total ${stores.length} toko)`}
              aria-label="Cari toko atau nomor WhatsApp"
              autoComplete="off"
              aria-controls="storeResults"
              className="w-full min-h-[44px] rounded-xl border border-[#e8d3dc] bg-[#fff8fa] pl-9 pr-10 py-2 text-[14px] text-[#3b101b] placeholder:text-[#8f6d77] focus:bg-white focus:outline-2 focus:outline-[#6da5ff] focus:outline-offset-1"
            />
            {storeSearch && (
              <button
                type="button"
                onClick={() => {
                  setStoreSearch('');
                  setDirectoryOpen(true);
                }}
                aria-label="Hapus pencarian toko"
                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#70515a] hover:text-[#3b101b] hover:bg-[#fff2f5] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleDirectory}
            aria-expanded={directoryOpen}
            className="min-h-[44px] px-3 rounded-xl border border-[#f2ccd5] bg-[#fff7f8] hover:bg-[#ffecef] text-xs font-bold text-[#a41539] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#b51c44]"
          >
            <span>{directoryOpen ? 'Tutup' : 'Daftar'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                directoryOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        {directoryOpen && (
          <div className="mt-2 rounded-xl border border-[#f2ccd5] bg-[#fff8fa] p-2">
            <p className="text-[11px] font-medium text-[#70515a] px-1.5 pb-1.5 m-0 tabular-nums">
              {matches.length} dari {stores.length} toko
            </p>
            <div
              id="storeResults"
              className="grid gap-1.5 max-h-[300px] overflow-y-auto overscroll-contain pr-0.5"
            >
              {matches.length === 0 ? (
                <div className="p-3 text-[13px] text-[#70515a] bg-white rounded-lg border border-[#ebd2d8]">
                  Toko tidak ditemukan. Anda tetap dapat mengisi detail secara manual.
                </div>
              ) : (
                matches.map((item, idx) => {
                  const latLng = parseLatLngDisplay(item.coords);
                  return (
                    <button
                      key={`${idx}-${item.name}-${item.coords}-${item.phone}`}
                      type="button"
                      onClick={() => chooseStore(item)}
                      className="w-full min-h-[52px] text-left border border-[#ebd2d8] bg-white hover:bg-[#fff9fa] active:bg-[#fce5eb] px-3 py-2.5 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#b51c44]"
                    >
                      <strong className="block text-sm font-semibold text-[#411b25] break-words">
                        {item.name}
                      </strong>
                      <span className="mt-1 space-y-0.5 block text-xs text-[#70515a] tabular-nums break-words">
                        <span className="block">
                          No WhatsApp : {item.phone || 'Belum tersedia'}
                        </span>
                        {latLng ? (
                          <>
                            <span className="block">
                              Latitude : {latLng.lat}
                            </span>
                            <span className="block">
                              Longitude : {latLng.lng}
                            </span>
                          </>
                        ) : (
                          <span className="block">
                            Koordinat : {item.coords || 'Belum tersedia'}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {hasStoreSummary && !fieldsExpanded ? (
        <div className="mt-3 rounded-xl border border-[#f2ccd5] bg-[#fffafb] p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="min-w-0 space-y-0.5">
            <p className="text-[15px] font-bold text-[#3b101b] m-0 break-words">
              {form.store}
            </p>
            <p className="text-xs text-[#60728e] m-0 tabular-nums break-words">
              {formatDisplayDate(form.dateISO)}
              {form.phone ? ` • ${form.phone}` : ' • No WhatsApp belum tersedia'}
            </p>
            {form.address.trim() && (
              <p className="text-xs text-[#70515a] m-0 break-words">
                {form.address}
              </p>
            )}
          </div>

          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3.5 border border-[#b7dcc9] rounded-xl bg-[#eaf7ef] hover:bg-[#ddf1e5] text-[#176b40] text-xs font-bold flex items-center justify-center gap-1.5 no-underline whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#176b40]"
            >
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Maps</span>
            </a>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-[#f6e6eb]">
          <div className="sm:col-span-2">
            <label
              htmlFor="date"
              className="block text-xs font-semibold text-[#5e2a37] mb-1"
            >
              Tanggal
            </label>
            <input
              id="date"
              type="date"
              value={form.dateISO}
              onChange={(e) => onFieldChange('dateISO', e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#e8d3dc] bg-white px-3 py-2 text-[14px] text-[#3b101b] tabular-nums focus:outline-2 focus:outline-[#6da5ff] focus:outline-offset-1"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="store"
              className="block text-xs font-semibold text-[#5e2a37] mb-1"
            >
              Nama Toko
            </label>
            <input
              id="store"
              type="text"
              value={form.store}
              onChange={(e) => onFieldChange('store', e.target.value)}
              placeholder="Nama toko"
              className="w-full min-h-[44px] rounded-xl border border-[#e8d3dc] bg-white px-3 py-2 text-[14px] text-[#3b101b] placeholder:text-[#9c7b84] focus:outline-2 focus:outline-[#6da5ff] focus:outline-offset-1"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="address"
              className="block text-xs font-semibold text-[#5e2a37] mb-1"
            >
              Alamat
            </label>
            <input
              id="address"
              type="text"
              value={form.address}
              onChange={(e) => onFieldChange('address', e.target.value)}
              placeholder="Alamat toko (opsional)"
              className="w-full min-h-[44px] rounded-xl border border-[#e8d3dc] bg-white px-3 py-2 text-[14px] text-[#3b101b] placeholder:text-[#9c7b84] focus:outline-2 focus:outline-[#6da5ff] focus:outline-offset-1"
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-xs font-semibold text-[#5e2a37] mb-1"
            >
              No WhatsApp
            </label>
            <input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => onFieldChange('phone', e.target.value)}
              placeholder="08..."
              className="w-full min-h-[44px] rounded-xl border border-[#e8d3dc] bg-white px-3 py-2 text-[14px] text-[#3b101b] tabular-nums placeholder:text-[#9c7b84] focus:outline-2 focus:outline-[#6da5ff] focus:outline-offset-1"
            />
          </div>

          <div>
            <label
              htmlFor="coords"
              className="block text-xs font-semibold text-[#5e2a37] mb-1"
            >
              Koordinat
            </label>
            <div className="flex items-center gap-2">
              <input
                ref={coordsInputRef}
                id="coords"
                type="text"
                readOnly={!coordsUnlocked}
                value={form.coords}
                onChange={(e) => {
                  if (!coordsUnlocked) return;
                  onFieldChange('coords', e.target.value);
                }}
                placeholder="Lintang, bujur atau link Maps"
                className={`flex-1 min-w-0 min-h-[44px] rounded-xl border px-3 py-2 text-[14px] tabular-nums placeholder:text-[#9c7b84] focus:outline-2 focus:outline-[#6da5ff] focus:outline-offset-1 ${
                  coordsUnlocked
                    ? 'border-[#b90b3b] bg-white text-[#3b101b]'
                    : 'border-[#e8d3dc] bg-[#fff8fa] text-[#5e2a37]'
                }`}
              />
              {!coordsUnlocked ? (
                <button
                  type="button"
                  onClick={() => setCoordsConfirmOpen((prev) => !prev)}
                  aria-expanded={coordsConfirmOpen}
                  aria-label="Edit koordinat"
                  className="min-h-[44px] px-3 rounded-xl border border-[#f2ccd5] bg-[#fff7f8] hover:bg-[#ffecef] text-xs font-bold text-[#a41539] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#b51c44]"
                >
                  <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Edit</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setCoordsUnlocked(false);
                    setCoordsConfirmOpen(false);
                  }}
                  aria-label="Kunci koordinat"
                  className="min-h-[44px] px-3 rounded-xl border border-[#e8d3dc] bg-[#fff8fa] hover:bg-[#ffecef] text-xs font-bold text-[#5e2a37] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Kunci</span>
                </button>
              )}
            </div>

            {coordsConfirmOpen && !coordsUnlocked && (
              <div
                role="alertdialog"
                aria-label="Konfirmasi ubah koordinat"
                className="mt-2 rounded-xl border border-[#ffd2a0] bg-[#fff8ee] p-3 space-y-2"
              >
                <p className="text-xs font-semibold text-[#7a3508] m-0">
                  Yakin ingin mengubah koordinat? Pastikan titik lokasi sudah benar.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCoordsConfirmOpen(false);
                      setCoordsUnlocked(true);
                      window.setTimeout(() => {
                        coordsInputRef.current?.focus();
                      }, 0);
                    }}
                    className="min-h-[38px] px-3.5 rounded-lg bg-[#9c460d] hover:bg-[#7d3709] text-white text-xs font-bold cursor-pointer"
                  >
                    Ya, ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoordsConfirmOpen(false)}
                    className="min-h-[38px] px-3.5 rounded-lg border border-[#ffd2a0] bg-white hover:bg-[#fff3e5] text-[#7a3508] text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 min-h-[44px] px-3 py-2 border border-[#b7dcc9] rounded-xl bg-[#eaf7ef] hover:bg-[#ddf1e5] text-[#176b40] text-xs font-bold flex items-center justify-center gap-2 no-underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#176b40] focus-visible:outline-offset-2"
              >
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Buka Google Maps</span>
              </a>
            )}
          </div>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-[#f6e6eb]">
        <button
          type="button"
          onClick={onNextTab}
          className="w-full min-h-[46px] px-4 rounded-xl bg-[#b90b3b] hover:bg-[#9f0932] active:opacity-85 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-3 focus-visible:outline-[#6da5ff] focus-visible:outline-offset-2"
        >
          <span>Lanjut ke Katalog</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
