import {Check, Copy, FileText, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {OrderOutputSection} from '@/src/components/OrderOutputSection';
import {ProductCatalogSection} from '@/src/components/ProductCatalogSection';
import {StoreDataSection} from '@/src/components/StoreDataSection';
import rawCatalog from '@/src/data/halocoko.json';
import type {
  HalocokoCatalogData,
  OrderFormState,
  QuantityMap,
  StoreEntry,
} from '@/src/types/halocoko';
import {
  buildWhatsAppOrderText,
  clampQuantity,
  clearOrderDraft,
  createEmptyForm,
  loadOrderDraft,
  saveOrderDraft,
} from '@/src/utils/halocoko';

const catalog = rawCatalog as HalocokoCatalogData;

export default function App() {
  const [initialDraft] = useState(() => loadOrderDraft(catalog.products));

  const [form, setForm] = useState<OrderFormState>(initialDraft.form);
  const [quantities, setQuantities] = useState<QuantityMap>(
    initialDraft.quantities,
  );
  const [includeAllVariants, setIncludeAllVariants] = useState<boolean>(
    initialDraft.includeAllVariants,
  );

  const [productSearch, setProductSearch] = useState<string>('');
  const [copyStatus, setCopyStatus] = useState<string>('');
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);
  const [resetCount, setResetCount] = useState<number>(0);
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false);

  const desktopTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mobileTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const totalDus = useMemo(
    () =>
      catalog.products.reduce(
        (sum, product) => sum + (quantities[product.id] ?? 0),
        0,
      ),
    [quantities],
  );

  const selectedVariantsCount = useMemo(
    () => Object.values(quantities).filter((qty) => qty > 0).length,
    [quantities],
  );

  const outputText = useMemo(
    () =>
      buildWhatsAppOrderText({
        form,
        products: catalog.products,
        quantities,
        includeAllVariants,
      }),
    [form, quantities, includeAllVariants],
  );

  useEffect(() => {
    saveOrderDraft({form, quantities, includeAllVariants});
  }, [form, quantities, includeAllVariants]);

  useEffect(() => {
    setCopyStatus('');
  }, [outputText]);

  useEffect(() => {
    if (copyStatus !== 'Teks berhasil disalin.') return;
    const timer = window.setTimeout(() => setCopyStatus(''), 3000);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  useEffect(() => {
    if (!mobileSheetOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSheetOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileSheetOpen]);

  const handleFieldChange = (field: keyof OrderFormState, value: string) => {
    setForm((prev) => ({...prev, [field]: value}));
  };

  const handleSelectStore = (entry: StoreEntry) => {
    setForm((prev) => ({
      ...prev,
      store: entry.name,
      phone: entry.phone,
      coords: entry.coords,
      address: '',
    }));
  };

  const handleSetQuantity = (productId: string, value: number) => {
    const clean = clampQuantity(value);
    setQuantities((prev) => {
      if (clean === 0) {
        if (!(productId in prev)) return prev;
        const next = {...prev};
        delete next[productId];
        return next;
      }
      return {...prev, [productId]: clean};
    });
  };

  const handleIncrementProduct = (productId: string) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: clampQuantity((prev[productId] ?? 0) + 1),
    }));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopyStatus('Teks berhasil disalin.');
    } catch {
      const textarea =
        (mobileSheetOpen
          ? mobileTextareaRef.current
          : desktopTextareaRef.current) ??
        desktopTextareaRef.current ??
        mobileTextareaRef.current;

      if (textarea) {
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, outputText.length);
      }
      try {
        if (document.execCommand('copy')) {
          setCopyStatus('Teks berhasil disalin.');
        } else {
          setCopyStatus('Salin teks yang sudah dipilih secara manual.');
        }
      } catch {
        setCopyStatus('Salin teks yang sudah dipilih secara manual.');
      }
    }
  };

  const handleConfirmReset = () => {
    const emptyForm = createEmptyForm(form.sales);
    setForm(emptyForm);
    setQuantities({});
    setProductSearch('');
    setCopyStatus('');
    setConfirmResetOpen(false);
    setMobileSheetOpen(false);
    setResetCount((c) => c + 1);
    clearOrderDraft(form.sales);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="min-h-screen bg-[#faf6f7] text-[#3b101b]">
      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5 pb-24 lg:pb-12">
        <header className="rounded-2xl bg-gradient-to-r from-[#4a0916] via-[#9e0c35] to-[#cc1b4b] text-white px-4 py-3.5 sm:px-6 sm:py-4 shadow-sm mb-3.5 sm:mb-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-extrabold tracking-[0.18em] text-[#ffdbe6] m-0">
              HALOCOKO
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight m-0">
              Repeat Order
            </h1>
          </div>
          <div className="text-right shrink-0">
            <span className="block text-[11px] text-[#ffe4ec] font-medium">
              {selectedVariantsCount} varian
            </span>
            <span className="block text-base sm:text-lg font-extrabold tabular-nums">
              {totalDus} Dus
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-6 items-start">
          <div className="lg:col-span-7 space-y-3.5">
            <StoreDataSection
              stores={catalog.stores}
              form={form}
              resetCount={resetCount}
              onFieldChange={handleFieldChange}
              onSelectStore={handleSelectStore}
            />

            <ProductCatalogSection
              products={catalog.products}
              quantities={quantities}
              searchQuery={productSearch}
              onSearchChange={setProductSearch}
              onIncrementProduct={handleIncrementProduct}
              onSetQuantity={handleSetQuantity}
            />
          </div>

          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-5">
            <OrderOutputSection
              products={catalog.products}
              quantities={quantities}
              totalDus={totalDus}
              includeAllVariants={includeAllVariants}
              outputText={outputText}
              copyStatus={copyStatus}
              confirmResetOpen={confirmResetOpen}
              textareaRef={desktopTextareaRef}
              onSetQuantity={handleSetQuantity}
              onToggleIncludeAll={setIncludeAllVariants}
              onCopy={handleCopy}
              onRequestReset={() => setConfirmResetOpen(true)}
              onConfirmReset={handleConfirmReset}
              onCancelReset={() => setConfirmResetOpen(false)}
            />
          </div>
        </div>
      </main>

      {/* Mobile Bottom Thumb-Zone Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#f1dbe2] px-3.5 flex items-center justify-between gap-2.5 shadow-[0_-4px_16px_rgba(74,9,22,0.06)]">
        <button
          type="button"
          onClick={() => setMobileSheetOpen(true)}
          className="min-w-0 min-h-[44px] text-left bg-transparent border-0 p-0 cursor-pointer flex flex-col justify-center"
        >
          <span className="block text-[11px] font-semibold text-[#70515a] leading-none">
            {selectedVariantsCount} varian dipilih
          </span>
          <span className="block text-base font-extrabold text-[#551322] tabular-nums leading-tight mt-0.5">
            {totalDus} Dus
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#e8d3dc] bg-[#fff8fa] active:bg-[#ffecef] text-[#7c1230] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Ringkasan</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] px-4 rounded-xl bg-[#b90b3b] active:opacity-85 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            {copyStatus === 'Teks berhasil disalin.' ? (
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {copyStatus === 'Teks berhasil disalin.'
                ? 'Tersalin!'
                : 'Salin WA'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Sheet for Summary, Output & Reset */}
      {mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="Ringkasan dan hasil teks pesanan"
        >
          <div
            onClick={() => setMobileSheetOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-h-[88vh] rounded-t-3xl bg-white shadow-2xl flex flex-col">
            <div className="w-10 h-1.5 bg-[#e6d5da] rounded-full mx-auto mt-3 mb-1 shrink-0" />
            <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-[#f5e7eb] shrink-0">
              <h2 className="text-base font-bold text-[#7c1230] m-0">
                Ringkasan & Hasil WA
              </h2>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Tutup ringkasan"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#70515a] hover:bg-[#fff2f5] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain px-4 pt-3 pb-6">
              <OrderOutputSection
                products={catalog.products}
                quantities={quantities}
                totalDus={totalDus}
                includeAllVariants={includeAllVariants}
                outputText={outputText}
                copyStatus={copyStatus}
                confirmResetOpen={confirmResetOpen}
                textareaRef={mobileTextareaRef}
                inBottomSheet
                onSetQuantity={handleSetQuantity}
                onToggleIncludeAll={setIncludeAllVariants}
                onCopy={handleCopy}
                onRequestReset={() => setConfirmResetOpen(true)}
                onConfirmReset={handleConfirmReset}
                onCancelReset={() => setConfirmResetOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
