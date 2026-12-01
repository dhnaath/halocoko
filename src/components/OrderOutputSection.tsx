import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {useMemo, type RefObject} from 'react';
import type {ProductItem, QuantityMap} from '@/src/types/halocoko';

interface OrderOutputSectionProps {
  products: ProductItem[];
  quantities: QuantityMap;
  totalDus: number;
  includeAllVariants: boolean;
  outputText: string;
  copyStatus: string;
  confirmResetOpen: boolean;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  inBottomSheet?: boolean;
  onSetQuantity: (productId: string, value: number) => void;
  onToggleIncludeAll: (checked: boolean) => void;
  onCopy: () => void;
  onRequestReset: () => void;
  onConfirmReset: () => void;
  onCancelReset: () => void;
}

export function OrderOutputSection({
  products,
  quantities,
  totalDus,
  includeAllVariants,
  outputText,
  copyStatus,
  confirmResetOpen,
  textareaRef,
  inBottomSheet = false,
  onSetQuantity,
  onToggleIncludeAll,
  onCopy,
  onRequestReset,
  onConfirmReset,
  onCancelReset,
}: OrderOutputSectionProps) {
  const selectedItems = useMemo(
    () =>
      products
        .map((product) => ({
          ...product,
          qty: quantities[product.id] ?? 0,
        }))
        .filter((item) => item.qty > 0),
    [products, quantities],
  );

  const whatsappUrl = useMemo(
    () => `https://wa.me/?text=${encodeURIComponent(outputText)}`,
    [outputText],
  );

  const cardClass = inBottomSheet
    ? 'space-y-4'
    : 'rounded-2xl border border-[#f1dbe2] bg-white p-4 sm:p-5 shadow-xs';

  return (
    <div className={inBottomSheet ? 'space-y-4' : 'space-y-3'}>
      <div className={cardClass}>
        <div className="flex items-center justify-between gap-3 rounded-xl bg-[#551322] text-white px-4 py-3">
          <span className="text-[15px] font-bold">Total pesanan</span>
          <span className="text-lg font-extrabold tabular-nums whitespace-nowrap">
            {totalDus} Dus
          </span>
        </div>

        <div className="mt-3">
          {selectedItems.length === 0 ? (
            <p className="text-sm text-[#70515a] m-0 py-1">
              Belum ada produk dipilih.
            </p>
          ) : (
            <div className="divide-y divide-[#f2e8eb]">
              {selectedItems.map(({id, name, qty}) => (
                <div
                  key={id}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <span className="flex-1 text-sm font-medium text-[#3b101b] break-words tabular-nums">
                    {name} : <strong className="text-[#08705f]">{qty} Dus</strong>
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSetQuantity(id, qty - 1)}
                      aria-label={`Kurangi ${name}`}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[#e8d3dc] bg-[#fff8fa] hover:bg-[#ffecef] text-[#3b101b] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetQuantity(id, qty + 1)}
                      aria-label={`Tambah ${name}`}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[#e8d3dc] bg-[#fff8fa] hover:bg-[#ffecef] text-[#3b101b] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetQuantity(id, 0)}
                      aria-label={`Kosongkan ${name}`}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[#f5c2c7] bg-[#fff1f2] hover:bg-[#ffe4e6] text-[#c81e3a] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div id="hasil-teks" className={cardClass}>
        {!inBottomSheet && (
          <h2 className="text-[17px] font-bold text-[#7c1230] mb-2.5">
            3. Hasil teks
          </h2>
        )}

        <label className="min-h-[44px] flex items-center gap-2.5 text-sm text-[#3b101b] cursor-pointer select-none mb-2">
          <input
            type="checkbox"
            checked={includeAllVariants}
            onChange={(e) => onToggleIncludeAll(e.target.checked)}
            className="w-[18px] h-[18px] shrink-0 accent-[#7041b4] cursor-pointer"
          />
          <span>Tampilkan semua varian, termasuk yang tidak dipesan</span>
        </label>

        <textarea
          ref={textareaRef}
          readOnly
          value={outputText}
          aria-label="Hasil teks pesanan"
          className={`w-full rounded-xl border border-[#e2d6f5] bg-[#faf8ff] p-3 font-mono text-[12.5px] leading-[1.6] text-[#3b101b] resize-y focus:outline-2 focus:outline-[#6da5ff] focus:outline-offset-1 ${
            inBottomSheet ? 'min-h-[240px]' : 'min-h-[380px]'
          }`}
        />

        <div className="grid grid-cols-3 gap-2 mt-3">
          <button
            type="button"
            onClick={onCopy}
            className="w-full min-w-0 min-h-[48px] px-2 sm:px-3 rounded-xl bg-[#b90b3b] hover:bg-[#9f0932] active:opacity-85 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap focus-visible:outline-3 focus-visible:outline-[#6da5ff] focus-visible:outline-offset-2"
          >
            {copyStatus === 'Teks berhasil disalin.' ? (
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">
              {copyStatus === 'Teks berhasil disalin.'
                ? 'Tersalin!'
                : 'Salin'}
            </span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-w-0 min-h-[48px] px-2 sm:px-3 rounded-xl border border-[#b7dcc9] bg-[#eaf7ef] hover:bg-[#ddf1e5] text-[#176b40] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 no-underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#176b40]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={onRequestReset}
            className="w-full min-w-0 min-h-[48px] px-2 sm:px-3 rounded-xl bg-[#fff3e5] hover:bg-[#ffe8cc] active:opacity-85 text-[#9c460d] font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 border border-[#ffd2a0] cursor-pointer whitespace-nowrap focus-visible:outline-3 focus-visible:outline-[#6da5ff] focus-visible:outline-offset-2"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Pesanan baru</span>
          </button>
        </div>

        {confirmResetOpen && (
          <div
            role="alertdialog"
            aria-label="Konfirmasi pesanan baru"
            className="mt-3 rounded-xl border border-[#ffd2a0] bg-[#fff8ee] p-3.5"
          >
            <p className="text-sm font-semibold text-[#7a3508] m-0 mb-2.5">
              Mulai pesanan baru? Data toko dan jumlah produk akan dikosongkan
              (nama sales tetap disimpan).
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

        {copyStatus && (
          <p
            className="text-[13px] font-semibold text-[#237344] mt-2 mb-0"
            role="status"
          >
            {copyStatus}
          </p>
        )}
      </div>
    </div>
  );
}
