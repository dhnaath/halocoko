import {
  Check,
  Code2,
  Copy,
  Download,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import type {StoreEntry} from '@/src/types/halocoko';
import {
  buildDefaultStoresFileContent,
  mapsCoordinates,
  normalizedPhone,
  phoneDigits,
} from '@/src/utils/halocoko';

function parseLatLngDisplay(
  coords: string,
): {lat: string; lng: string} | null {
  const trimmed = coords.trim();
  if (!trimmed) return null;
  const direct = trimmed.match(
    /^([+-]?\d+(?:\.\d+)?)\s*[,;]\s*([+-]?\d+(?:\.\d+)?)$/,
  );
  if (direct) {
    return {lat: direct[1], lng: direct[2]};
  }
  const normalized = mapsCoordinates(trimmed);
  if (!normalized) return null;
  const [lat = '', lng = ''] = normalized.split(',');
  return lat && lng ? {lat, lng} : null;
}

interface StoreManagerModalProps {
  isOpen: boolean;
  stores: StoreEntry[];
  isCustomized: boolean;
  onClose: () => void;
  onSaveStores: (nextStores: StoreEntry[]) => void;
  onResetDefaultStores: () => void;
}

const EMPTY_DRAFT: StoreEntry = {
  name: '',
  phone: '',
  coords: '',
};

export function StoreManagerModal({
  isOpen,
  stores,
  isCustomized,
  onClose,
  onSaveStores,
  onResetDefaultStores,
}: StoreManagerModalProps) {
  const [query, setQuery] = useState('');
  const [addingOpen, setAddingOpen] = useState(false);
  const [addDraft, setAddDraft] = useState<StoreEntry>(EMPTY_DRAFT);
  const [addError, setAddError] = useState('');

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<StoreEntry>(EMPTY_DRAFT);
  const [editError, setEditError] = useState('');
  const [editCoordsUnlocked, setEditCoordsUnlocked] = useState(false);
  const [editCoordsConfirmOpen, setEditCoordsConfirmOpen] = useState(false);

  const [deletingIndex, setDeletingIndex] = useState<number | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [showCodePreview, setShowCodePreview] = useState(false);
  const [copyCodeStatus, setCopyCodeStatus] = useState('');
  const codeTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const editCoordsInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!copyCodeStatus) return;
    const timer = window.setTimeout(() => setCopyCodeStatus(''), 3000);
    return () => window.clearTimeout(timer);
  }, [copyCodeStatus]);

  const indexedMatches = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('id');
    const digits = phoneDigits(q);
    const isPhone = digits.length > 0 && /^[+0-9() .-]+$/.test(q);

    return stores
      .map((store, index) => ({store, index}))
      .filter(({store}) => {
        if (!q) return true;
        if (store.name.toLocaleLowerCase('id').includes(q)) return true;
        if (isPhone && store.phone) {
          return (
            phoneDigits(store.phone).includes(digits) ||
            normalizedPhone(store.phone).includes(normalizedPhone(q))
          );
        }
        return false;
      });
  }, [stores, query]);

  const generatedCode = useMemo(
    () => buildDefaultStoresFileContent(stores),
    [stores],
  );

  if (!isOpen) return null;

  const handleAddSubmit = () => {
    const cleanName = addDraft.name.trim();
    if (!cleanName) {
      setAddError('Nama toko wajib diisi.');
      return;
    }
    const nextEntry: StoreEntry = {
      name: cleanName,
      phone: addDraft.phone.trim(),
      coords: addDraft.coords.trim(),
    };
    onSaveStores([nextEntry, ...stores]);
    setAddDraft(EMPTY_DRAFT);
    setAddError('');
    setAddingOpen(false);
  };

  const startEdit = (index: number, store: StoreEntry) => {
    setEditingIndex(index);
    setEditDraft({...store});
    setEditError('');
    setEditCoordsUnlocked(false);
    setEditCoordsConfirmOpen(false);
    setDeletingIndex(null);
  };

  const handleSaveEdit = () => {
    if (editingIndex === null) return;
    const cleanName = editDraft.name.trim();
    if (!cleanName) {
      setEditError('Nama toko wajib diisi.');
      return;
    }
    const next = stores.map((item, idx) =>
      idx === editingIndex
        ? {
            name: cleanName,
            phone: editDraft.phone.trim(),
            coords: editDraft.coords.trim(),
          }
        : item,
    );
    onSaveStores(next);
    setEditingIndex(null);
    setEditError('');
    setEditCoordsUnlocked(false);
    setEditCoordsConfirmOpen(false);
  };

  const handleConfirmDelete = (index: number) => {
    const next = stores.filter((_, idx) => idx !== index);
    onSaveStores(next);
    setDeletingIndex(null);
    if (editingIndex === index) {
      setEditingIndex(null);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopyCodeStatus('Kode disalin!');
    } catch {
      setShowCodePreview(true);
      window.setTimeout(() => {
        const el = codeTextareaRef.current;
        if (el) {
          el.focus();
          el.select();
          el.setSelectionRange(0, generatedCode.length);
        }
        try {
          if (document.execCommand('copy')) {
            setCopyCodeStatus('Kode disalin!');
          } else {
            setCopyCodeStatus('Pilih & salin kode di kotak bawah.');
          }
        } catch {
          setCopyCodeStatus('Pilih & salin kode di kotak bawah.');
        }
      }, 30);
    }
  };

  const handleDownloadCode = () => {
    const blob = new Blob([generatedCode], {
      type: 'text/typescript;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'defaultStores.ts';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleConfirmReset = () => {
    onResetDefaultStores();
    setConfirmResetOpen(false);
    setEditingIndex(null);
    setDeletingIndex(null);
    setAddingOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-5 bg-[#2a0710]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-manager-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-[#f1dbe2] bg-[#faf6f7] shadow-[0_20px_60px_rgba(42,7,16,0.38)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white border-b border-[#f1dbe2] shrink-0">
          <div className="min-w-0">
            <h2
              id="store-manager-title"
              className="text-sm sm:text-base font-extrabold text-[#7c1230] m-0 truncate"
            >
              Kelola Data Toko Tersimpan
            </h2>
            <p className="text-xs text-[#70515a] m-0 tabular-nums">
              {stores.length} toko •{' '}
              {isCustomized ? 'Diedit lokal di perangkat' : 'Data bawaan kode'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengelola data toko"
            className="min-w-[40px] min-h-[40px] rounded-xl border border-[#eadce0] bg-[#fff8fa] hover:bg-[#ffecef] text-[#3b101b] flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-3 sm:p-4 bg-white border-b border-[#f5e7eb] space-y-2.5 shrink-0">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-[#9c7b84] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Cari dari ${stores.length} toko...`}
                aria-label="Cari toko untuk diedit"
                className="w-full min-h-[42px] rounded-xl border border-[#e8d3dc] bg-[#fff8fa] pl-9 pr-9 py-2 text-sm text-[#3b101b] placeholder:text-[#8f6d77] focus:bg-white focus:outline-2 focus:outline-[#6da5ff]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Hapus pencarian toko"
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#70515a] hover:bg-[#fff2f5] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setAddingOpen((prev) => !prev);
                setAddError('');
              }}
              className="min-h-[42px] px-3 rounded-xl bg-[#b90b3b] hover:bg-[#9f0932] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tambah</span>
            </button>
          </div>

          {addingOpen && (
            <div className="rounded-xl border border-[#f2ccd5] bg-[#fff8fa] p-3 space-y-2.5">
              <p className="text-xs font-bold text-[#7c1230] m-0">
                Tambah Toko Baru
              </p>
              <input
                type="text"
                value={addDraft.name}
                onChange={(e) => {
                  setAddDraft((prev) => ({...prev, name: e.target.value}));
                  if (addError) setAddError('');
                }}
                placeholder="Nama toko *"
                aria-label="Nama toko baru"
                className="w-full min-h-[40px] rounded-lg border border-[#e8d3dc] bg-white px-3 text-sm text-[#3b101b] focus:outline-2 focus:outline-[#6da5ff]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="tel"
                  value={addDraft.phone}
                  onChange={(e) =>
                    setAddDraft((prev) => ({...prev, phone: e.target.value}))
                  }
                  placeholder="No WhatsApp (opsional)"
                  aria-label="No WhatsApp toko baru"
                  className="w-full min-h-[40px] rounded-lg border border-[#e8d3dc] bg-white px-3 text-sm text-[#3b101b] tabular-nums focus:outline-2 focus:outline-[#6da5ff]"
                />
                <input
                  type="text"
                  value={addDraft.coords}
                  onChange={(e) =>
                    setAddDraft((prev) => ({...prev, coords: e.target.value}))
                  }
                  placeholder="Koordinat (opsional)"
                  aria-label="Koordinat toko baru"
                  className="w-full min-h-[40px] rounded-lg border border-[#e8d3dc] bg-white px-3 text-sm text-[#3b101b] tabular-nums focus:outline-2 focus:outline-[#6da5ff]"
                />
              </div>
              {addError && (
                <p className="text-xs font-semibold text-[#c81e3a] m-0">
                  {addError}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAddSubmit}
                  className="min-h-[40px] px-3.5 rounded-lg bg-[#7c1230] hover:bg-[#5f0d24] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Simpan Toko</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddingOpen(false);
                    setAddDraft(EMPTY_DRAFT);
                    setAddError('');
                  }}
                  className="min-h-[40px] px-3.5 rounded-lg border border-[#e8d3dc] bg-white hover:bg-[#fff2f5] text-[#5e2a37] text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
          {indexedMatches.length === 0 ? (
            <div className="rounded-xl border border-[#f1dbe2] bg-white p-5 text-center text-sm text-[#70515a]">
              Tidak ada toko yang cocok dengan pencarian.
            </div>
          ) : (
            indexedMatches.map(({store, index}) => {
              const isEditing = editingIndex === index;
              const isDeleting = deletingIndex === index;

              return (
                <div
                  key={`${index}-${store.name}`}
                  className="rounded-xl border border-[#f1dbe2] bg-white p-3"
                >
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editDraft.name}
                        onChange={(e) => {
                          setEditDraft((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }));
                          if (editError) setEditError('');
                        }}
                        placeholder="Nama toko *"
                        aria-label="Edit nama toko"
                        className="w-full min-h-[40px] rounded-lg border border-[#e8d3dc] bg-[#fff8fa] px-3 text-sm font-semibold text-[#3b101b] focus:bg-white focus:outline-2 focus:outline-[#6da5ff]"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="tel"
                          value={editDraft.phone}
                          onChange={(e) =>
                            setEditDraft((prev) => ({
                              ...prev,
                              phone: e.target.value,
                            }))
                          }
                          placeholder="No WhatsApp"
                          aria-label="Edit No WhatsApp"
                          className="w-full min-h-[40px] rounded-lg border border-[#e8d3dc] bg-[#fff8fa] px-3 text-sm text-[#3b101b] tabular-nums focus:bg-white focus:outline-2 focus:outline-[#6da5ff]"
                        />
                        <div className="flex items-center gap-1.5">
                          <input
                            ref={editCoordsInputRef}
                            type="text"
                            readOnly={!editCoordsUnlocked}
                            value={editDraft.coords}
                            onChange={(e) => {
                              if (!editCoordsUnlocked) return;
                              setEditDraft((prev) => ({
                                ...prev,
                                coords: e.target.value,
                              }));
                            }}
                            placeholder="Koordinat"
                            aria-label="Edit koordinat"
                            className={`flex-1 min-w-0 min-h-[40px] rounded-lg border px-3 text-sm tabular-nums focus:outline-2 focus:outline-[#6da5ff] ${
                              editCoordsUnlocked
                                ? 'border-[#b90b3b] bg-white text-[#3b101b]'
                                : 'border-[#e8d3dc] bg-[#fff8fa] text-[#5e2a37]'
                            }`}
                          />
                          {!editCoordsUnlocked ? (
                            <button
                              type="button"
                              onClick={() =>
                                setEditCoordsConfirmOpen((prev) => !prev)
                              }
                              aria-expanded={editCoordsConfirmOpen}
                              aria-label="Edit koordinat toko"
                              className="min-h-[40px] px-2.5 rounded-lg border border-[#f2ccd5] bg-[#fff7f8] hover:bg-[#ffecef] text-xs font-bold text-[#a41539] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Pencil
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>Edit</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditCoordsUnlocked(false);
                                setEditCoordsConfirmOpen(false);
                              }}
                              aria-label="Kunci koordinat toko"
                              className="min-h-[40px] px-2.5 rounded-lg border border-[#e8d3dc] bg-[#fff8fa] hover:bg-[#ffecef] text-xs font-bold text-[#5e2a37] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Lock
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>Kunci</span>
                            </button>
                          )}
                        </div>
                      </div>
                      {editCoordsConfirmOpen && !editCoordsUnlocked && (
                        <div className="rounded-lg border border-[#ffd2a0] bg-[#fff8ee] p-2.5 space-y-2">
                          <p className="text-xs font-semibold text-[#7a3508] m-0">
                            Yakin ingin mengubah koordinat toko ini?
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditCoordsConfirmOpen(false);
                                setEditCoordsUnlocked(true);
                                window.setTimeout(() => {
                                  editCoordsInputRef.current?.focus();
                                }, 0);
                              }}
                              className="min-h-[34px] px-3 rounded-lg bg-[#9c460d] hover:bg-[#7d3709] text-white text-xs font-bold cursor-pointer"
                            >
                              Ya, ubah
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditCoordsConfirmOpen(false)}
                              className="min-h-[34px] px-3 rounded-lg border border-[#ffd2a0] bg-white text-[#7a3508] text-xs font-semibold cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      )}
                      {editError && (
                        <p className="text-xs font-semibold text-[#c81e3a] m-0">
                          {editError}
                        </p>
                      )}
                      <div className="flex gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          className="min-h-[38px] px-3.5 rounded-lg bg-[#7c1230] hover:bg-[#5f0d24] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Simpan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingIndex(null);
                            setEditError('');
                            setEditCoordsUnlocked(false);
                            setEditCoordsConfirmOpen(false);
                          }}
                          className="min-h-[38px] px-3.5 rounded-lg border border-[#e8d3dc] bg-white hover:bg-[#fff2f5] text-[#5e2a37] text-xs font-semibold cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-sm font-bold text-[#3b101b] m-0 break-words">
                            {store.name}
                          </p>
                          <p className="text-xs text-[#70515a] m-0 tabular-nums break-words">
                            No WhatsApp :{' '}
                            {store.phone || 'Belum tersedia'}
                          </p>
                          {(() => {
                            const latLng = parseLatLngDisplay(store.coords);
                            if (latLng) {
                              return (
                                <>
                                  <p className="text-xs text-[#70515a] m-0 tabular-nums break-words">
                                    Latitude : {latLng.lat}
                                  </p>
                                  <p className="text-xs text-[#70515a] m-0 tabular-nums break-words">
                                    Longitude : {latLng.lng}
                                  </p>
                                </>
                              );
                            }
                            return (
                              <p className="text-xs text-[#70515a] m-0 tabular-nums break-words">
                                Koordinat : {store.coords || 'Belum tersedia'}
                              </p>
                            );
                          })()}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(index, store)}
                            aria-label={`Edit ${store.name}`}
                            className="min-w-[36px] min-h-[36px] rounded-lg border border-[#e8d3dc] bg-[#fff8fa] hover:bg-[#ffecef] text-[#3b101b] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeletingIndex(isDeleting ? null : index)
                            }
                            aria-label={`Hapus ${store.name}`}
                            className="min-w-[36px] min-h-[36px] rounded-lg border border-[#f5c2c7] bg-[#fff1f2] hover:bg-[#ffe4e6] text-[#c81e3a] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {isDeleting && (
                        <div className="mt-2.5 pt-2.5 border-t border-[#f5e7eb] flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#c81e3a]">
                            Hapus toko ini dari daftar?
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(index)}
                              className="min-h-[34px] px-3 rounded-lg bg-[#c81e3a] hover:bg-[#a6162e] text-white text-xs font-bold cursor-pointer"
                            >
                              Ya, hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingIndex(null)}
                              className="min-h-[34px] px-3 rounded-lg border border-[#e8d3dc] bg-white text-[#5e2a37] text-xs font-semibold cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}

          <div className="rounded-xl border border-[#eadce0] bg-white p-3.5 space-y-2.5">
            <div>
              <h3 className="text-xs font-extrabold text-[#7c1230] m-0">
                Atur di Kode Bawaan (src/data/defaultStores.ts)
              </h3>
              <p className="text-xs text-[#70515a] m-0 mt-1">
                Perubahan di atas langsung tersimpan di perangkat ini. Untuk
                memperbarui daftar bawaan di kode sumber aplikasi, salin atau
                unduh isi file{' '}
                <code className="font-mono text-[11px] bg-[#fff5f7] px-1 py-0.5 rounded">
                  src/data/defaultStores.ts
                </code>{' '}
                di bawah ini.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="w-full min-w-0 min-h-[42px] px-2 rounded-lg bg-[#7c1230] hover:bg-[#5f0d24] text-white text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                {copyCodeStatus === 'Kode disalin!' ? (
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">
                  {copyCodeStatus === 'Kode disalin!'
                    ? 'Tersalin!'
                    : 'Salin Kode'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadCode}
                aria-label="Unduh defaultStores.ts"
                className="w-full min-w-0 min-h-[42px] px-2 rounded-lg border border-[#e8d3dc] bg-[#fff8fa] hover:bg-[#ffecef] text-[#3b101b] text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Unduh</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCodePreview((prev) => !prev)}
                className="w-full min-w-0 min-h-[42px] px-2 rounded-lg border border-[#e8d3dc] bg-white hover:bg-[#fff8fa] text-[#5e2a37] text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Code2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {showCodePreview ? 'Tutup' : 'Lihat Kode'}
                </span>
              </button>
            </div>

            {isCustomized && (
              <button
                type="button"
                onClick={() => setConfirmResetOpen((prev) => !prev)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#ffd2a0] bg-[#fff3e5] hover:bg-[#ffe8cc] text-[#9c460d] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Reset ke Data Bawaan</span>
              </button>
            )}

            {copyCodeStatus && copyCodeStatus !== 'Kode disalin!' && (
              <p className="text-xs font-semibold text-[#9c460d] m-0">
                {copyCodeStatus}
              </p>
            )}

            {confirmResetOpen && (
              <div className="rounded-lg border border-[#ffd2a0] bg-[#fff8ee] p-3 space-y-2">
                <p className="text-xs font-semibold text-[#7a3508] m-0">
                  Kembalikan daftar toko ke data bawaan kode? Editan lokal di
                  perangkat ini akan dihapus.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="min-h-[36px] px-3 rounded-lg bg-[#9c460d] hover:bg-[#7d3709] text-white text-xs font-bold cursor-pointer"
                  >
                    Ya, kembalikan
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(false)}
                    className="min-h-[36px] px-3 rounded-lg border border-[#ffd2a0] bg-white text-[#7a3508] text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            {showCodePreview && (
              <textarea
                ref={codeTextareaRef}
                readOnly
                value={generatedCode}
                aria-label="Kode bawaan defaultStores.ts"
                className="w-full min-h-[180px] rounded-lg border border-[#e2d6f5] bg-[#faf8ff] p-2.5 font-mono text-[11px] leading-[1.5] text-[#3b101b] resize-y focus:outline-2 focus:outline-[#6da5ff]"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
