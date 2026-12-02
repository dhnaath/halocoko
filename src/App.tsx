import {ShoppingBag, Store, UserCog} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {AssistiveOrderBubble} from '@/src/components/AssistiveOrderBubble';
import {OfflineIndicator} from '@/src/components/OfflineIndicator';
import {ProductCatalogSection} from '@/src/components/ProductCatalogSection';
import {PWAInstallButton} from '@/src/components/PWAInstallButton';
import {SalesSettingsSection} from '@/src/components/SalesSettingsSection';
import {StoreDataSection} from '@/src/components/StoreDataSection';
import {DEFAULT_STORES} from '@/src/data/defaultStores';
import rawCatalog from '@/src/data/halocoko.json';
import type {
  AppSettings,
  AppTab,
  HalocokoCatalogData,
  OrderFormState,
  QuantityMap,
  StoreEntry,
} from '@/src/types/halocoko';
import {
  buildWhatsAppOrderText,
  clampQuantity,
  clearCustomStores,
  clearOrderDraft,
  createEmptyForm,
  loadAppSettings,
  loadOrderDraft,
  loadSavedStores,
  saveAppSettings,
  saveCustomStores,
  saveOrderDraft,
} from '@/src/utils/halocoko';

const catalog = rawCatalog as HalocokoCatalogData;

