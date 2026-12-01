import { INITIAL_ORDERS, MENU_ITEMS, STORE_LOCATIONS } from './data';
import type {
  ActionLogEntry,
  AppNotification,
  AppTab,
  CartItem,
  GalleryPhoto,
  GeoCoordinates,
  MenuCategory,
  MenuItem,
  OrderRecord,
  OrderStage,
  RuntimeErrorEntry,
} from './types';

export interface AppDomainState {
  activeTab: AppTab;
  selectedCategory: MenuCategory;
  searchQuery: string;
  selectedStoreId: string;
  fulfillment: 'pickup' | 'delivery';
  cart: CartItem[];
  promoCode: string | null;
  orders: OrderRecord[];
  notifications: AppNotification[];
  coordinates: GeoCoordinates | null;
  gallery: GalleryPhoto[];
  runtimeErrors: RuntimeErrorEntry[];
}

export interface TimeTravelStoreState {
  past: AppDomainState[];
  present: AppDomainState;
  future: AppDomainState[];
  actionLog: ActionLogEntry[];
  seqCounter: number;
}

export const PROMO_CODES: Record<string, number> = {
  MORNING15: 0.15,
  ROAST10: 0.1,
};

export const TAX_RATE = 0.085;

export type AppAction =
  | { type: 'SET_TAB'; tab: AppTab }
  | { type: 'SET_CATEGORY'; category: MenuCategory }
  | { type: 'SET_SEARCH'; query: string }
  | { type: 'SELECT_STORE'; storeId: string }
  | { type: 'SET_FULFILLMENT'; fulfillment: 'pickup' | 'delivery' }
  | { type: 'ADD_TO_CART'; item: Omit<CartItem, 'lineId'> }
  | { type: 'UPDATE_CART_QTY'; lineId: string; delta: number }
  | { type: 'REMOVE_FROM_CART'; lineId: string }
  | { type: 'CLEAR_CART' }
  | { type: 'APPLY_PROMO'; code: string }
  | { type: 'REMOVE_PROMO' }
  | {
      type: 'PLACE_ORDER';
      customerName: string;
      customerPhone: string;
      deliveryAddress?: string;
      timestamp?: string;
    }
  | { type: 'ADVANCE_ORDER_STAGE'; orderId: string; timestamp?: string }
  | { type: 'REORDER'; orderId: string }
  | {
      type: 'PUSH_NOTIFICATION';
      title: string;
      body: string;
      kind: AppNotification['kind'];
      timestamp?: string;
    }
  | { type: 'MARK_NOTIFICATION_READ'; id: string }
  | { type: 'DISMISS_NOTIFICATION'; id: string }
  | { type: 'SET_COORDINATES'; coordinates: GeoCoordinates }
  | { type: 'ADD_GALLERY_PHOTO'; photo: GalleryPhoto }
  | { type: 'DELETE_GALLERY_PHOTO'; id: string }
  | { type: 'TAG_PHOTO_TO_ORDER'; photoId: string; orderId: string }
  | { type: 'RECORD_RUNTIME_ERROR'; error: RuntimeErrorEntry }
  | { type: 'CLEAR_RUNTIME_ERRORS' }
  | { type: 'UNDO_STATE' }
  | { type: 'REDO_STATE' }
  | { type: 'CLEAR_ACTION_LOG' };

export function createInitialDomainState(): AppDomainState {
  return {
    activeTab: 'menu',
    selectedCategory: 'all',
    searchQuery: '',
    selectedStoreId: STORE_LOCATIONS[0].id,
    fulfillment: 'pickup',
    cart: [],
    promoCode: null,
    orders: INITIAL_ORDERS,
    notifications: [
      {
        id: 'notif-seed-1',
        title: 'Order #RC-408 in preparation',
        body: 'Barista is steaming oat milk at Embarcadero Window B.',
        createdAt: '2026-12-01T09:14:00.000Z',
        read: true,
        kind: 'order',
      },
    ],
    coordinates: null,
    gallery: [],
    runtimeErrors: [],
  };
}

export function createInitialStoreState(): TimeTravelStoreState {
  return {
    past: [],
    present: createInitialDomainState(),
    future: [],
    actionLog: [
      {
        seq: 0,
        type: 'INIT_STORE',
        summary: 'Initialized Roast & Crumb store with seed order #RC-408',
        timestamp: '2026-12-01T09:14:00.000Z',
        snapshotIndex: 0,
      },
    ],
    seqCounter: 1,
  };
}

export function selectCartSubtotal(state: AppDomainState): number {
  return Number(
    state.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)
  );
}

