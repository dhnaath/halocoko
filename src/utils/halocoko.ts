import type {
  OrderFormState,
  ProductItem,
  QuantityMap,
  StoreEntry,
} from '@/src/types/halocoko';

export const DEFAULT_SALES_NAME = 'Dhia Najmi Athallah';

export const PRICE_TIERS = [6000, 5000, 4000, 3000, 2000] as const;

export function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString('id-ID')}`;
}

const DRAFT_STORAGE_KEY = 'halocoko_repeat_order_draft_v1';
const SALES_STORAGE_KEY = 'halocoko_sales_name_v1';

export function getTodayLocalISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function clampQuantity(value: number | string): number {
  const digitsOnly =
    typeof value === 'string' ? value.replace(/[^0-9]/g, '') : value;
  const parsed = Math.floor(Number(digitsOnly) || 0);
  return Math.max(0, Math.min(999999, parsed));
}

export function phoneDigits(value: string): string {
  return String(value).replace(/[^0-9]/g, '');
}

export function normalizedPhone(value: string): string {
  const digits = phoneDigits(value);
  return digits.startsWith('62') ? '0' + digits.slice(2) : digits;
}

export function findStores(stores: StoreEntry[], query: string): StoreEntry[] {
  const q = query.trim().toLocaleLowerCase('id');
  const digits = phoneDigits(q);
  const isPhone = digits.length > 0 && /^[+0-9() .-]+$/.test(q);

  return stores.filter((store) => {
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
}

function validateLatLng(rawLat: string, rawLng: string): string | null {
  const lat = Number(rawLat.replace(',', '.'));
  const lng = Number(rawLng.replace(',', '.'));
  if (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  ) {
    return `${lat},${lng}`;
  }
  return null;
}

export function mapsCoordinates(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Support pasted Google Maps URLs like ?q=-0.03,109.45, query=..., ll=..., or @-0.03,109.45
  if (/^https?:\/\//i.test(trimmed) || trimmed.includes('google.com/maps')) {
    let decoded = trimmed;
    try {
      decoded = decodeURIComponent(trimmed);
    } catch {
      decoded = trimmed;
    }
    const urlMatch =
      decoded.match(
        /[?&](?:q|query|ll)=([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)/,
      ) ?? decoded.match(/@([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)/);
    if (urlMatch) {
      return validateLatLng(urlMatch[1], urlMatch[2]);
    }
  }

  // Standard decimal coordinates: "-0.03594, 109.45644" or "-0.03594;109.45644"
  let match = trimmed.match(
    /^([+-]?\d+(?:\.\d+)?)\s*[,;]\s*([+-]?\d+(?:\.\d+)?)$/,
  );
  // Indonesian comma-decimal with space after comma or semicolon/whitespace separator
  if (!match) {
    match = trimmed.match(
      /^([+-]?\d+(?:,\d+)?)\s*,\s+([+-]?\d+(?:,\d+)?)$/,
    );
  }
  if (!match) {
    match = trimmed.match(
      /^([+-]?\d+(?:[.,]\d+)?)\s*(?:;|\s+)\s*([+-]?\d+(?:[.,]\d+)?)$/,
    );
  }

  if (!match) return null;
  return validateLatLng(match[1], match[2]);
}

export function parseLatLngDisplay(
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

export function buildGoogleMapsUrl(coords: string): string | null {
  const point = mapsCoordinates(coords);
  if (!point) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(point)}`;
}

export interface OrderTextParams {
  form: OrderFormState;
  products: ProductItem[];
  quantities: QuantityMap;
  includeAllVariants: boolean;
}

export function buildWhatsAppOrderText(params: OrderTextParams): string {
  const {form, products, quantities, includeAllVariants} = params;
  const parts = form.dateISO.split('-');
  const formattedDate =
    parts.length === 3 ? `${parts[2]} | ${parts[1]} | ${parts[0]}` : '';
  const total = products.reduce(
    (sum, product) => sum + (quantities[product.id] ?? 0),
    0,
  );

  const lines: string[] = [
    '*Repeat Order*',
    `Tanggal 日期 : ${formattedDate}`,
    `Nama Sales.  : ${form.sales}`,
    `Nama Toko : ${form.store}`,
    `Alamat 地图 : ${form.address}`,
    `No WhatsApp : ${form.phone}`,
    `Koordinat : ${form.coords}`,
    '',
  ];

  products.forEach((product) => {
    const qty = quantities[product.id] ?? 0;
    if (includeAllVariants || qty > 0) {
      lines.push(`* ${product.name} : ${qty || ''}`);
    }
  });

  lines.push('', `Total ${total} Dus`);
  return lines.join('\n');
}

export interface StoredDraft {
  form: OrderFormState;
  quantities: QuantityMap;
  includeAllVariants: boolean;
}

export function createEmptyForm(salesName?: string): OrderFormState {
  return {
    dateISO: getTodayLocalISO(),
    sales: salesName ?? DEFAULT_SALES_NAME,
    store: '',
    address: '',
    phone: '',
    coords: '',
  };
}