export default function App() {
  const [initialDraft] = useState(() => loadOrderDraft(catalog.products));
  const [storeState, setStoreState] = useState(() =>
    loadSavedStores(DEFAULT_STORES),
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    loadAppSettings(initialDraft.includeAllVariants),
  );

  const [activeTab, setActiveTab] = useState<AppTab>(() =>
    initialDraft.form.store.trim() ? 'katalog' : 'toko',
  );

  const [form, setForm] = useState<OrderFormState>(initialDraft.form);
  const [quantities, setQuantities] = useState<QuantityMap>(
    initialDraft.quantities,
  );

  const [productSearch, setProductSearch] = useState<string>('');
  const [copyStatus, setCopyStatus] = useState<string>('');
  const [orderPopupOpen, setOrderPopupOpen] = useState<boolean>(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);
  const [resetCount, setResetCount] = useState<number>(0);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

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
        includeAllVariants: settings.includeAllVariants,
      }),
    [form, quantities, settings.includeAllVariants],
  );

  useEffect(() => {
    saveOrderDraft({
      form,
      quantities,
      includeAllVariants: settings.includeAllVariants,
    });
  }, [form, quantities, settings.includeAllVariants]);

  useEffect(() => {
    saveAppSettings(settings);
  }, [settings]);

  useEffect(() => {
    setCopyStatus('');
  }, [outputText]);

  useEffect(() => {
    if (copyStatus !== 'Teks berhasil disalin.') return;
    const timer = window.setTimeout(() => setCopyStatus(''), 3000);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  const switchTab = (tab: AppTab) => {
    setActiveTab(tab);
    setConfirmResetOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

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

  const handleSettingsChange = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({...prev, ...patch}));
  };

  const handleSaveStores = (nextStores: StoreEntry[]) => {
    setStoreState({stores: nextStores, isCustomized: true});
    saveCustomStores(nextStores);
  };

  const handleResetDefaultStores = () => {
    clearCustomStores();
    setStoreState({stores: DEFAULT_STORES, isCustomized: false});
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopyStatus('Teks berhasil disalin.');
    } catch {
      const textarea = textareaRef.current;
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
    setOrderPopupOpen(false);
    setConfirmResetOpen(false);
    setResetCount((c) => c + 1);
    clearOrderDraft(form.sales);
    setActiveTab('toko');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const tabs: Array<{
    id: AppTab;
    label: string;
    desktopLabel: string;
    icon: typeof Store;
  }> = [
    {
      id: 'toko',
      label: 'Toko',
      desktopLabel: '1. Data Warung / Toko',
      icon: Store,
    },
    {
      id: 'katalog',
      label: totalDus > 0 ? `Katalog (${totalDus})` : 'Katalog',
      desktopLabel: '2. Katalog & Teks WA',
      icon: ShoppingBag,
    },
    {
      id: 'pengaturan',
      label: 'Sales',
      desktopLabel: '3. Data Sales & Pengaturan',
      icon: UserCog,
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf6f7] text-[#3b101b]">
      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5 pb-24 lg:pb-12">
        <header className="rounded-2xl bg-gradient-to-r from-[#4a0916] via-[#9e0c35] to-[#cc1b4b] text-white px-4 py-3.5 sm:px-6 sm:py-4 shadow-sm mb-3.5 sm:mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-extrabold tracking-[0.18em] text-[#ffdbe6] m-0">
              HALOCOKO
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight m-0">
              Repeat Order
            </h1>
            {form.store.trim() && (
              <p className="text-[11px] sm:text-xs text-[#ffe8ef] m-0 mt-0.5 truncate">
                {form.store}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <PWAInstallButton variant="header" />
            <div className="text-right shrink-0">
              <span className="block text-[11px] text-[#ffe4ec] font-medium">
                {selectedVariantsCount} varian
              </span>
              <span className="block text-base sm:text-lg font-extrabold tabular-nums">
                {totalDus} Dus
              </span>
            </div>
          </div>
        </header>

        <OfflineIndicator />

        {/* Desktop 3-Tab Bar */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:grid lg:grid-cols-3 gap-2 rounded-2xl border border-[#f1dbe2] bg-white p-1.5 shadow-xs mb-5"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#b90b3b] ${
                  isActive
                    ? 'bg-[#7c1230] text-white shadow-2xs'
                    : 'bg-transparent text-[#6b4650] hover:bg-[#fff5f7] hover:text-[#3b101b]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.desktopLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Tab 1: Data Warung / Toko */}
        {activeTab === 'toko' && (
          <div className="max-w-2xl mx-auto">
            <StoreDataSection
              stores={storeState.stores}
              form={form}
              resetCount={resetCount}
              onFieldChange={handleFieldChange}
              onSelectStore={handleSelectStore}
              onNextTab={() => switchTab('katalog')}
            />
          </div>
        )}

        {/* Tab 2: Katalog Produk */}
        {activeTab === 'katalog' && (
          <ProductCatalogSection
            products={catalog.products}
            quantities={quantities}
            groupByPrice={settings.groupByPrice}
            searchQuery={productSearch}
            onGroupByPriceChange={(grouped) =>
              handleSettingsChange({groupByPrice: grouped})
            }
            onSearchChange={setProductSearch}
            onIncrementProduct={handleIncrementProduct}
            onSetQuantity={handleSetQuantity}
          />
        )}

        {/* Tab 3: Data Saya (Sales) & Pengaturan Aplikasi */}
        {activeTab === 'pengaturan' && (
          <SalesSettingsSection
            salesName={form.sales}
            settings={settings}
            stores={storeState.stores}
            isCustomStores={storeState.isCustomized}
            productsCount={catalog.products.length}
            confirmResetOpen={confirmResetOpen}
            onSalesChange={(value) => handleFieldChange('sales', value)}
            onSettingsChange={handleSettingsChange}
            onSaveStores={handleSaveStores}
            onResetDefaultStores={handleResetDefaultStores}
            onRequestReset={() => setConfirmResetOpen(true)}
            onConfirmReset={handleConfirmReset}
            onCancelReset={() => setConfirmResetOpen(false)}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom 3-Tab Navigation Bar */}
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#f1dbe2] grid grid-cols-3 shadow-[0_-4px_16px_rgba(74,9,22,0.06)]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 border-0 bg-transparent cursor-pointer px-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#b90b3b] ${
                isActive ? 'text-[#b90b3b]' : 'text-[#70515a] hover:text-[#3b101b]'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 inset-x-6 h-0.5 bg-[#b90b3b] rounded-b-sm"
                  aria-hidden="true"
                />
              )}
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-bold tracking-tight truncate max-w-full tabular-nums">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Floating AssistiveTouch Bubble & Order Text Popup */}
      <AssistiveOrderBubble
        isOpen={orderPopupOpen}
        storeName={form.store}
        products={catalog.products}
        quantities={quantities}
        totalDus={totalDus}
        outputText={outputText}
        copyStatus={copyStatus}
        confirmResetOpen={confirmResetOpen}
        textareaRef={textareaRef}
        onOpen={() => {
          setConfirmResetOpen(false);
          setOrderPopupOpen(true);
        }}
        onClose={() => {
          setConfirmResetOpen(false);
          setOrderPopupOpen(false);
        }}
        onSetQuantity={handleSetQuantity}
        onCopy={handleCopy}
        onRequestReset={() => setConfirmResetOpen(true)}
        onConfirmReset={handleConfirmReset}
        onCancelReset={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
