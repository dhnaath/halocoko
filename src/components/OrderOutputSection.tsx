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
import {formatRupiah} from '@/src/utils/halocoko';

interface OrderOutputSectionProps {
  products: ProductItem[];
  quantities: QuantityMap;
  totalDus: number;
  outputText: string;
  copyStatus: string;
  confirmResetOpen: boolean;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  onSetQuantity: (productId: string, value: number) => void;
  onCopy: () => void;
  onRequestReset: () => void;
  onConfirmReset: () => void;
  onCancelReset: () => void;
}

export function OrderOutputSection({
  products,
  quantities,
  totalDus,
  outputText,
  copyStatus,
  confirmResetOpen,
  textareaRef,
  onSetQuantity,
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

  const {totalBoxPrice, hasMissingBoxPrice} = useMemo(() => {
    let sum = 0;
    let missing = false;
    selectedItems.forEach((item) => {
      if (typeof item.boxPrice === 'number') {
        sum += item.boxPrice * item.qty;
      } else {
        missing = true;
      }
    });
    return {totalBoxPrice: sum, hasMissingBoxPrice: missing};
  }, [selectedItems]);

  const whatsappUrl = useMemo(
    () => `https://wa.me/?text=${encodeURIComponent(outputText)}`,
    [outputText],
  );

  const cardClass =
    'rounded-2xl border border-[#f1dbe2] bg-white p-3.5 sm:p-5 shadow-xs';

  return (
    <div className="space-y-3.5">
      <div className={cardClass}>
        <div className="rounded-xl bg-[#551322] text-white px-4 py-3 space-y-1">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[15px] font-bold">Total pesanan</span>
            <span className="text-lg font-extrabold tabular-nums whitespace-nowrap">
              {totalDus} Dus
            </span>
          </div>
          {totalBoxPrice > 0 && (
            <div className="flex items-center justify-between gap-3 text-xs text-[#ffdbe6]">
              <span>
                {hasMissingBoxPrice
                  ? 'Estimasi sebagian harga dus'
                  : 'Estimasi total harga dus'}
              </span>
              <span className="font-bold tabular-nums whitespace-nowrap">
                {formatRupiah(totalBoxPrice)}
              </span>
            </div>
          )}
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
        <h2 className="text-[15px] sm:text-[17px] font-bold text-[#7c1230] mb-2.5">
          Hasil Teks WA
        </h2>

        <textarea
          ref={textareaRef}
          readOnly
          value={outputText}
          aria-label="Hasil teks pesanan"
          className="w-full min-h-[220px] sm:min-h-[260px] rounded-xl border border-[#e2d6f5] bg-[#faf8ff] p-3 font-mono text-[12.5px] leading-[1.6] text-[#3b101b] resize-y focus:outline-2 focus:outline-[#6da5ff] focus:outline-offset-1"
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
            <span className="truncate">Ulangi</span>
          </button>
        </div>

      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#2a0710]/55 backdrop-blur-[2px]"
          role="alertdialog"
          aria-modal="true"
          aria-label="Konfirmasi pesanan baru"
          onClick={(e) => {
            e.stopPropagation();
            onCancelReset();
          }}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#ffd2a0] bg-white p-5 shadow-[0_20px_50px_rgba(42,7,16,0.35)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-[#7c1230] m-0">
                Mulai pesanan baru?
              </h3>
              <p className="text-sm text-[#5e2a37] m-0 leading-relaxed">
                Data toko dan jumlah produk akan dikosongkan. Nama sales tetap
                disimpan.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onCancelReset}
                className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-[#fff8fa] border border-[#e8d3dc] text-[#5e2a37] text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onConfirmReset}
                className="min-h-[44px] px-4 rounded-xl bg-[#9c460d] hover:bg-[#7d3709] text-white text-sm font-bold cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
              >
                Ya, kosongkan
              </button>
            </div>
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