export function selectCartDiscount(state: AppDomainState): number {
  if (!state.promoCode) return 0;
  const rate = PROMO_CODES[state.promoCode] ?? 0;
  const subtotal = selectCartSubtotal(state);
  return Number((subtotal * rate).toFixed(2));
}

export function selectCartTax(state: AppDomainState): number {
  const taxable = Math.max(0, selectCartSubtotal(state) - selectCartDiscount(state));
  return Number((taxable * TAX_RATE).toFixed(2));
}

export function selectCartTotal(state: AppDomainState): number {
  const subtotal = selectCartSubtotal(state);
  const discount = selectCartDiscount(state);
  const tax = selectCartTax(state);
  return Number((subtotal - discount + tax).toFixed(2));
}

export function selectCartItemCount(state: AppDomainState): number {
  return state.cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function selectFilteredMenu(state: AppDomainState): MenuItem[] {
  const q = state.searchQuery.trim().toLowerCase();
  return MENU_ITEMS.filter((item) => {
    const matchesCategory =
      state.selectedCategory === 'all' || item.category === state.selectedCategory;
    const matchesQuery =
      q.length === 0 ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.categoryLabel.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });
}

export function selectUnreadNotificationsCount(state: AppDomainState): number {
  return state.notifications.filter((n) => !n.read).length;
}

const STAGE_SEQUENCE: OrderStage[] = ['confirmed', 'preparing', 'ready', 'completed'];

function nextStage(stage: OrderStage): OrderStage {
  const idx = STAGE_SEQUENCE.indexOf(stage);
  if (idx === -1 || idx === STAGE_SEQUENCE.length - 1) return 'completed';
  return STAGE_SEQUENCE[idx + 1];
}

function summarizeAction(action: AppAction): string {
  switch (action.type) {
    case 'SET_TAB':
      return `Navigated to ${action.tab} view`;
    case 'SET_CATEGORY':
      return `Filtered menu to ${action.category}`;
    case 'SET_SEARCH':
      return action.query ? `Searched menu for "${action.query}"` : 'Cleared menu search';
    case 'SELECT_STORE':
      return `Selected store ${action.storeId}`;
    case 'SET_FULFILLMENT':
      return `Switched fulfillment to ${action.fulfillment}`;
    case 'ADD_TO_CART':
      return `Added ${action.item.quantity}x ${action.item.name}`;
    case 'UPDATE_CART_QTY':
      return `Adjusted cart item quantity (${action.delta > 0 ? '+1' : '-1'})`;
    case 'REMOVE_FROM_CART':
      return 'Removed item from cart';
    case 'CLEAR_CART':
      return 'Cleared shopping bag';
    case 'APPLY_PROMO':
      return `Applied promo code ${action.code.trim().toUpperCase()}`;
    case 'REMOVE_PROMO':
      return 'Removed promo code';
    case 'PLACE_ORDER':
      return `Placed ${action.customerName}'s order`;
    case 'ADVANCE_ORDER_STAGE':
      return `Advanced order ${action.orderId} stage`;
    case 'REORDER':
      return `Loaded items from order ${action.orderId} into bag`;
    case 'PUSH_NOTIFICATION':
      return `Dispatched notification: ${action.title}`;
    case 'MARK_NOTIFICATION_READ':
      return 'Marked notification as read';
    case 'DISMISS_NOTIFICATION':
      return 'Dismissed notification';
    case 'SET_COORDINATES':
      return `Updated coordinates (${action.coordinates.source})`;
    case 'ADD_GALLERY_PHOTO':
      return `Saved ${action.photo.source} photo (${action.photo.overlayMode})`;
    case 'DELETE_GALLERY_PHOTO':
      return 'Deleted gallery photo';
    case 'TAG_PHOTO_TO_ORDER':
      return `Attached photo to order ${action.orderId}`;
    case 'RECORD_RUNTIME_ERROR':
      return `Captured ${action.error.source}: ${action.error.message}`;
    case 'CLEAR_RUNTIME_ERRORS':
      return 'Cleared runtime error log';
    default:
      return 'State updated';
  }
}

function domainReducer(state: AppDomainState, action: AppAction, seq: number): AppDomainState {
  const nowIso = new Date().toISOString();

  switch (action.type) {
    case 'SET_TAB':
      return { ...state, activeTab: action.tab };

    case 'SET_CATEGORY':
      return { ...state, selectedCategory: action.category };

    case 'SET_SEARCH':
      return { ...state, searchQuery: action.query };

    case 'SELECT_STORE':
      return { ...state, selectedStoreId: action.storeId };

    case 'SET_FULFILLMENT':
      return { ...state, fulfillment: action.fulfillment };

    case 'ADD_TO_CART': {
      const existingIndex = state.cart.findIndex(
        (line) =>
          line.menuItemId === action.item.menuItemId &&
          line.variantLabel === action.item.variantLabel &&
          line.notes === action.item.notes &&
          line.addonLabels.join('|') === action.item.addonLabels.join('|')
      );

      if (existingIndex >= 0) {
        const updated = state.cart.map((line, idx) =>
          idx === existingIndex
            ? { ...line, quantity: line.quantity + action.item.quantity }
            : line
        );
        return { ...state, cart: updated };
      }

      const newLine: CartItem = {
        ...action.item,
        lineId: `line-${seq}-${action.item.menuItemId}`,
      };
      return { ...state, cart: [...state.cart, newLine] };
    }

    case 'UPDATE_CART_QTY': {
      const updated = state.cart
        .map((line) =>
          line.lineId === action.lineId
            ? { ...line, quantity: line.quantity + action.delta }
            : line
        )
        .filter((line) => line.quantity > 0);
      return { ...state, cart: updated };
    }

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter((line) => line.lineId !== action.lineId),
      };

    case 'CLEAR_CART':
      return { ...state, cart: [], promoCode: null };

    case 'APPLY_PROMO': {
      const normalized = action.code.trim().toUpperCase();
      if (!(normalized in PROMO_CODES)) {
        return state;
      }
      return { ...state, promoCode: normalized };
    }

    case 'REMOVE_PROMO':
      return { ...state, promoCode: null };

    case 'PLACE_ORDER': {
      if (state.cart.length === 0) return state;
      const store =
        STORE_LOCATIONS.find((s) => s.id === state.selectedStoreId) ?? STORE_LOCATIONS[0];
      const orderId = `RC-${409 + state.orders.length}`;
      const createdAt = action.timestamp ?? nowIso;
      const subtotal = selectCartSubtotal(state);
      const discount = selectCartDiscount(state);
      const tax = selectCartTax(state);
      const total = selectCartTotal(state);

      const newOrder: OrderRecord = {
        id: orderId,
        createdAt,
        customerName: action.customerName.trim(),
        customerPhone: action.customerPhone.trim(),
        fulfillment: state.fulfillment,
        storeId: store.id,
        storeName: store.name,
        items: state.cart,
        subtotal,
        discount,
        tax,
        total,
        stage: 'confirmed',
        deliveryAddress: action.deliveryAddress?.trim() || undefined,
        attachedPhotoIds: [],
      };

      const notif: AppNotification = {
        id: `notif-${seq}`,
        title: `Order #${orderId} confirmed`,
        body:
          state.fulfillment === 'pickup'
            ? `Preparing for pickup at ${store.name} (${store.pickupCounter}).`
            : `Courier assigned from ${store.name}.`,
        createdAt,
        read: false,
        kind: 'order',
      };

      return {
        ...state,
        cart: [],
        promoCode: null,
        activeTab: 'orders',
        orders: [newOrder, ...state.orders],
        notifications: [notif, ...state.notifications],
      };
    }

    case 'ADVANCE_ORDER_STAGE': {
      const targetOrder = state.orders.find((o) => o.id === action.orderId);
      if (!targetOrder) return state;
      const updatedStage = nextStage(targetOrder.stage);
      const timestamp = action.timestamp ?? nowIso;

      const stageMessages: Record<OrderStage, string> = {
        confirmed: 'Order received by kitchen.',
        preparing: 'Barista and kitchen are preparing your items.',
        ready: `Ready at ${targetOrder.storeName}!`,
        completed: 'Order marked picked up. Enjoy!',
      };

      const notif: AppNotification = {
        id: `notif-${seq}`,
        title: `Order #${targetOrder.id}: ${updatedStage.toUpperCase()}`,
        body: stageMessages[updatedStage],
        createdAt: timestamp,
        read: false,
        kind: 'order',
      };

      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.orderId ? { ...o, stage: updatedStage } : o
        ),
        notifications: [notif, ...state.notifications],
      };
    }

    case 'REORDER': {
      const targetOrder = state.orders.find((o) => o.id === action.orderId);
      if (!targetOrder) return state;
      const clonedItems = targetOrder.items.map((item, idx) => ({
        ...item,
        lineId: `reorder-${seq}-${idx}-${item.menuItemId}`,
      }));
      return {
        ...state,
        cart: [...state.cart, ...clonedItems],
        selectedStoreId: targetOrder.storeId,
        fulfillment: targetOrder.fulfillment,
      };
    }

    case 'PUSH_NOTIFICATION': {
      const notif: AppNotification = {
        id: `notif-${seq}`,
        title: action.title,
        body: action.body,
        createdAt: action.timestamp ?? nowIso,
        read: false,
        kind: action.kind,
      };
      return {
        ...state,
        notifications: [notif, ...state.notifications],
      };
    }

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.id ? { ...n, read: true } : n
        ),
      };

    case 'DISMISS_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.id),
      };

    case 'SET_COORDINATES':
      return { ...state, coordinates: action.coordinates };

    case 'ADD_GALLERY_PHOTO':
      return { ...state, gallery: [action.photo, ...state.gallery] };

    case 'DELETE_GALLERY_PHOTO':
      return {
        ...state,
        gallery: state.gallery.filter((p) => p.id !== action.id),
        orders: state.orders.map((o) => ({
          ...o,
          attachedPhotoIds: o.attachedPhotoIds.filter((pid) => pid !== action.id),
        })),
      };

    case 'TAG_PHOTO_TO_ORDER':
      return {
        ...state,
        gallery: state.gallery.map((p) =>
          p.id === action.photoId ? { ...p, orderId: action.orderId } : p
        ),
        orders: state.orders.map((o) =>
          o.id === action.orderId && !o.attachedPhotoIds.includes(action.photoId)
            ? { ...o, attachedPhotoIds: [...o.attachedPhotoIds, action.photoId] }
            : o
        ),
      };

    case 'RECORD_RUNTIME_ERROR':
      return {
        ...state,
        runtimeErrors: [action.error, ...state.runtimeErrors].slice(0, 25),
      };

    case 'CLEAR_RUNTIME_ERRORS':
      return { ...state, runtimeErrors: [] };

    default:
      return state;
  }
}

