import {Check, LayoutGrid, Layers, Minus, Search, X} from 'lucide-react';
import {useMemo, useState, type KeyboardEvent} from 'react';
import type {ProductItem, QuantityMap} from '@/src/types/halocoko';
import {clampQuantity, formatRupiah, PRICE_TIERS} from '@/src/utils/halocoko';

interface ProductCatalogSectionProps {
  products: ProductItem[];
  quantities: QuantityMap;
  groupByPrice: boolean;
  searchQuery: string;
  onGroupByPriceChange: (grouped: boolean) => void;
  onSearchChange: (value: string) => void;
  onIncrementProduct: (productId: string) => void;
  onSetQuantity: (productId: string, value: number) => void;
}

export function ProductCatalogSection({
  products,
  quantities,
  groupByPrice,
  searchQuery,
  onGroupByPriceChange,
  onSearchChange,
  onIncrementProduct,
  onSetQuantity,
}: ProductCatalogSectionProps) {
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftInput, setDraftInput] = useState<string>('');
  const [selectedPrice, setSelectedPrice] = useState<number | 'all'>('all');

  const availableTiers = useMemo(() => {
    const present = new Set(products.map((p) => p.price));
    const ordered = PRICE_TIERS.filter((tier) => present.has(tier));
    const extras = [...present]
      .filter((p) => !(PRICE_TIERS as readonly number[]).includes(p))
      .sort((a, b) => b - a);
    return [...ordered, ...extras];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return products.filter((item) => {
      if (selectedPrice !== 'all' && item.price !== selectedPrice) {
        return false;
      }
      if (q && !item.name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, searchQuery, selectedPrice]);

  const groupedSections = useMemo(() => {
    return availableTiers
      .map((price) => {
        const items = filteredProducts.filter((item) => item.price === price);
        const tierDus = items.reduce(
          (sum, item) => sum + (quantities[item.id] ?? 0),
          0,
        );
        return {price, items, tierDus};
      })
      .filter((group) => group.items.length > 0);
  }, [availableTiers, filteredProducts, quantities]);

  const startEditing = (productId: string, currentCount: number) => {
    setEditingId(productId);
    setDraftInput(currentCount > 0 ? String(currentCount) : '');
  };

  const finishEditing = () => {
    setEditingId(null);
    setDraftInput('');
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault();
      finishEditing();
    }
  };

  const renderProductCard = (product: ProductItem) => {
    const count = quantities[product.id] ?? 0;
    const isSelected = count > 0;
    const isEditing = editingId === product.id;
    const showFallback = !product.image || failedPhotos[product.id];

    return (
      <div
        key={product.id}
        role="group"
        aria-label={product.name}
        className={`product-tile product-tone-${product.id} ${
          isSelected ? 'product-tile-selected' : ''
        } relative w-full h-[202px] sm:h-[216px] p-2.5 border rounded-2xl flex flex-col justify-between transition-shadow`}
      >
        {isSelected && (
          <button
            type="button"
            onClick={() => onSetQuantity(product.id, count - 1)}
            aria-label={`Kurangi ${product.name}`}
            className="absolute top-2 left-2 z-10 w-[30px] h-[30px] flex items-center justify-center rounded-lg border border-[#eadce0] bg-white/95 hover:bg-[#fff5f7] active:scale-95 text-[#3b101b] shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={() =>
            isSelected
              ? startEditing(product.id, count)
              : onIncrementProduct(product.id)
          }
          aria-label={
            isSelected
              ? `Ubah jumlah ${product.name}, saat ini ${count} dus`
              : `Tambah ${product.name}`
          }
          className="product-count-box absolute top-2 right-2 z-10 min-w-[30px] h-[30px] px-1 rounded-lg border flex items-center justify-center text-[13px] leading-none font-extrabold tabular-nums cursor-pointer active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#6da5ff]"
        >
          {count}
        </button>

        <button
          type="button"
          onClick={() => onIncrementProduct(product.id)}
          aria-label={`${product.name} ${formatRupiah(product.price)}, ${count} dus. Tekan untuk menambah satu.`}
          className="w-full h-full flex flex-col items-center justify-between gap-1 pt-0.5 text-center select-none touch-manipulation active:scale-[0.985] transition-transform cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-[#6da5ff] rounded-xl"
        >
          <span className="w-full flex flex-col items-center gap-0.5">
            <span className="w-full min-h-[24px] px-8 flex items-center justify-center text-[11px] font-bold text-[#5e2a37] tabular-nums leading-none">
              {product.pcsPerBox ? `${product.pcsPerBox} pcs` : ''}
            </span>
            <span className="w-full min-h-[16px] flex items-center justify-center text-[11px] font-extrabold text-[#7c1230] tabular-nums leading-none px-1">
              {typeof product.boxPrice === 'number'
                ? `${formatRupiah(product.boxPrice)} / dus`
                : ''}
            </span>
          </span>

          <span className="w-full h-[84px] sm:h-[94px] flex items-center justify-center overflow-hidden px-1">
            {showFallback ? (
              <span
                className="text-[11px] font-semibold px-1 text-[#78656b]"
                aria-label="Foto belum tersedia"
              >
                Foto belum tersedia
              </span>
            ) : (
              <img
                src={product.image}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedPhotos((prev) => ({
                    ...prev,
                    [product.id]: true,
                  }))
                }
                className="block w-full h-full max-w-full object-contain pointer-events-none"
              />
            )}
          </span>

          <span className="w-full flex flex-col items-center justify-center gap-0.5 px-0.5">
            <span className="w-full min-h-[28px] flex items-center justify-center text-xs sm:text-[13px] leading-tight font-bold text-[#3b101b] break-words">
              {product.name}
            </span>
            <span className="text-[11px] font-semibold text-[#70515a] tabular-nums leading-none pb-0.5">
              {formatRupiah(product.price)}
            </span>
          </span>
        </button>

        {isEditing && (
          <div className="product-editor-overlay absolute inset-x-2 bottom-2 z-10 rounded-xl border bg-white p-1.5 shadow-lg flex items-center gap-1.5">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoFocus
              aria-label={`Ketik jumlah dus ${product.name}`}
              value={draftInput}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                const rawDigits = e.target.value.replace(/[^0-9]/g, '');
                setDraftInput(rawDigits);
                onSetQuantity(
                  product.id,
                  rawDigits === '' ? 0 : clampQuantity(rawDigits),
                );
              }}
              onKeyDown={handleInputKeyDown}
              placeholder="0"
              className="w-full min-w-0 min-h-[38px] rounded-lg border border-[#e8d3dc] bg-[#fff8fa] text-center text-sm font-extrabold text-[#3b101b] tabular-nums px-2 focus:bg-white focus:outline-2 focus:outline-[#6da5ff]"
            />
            <button
              type="button"
              onClick={finishEditing}
              aria-label={`Selesai ubah ${product.name}`}
              className="min-w-[38px] min-h-[38px] rounded-lg bg-[#551322] text-white flex items-center justify-center cursor-pointer shrink-0"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const showGrouped = groupByPrice && selectedPrice === 'all';

  return (
    <section className="rounded-2xl border border-[#f1dbe2] bg-white p-3.5 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-[15px] sm:text-[17px] font-bold text-[#7c1230] m-0 leading-tight">
            Katalog
          </h2>
          <p className="text-xs text-[#70515a] m-0 mt-0.5 tabular-nums">
            Total {products.length} varian
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border border-[#f1dbe2] bg-[#fff8fa] p-0.5 shrink-0"
          role="group"
          aria-label="Mode tampilan katalog"
        >
          <button
            type="button"
            onClick={() => onGroupByPriceChange(true)}
            aria-pressed={groupByPrice}
            className={`min-h-[36px] px-2.5 rounded-[10px] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              groupByPrice
                ? 'bg-[#7c1230] text-white'
                : 'text-[#70515a] hover:text-[#3b101b]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Per Harga</span>
          </button>
          <button
            type="button"
            onClick={() => onGroupByPriceChange(false)}
            aria-pressed={!groupByPrice}
            className={`min-h-[36px] px-2.5 rounded-[10px] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              !groupByPrice
                ? 'bg-[#7c1230] text-white'
                : 'text-[#70515a] hover:text-[#3b101b]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Semua</span>
          </button>
        </div>
      </div>

      <div className="relative mb-2.5">
        <Search
          className="w-4 h-4 text-[#9c7b84] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id="search"
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari varian produk..."
          aria-label="Cari varian produk"
          className="w-full min-h-[44px] rounded-xl border border-[#e8d3dc] bg-[#fff8fa] pl-9 pr-10 py-2 text-[14px] text-[#3b101b] placeholder:text-[#8f6d77] focus:bg-white focus:outline-2 focus:outline-[#6da5ff] focus:outline-offset-1"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Hapus pencarian produk"
            className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#70515a] hover:text-[#3b101b] hover:bg-[#fff2f5] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        className="flex items-center gap-1.5 overflow-x-auto mb-3"
        role="group"
        aria-label="Filter kategori harga"
      >
        <button
          type="button"
          onClick={() => setSelectedPrice('all')}
          aria-pressed={selectedPrice === 'all'}
          className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            selectedPrice === 'all'
              ? 'bg-[#551322] border-[#551322] text-white'
              : 'bg-[#fff8fa] border-[#e8d3dc] text-[#5e2a37] hover:bg-[#ffecef]'
          }`}
        >
          Semua harga
        </button>

        {availableTiers.map((price) => {
          const isActive = selectedPrice === price;
          return (
            <button
              key={price}
              type="button"
              onClick={() => setSelectedPrice(isActive ? 'all' : price)}
              aria-pressed={isActive}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold tabular-nums whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive
                  ? 'bg-[#551322] border-[#551322] text-white'
                  : 'bg-[#fff8fa] border-[#e8d3dc] text-[#5e2a37] hover:bg-[#ffecef]'
              }`}
            >
              {formatRupiah(price)}
            </button>
          );
        })}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-[#f1dbe2] bg-[#fff8fa] p-6 text-center text-sm text-[#70515a]">
          Varian produk tidak ditemukan.
        </div>
      ) : showGrouped ? (
        <div className="space-y-4">
          {groupedSections.map(({price, items, tierDus}) => (
            <div key={price} className="space-y-2">
              <div className="flex items-center justify-between gap-2 px-1 pt-1 border-t border-[#f5e7eb] first:border-t-0 first:pt-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-extrabold text-[#3b101b] tabular-nums">
                    {formatRupiah(price)}
                  </span>
                  <span className="text-xs text-[#70515a]">
                    {items.length} varian
                  </span>
                </div>
                {tierDus > 0 && (
                  <span className="text-xs font-bold text-[#08705f] tabular-nums">
                    {tierDus} Dus
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {items.map(renderProductCard)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {filteredProducts.map(renderProductCard)}
        </div>
      )}
    </section>
  );
}
