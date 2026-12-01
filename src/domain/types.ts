export type AppTab = 'menu' | 'locations' | 'capture' | 'orders' | 'engineering';

export type MenuCategory = 'all' | 'coffee' | 'pastry' | 'kitchen';

export interface MenuVariant {
  id: string;
  label: string;
  priceDelta: number;
}

export interface MenuAddon {
  id: string;
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'all'>;
  categoryLabel: string;
  description: string;
  basePrice: number;
  prepMinutes: number;
  calories: number;
  imageUrl?: string;
  highlight?: string;
  variants: MenuVariant[];
  addons: MenuAddon[];
}

export interface CartItem {
  lineId: string;
  menuItemId: string;
  name: string;
  imageUrl?: string;
  variantLabel: string;
  addonLabels: string[];
  notes: string;
  unitPrice: number;
  quantity: number;
}

export interface StoreLocation {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  hours: string;
  lat: number;
  lng: number;
  pickupCounter: string;
  prepLoadMinutes: number;
}

export interface GeoCoordinates {
  lat: number;
  lng: number;
  accuracyMeters: number;
  source: 'gps' | 'preset';
  label?: string;
  updatedAt: string;
}

export type OrderStage = 'confirmed' | 'preparing' | 'ready' | 'completed';

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  fulfillment: 'pickup' | 'delivery';
  storeId: string;
  storeName: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  stage: OrderStage;
  deliveryAddress?: string;
  attachedPhotoIds: string[];
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  kind: 'order' | 'permission' | 'system';
}

export type CameraOverlayMode = 'pickup-checkin' | 'dish-stamp' | 'clean';

export interface GalleryPhoto {
  id: string;
  dataUrl: string;
  caption: string;
  createdAt: string;
  source: 'camera' | 'upload';
  overlayMode: CameraOverlayMode;
  coordinates?: { lat: number; lng: number };
  orderId?: string;
}

export interface RuntimeErrorEntry {
  id: string;
  source: 'react-boundary' | 'window-error' | 'unhandled-rejection';
  message: string;
  detail: string;
  timestamp: string;
}

export interface ActionLogEntry {
  seq: number;
  type: string;
  summary: string;
  timestamp: string;
  snapshotIndex: number;
}