const MAX_HISTORY = 30;

export function timeTravelReducer(
  state: TimeTravelStoreState,
  action: AppAction
): TimeTravelStoreState {
  if (action.type === 'UNDO_STATE') {
    if (state.past.length === 0) return state;
    const rawPrevious = state.past[state.past.length - 1];
    const previous =
      state.present.activeTab === 'engineering'
        ? { ...rawPrevious, activeTab: 'engineering' as const }
        : rawPrevious;
    const newPast = state.past.slice(0, -1);
    return {
      ...state,
      past: newPast,
      present: previous,
      future: [state.present, ...state.future].slice(0, MAX_HISTORY),
      actionLog: [
        {
          seq: state.seqCounter,
          type: 'UNDO_STATE',
          summary: 'Time-traveled backward 1 state frame',
          timestamp: new Date().toISOString(),
          snapshotIndex: newPast.length,
        },
        ...state.actionLog,
      ].slice(0, 60),
      seqCounter: state.seqCounter + 1,
    };
  }

  if (action.type === 'REDO_STATE') {
    if (state.future.length === 0) return state;
    const rawNext = state.future[0];
    const next =
      state.present.activeTab === 'engineering'
        ? { ...rawNext, activeTab: 'engineering' as const }
        : rawNext;
    const newFuture = state.future.slice(1);
    const newPast = [...state.past, state.present].slice(-MAX_HISTORY);
    return {
      ...state,
      past: newPast,
      present: next,
      future: newFuture,
      actionLog: [
        {
          seq: state.seqCounter,
          type: 'REDO_STATE',
          summary: 'Time-traveled forward 1 state frame',
          timestamp: new Date().toISOString(),
          snapshotIndex: newPast.length,
        },
        ...state.actionLog,
      ].slice(0, 60),
      seqCounter: state.seqCounter + 1,
    };
  }

  if (action.type === 'CLEAR_ACTION_LOG') {
    return {
      ...state,
      actionLog: [],
    };
  }

  const nextPresent = domainReducer(state.present, action, state.seqCounter);
  if (nextPresent === state.present) {
    return state;
  }

  const nextPast = [...state.past, state.present].slice(-MAX_HISTORY);
  const logEntry: ActionLogEntry = {
    seq: state.seqCounter,
    type: action.type,
    summary: summarizeAction(action),
    timestamp: new Date().toISOString(),
    snapshotIndex: nextPast.length,
  };

  return {
    past: nextPast,
    present: nextPresent,
    future: [],
    actionLog: [logEntry, ...state.actionLog].slice(0, 60),
    seqCounter: state.seqCounter + 1,
  };
}