export function loadSavedSalesName(): string {
  try {
    const saved = window.localStorage.getItem(SALES_STORAGE_KEY);
    return saved !== null && saved.trim() ? saved : DEFAULT_SALES_NAME;
  } catch {
    return DEFAULT_SALES_NAME;
  }
}

export function loadOrderDraft(products: ProductItem[]): StoredDraft {
  const fallbackSales = loadSavedSalesName();
  const fallback: StoredDraft = {
    form: createEmptyForm(fallbackSales),
    quantities: {},
    includeAllVariants: true,
  };

  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<StoredDraft>;
    const validIds = new Set(products.map((p) => p.id));
    const safeQuantities: QuantityMap = {};

    if (parsed.quantities && typeof parsed.quantities === 'object') {
      Object.entries(parsed.quantities).forEach(([id, val]) => {
        if (validIds.has(id)) {
          const clean = clampQuantity(val);
          if (clean > 0) safeQuantities[id] = clean;
        }
      });
    }

    const rawForm = parsed.form ?? ({} as Partial<OrderFormState>);
    return {
      form: {
        dateISO:
          typeof rawForm.dateISO === 'string' && rawForm.dateISO
            ? rawForm.dateISO
            : getTodayLocalISO(),
        sales:
          typeof rawForm.sales === 'string' ? rawForm.sales : fallbackSales,
        store: typeof rawForm.store === 'string' ? rawForm.store : '',
        address: typeof rawForm.address === 'string' ? rawForm.address : '',
        phone: typeof rawForm.phone === 'string' ? rawForm.phone : '',
        coords: typeof rawForm.coords === 'string' ? rawForm.coords : '',
      },
      quantities: safeQuantities,
      includeAllVariants:
        typeof parsed.includeAllVariants === 'boolean'
          ? parsed.includeAllVariants
          : true,
    };
  } catch {
    return fallback;
  }
}

export function saveOrderDraft(draft: StoredDraft): void {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    window.localStorage.setItem(SALES_STORAGE_KEY, draft.form.sales);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function clearOrderDraft(salesName: string): void {
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    window.localStorage.setItem(SALES_STORAGE_KEY, salesName);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

const SETTINGS_STORAGE_KEY = 'halocoko_app_settings_v1';

export interface StoredAppSettings {
  includeAllVariants: boolean;
  groupByPrice: boolean;
}

export function loadAppSettings(fallbackIncludeAll = true): StoredAppSettings {
  const defaults: StoredAppSettings = {
    includeAllVariants: fallbackIncludeAll,
    groupByPrice: true,
  };
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StoredAppSettings>;
    return {
      includeAllVariants:
        typeof parsed.includeAllVariants === 'boolean'
          ? parsed.includeAllVariants
          : defaults.includeAllVariants,
      groupByPrice:
        typeof parsed.groupByPrice === 'boolean'
          ? parsed.groupByPrice
          : defaults.groupByPrice,
    };
  } catch {
    return defaults;
  }
}

export function saveAppSettings(settings: StoredAppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

const CUSTOM_STORES_STORAGE_KEY = 'halocoko_custom_stores_v1';

export function loadSavedStores(defaultStores: StoreEntry[]): {
  stores: StoreEntry[];
  isCustomized: boolean;
} {
  try {
    const raw = window.localStorage.getItem(CUSTOM_STORES_STORAGE_KEY);
    if (!raw) {
      return {stores: defaultStores, isCustomized: false};
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {stores: defaultStores, isCustomized: false};
    }
    const sanitized: StoreEntry[] = parsed
      .filter(
        (item): item is Partial<StoreEntry> =>
          Boolean(item) && typeof item === 'object',
      )
      .map((item) => ({
        name: typeof item.name === 'string' ? item.name.trim() : '',
        phone: typeof item.phone === 'string' ? item.phone.trim() : '',
        coords: typeof item.coords === 'string' ? item.coords.trim() : '',
      }))
      .filter((item) => item.name.length > 0);

    return {stores: sanitized, isCustomized: true};
  } catch {
    return {stores: defaultStores, isCustomized: false};
  }
}

export function saveCustomStores(stores: StoreEntry[]): void {
  try {
    window.localStorage.setItem(
      CUSTOM_STORES_STORAGE_KEY,
      JSON.stringify(stores),
    );
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function clearCustomStores(): void {
  try {
    window.localStorage.removeItem(CUSTOM_STORES_STORAGE_KEY);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function escapeSingleQuotedTs(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, ' ');
}

export function buildDefaultStoresFileContent(stores: StoreEntry[]): string {
  const rows = stores.map(
    (store) =>
      `  {name: '${escapeSingleQuotedTs(store.name.trim())}', phone: '${escapeSingleQuotedTs(store.phone.trim())}', coords: '${escapeSingleQuotedTs(store.coords.trim())}'},`,
  );

  return [
    "import type {StoreEntry} from '@/src/types/halocoko';",
    '',
    '/**',
    ' * Daftar toko bawaan aplikasi Halocoko.',
    ' * Anda dapat menambah, mengubah, atau menghapus baris toko langsung di file ini',
    ' * agar otomatis menjadi data bawaan saat aplikasi dijalankan.',
    ' */',
    'export const DEFAULT_STORES: StoreEntry[] = [',
    ...rows,
    '];',
    '',
  ].join('\n');
}

