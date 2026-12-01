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
}

export interface HalocokoCatalogData {
  products: ProductItem[];
  stores: StoreEntry[];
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
