export interface StoreEntry {
  name: string;
  phone: string;
  coords: string;
}

export interface ProductItem {
  id: string;
  name: string;
  image: string;
  price: number;
  boxPrice?: number;
  pcsPerBox?: number;
}

export interface HalocokoCatalogData {
  products: ProductItem[];
}

export interface OrderFormState {
  dateISO: string;
  sales: string;
  store: string;
  address: string;
  phone: string;
  coords: string;
}

export type QuantityMap = Record<string, number>;

export type AppTab = 'toko' | 'katalog' | 'pengaturan';

export interface AppSettings {
  includeAllVariants: boolean;
  groupByPrice: boolean;
}
