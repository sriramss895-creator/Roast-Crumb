import { useEffect, useReducer, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CaptureView } from './components/CaptureView';
import { EngineeringLabView } from './components/EngineeringLabView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ItemDetailModal } from './components/ItemDetailModal';
import { LocationsView } from './components/LocationsView';
import { MenuView } from './components/MenuView';
import { MobileTabBar } from './components/MobileTabBar';
import { NotificationStack } from './components/NotificationStack';
import { OrdersView } from './components/OrdersView';
import { TopBar } from './components/TopBar';
import { STORE_LOCATIONS } from './domain/data';
import {
  createInitialStoreState,
  selectCartDiscount,
  selectCartItemCount,
  selectCartSubtotal,
  selectCartTax,
  selectCartTotal,
  selectFilteredMenu,
  selectUnreadNotificationsCount,
  timeTravelReducer,
} from './domain/store';
import type { MenuItem } from './domain/types';
import { triggerNativeNotification } from './utils/notifications';

export default function App() {
  const [store, dispatch] = useReducer(timeTravelReducer, undefined, createInitialStoreState);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const state = store.present;
  const activeStore =
    STORE_LOCATIONS.find((s) => s.id === state.selectedStoreId) ?? STORE_LOCATIONS[0];
  const filteredMenu = selectFilteredMenu(state);
  const cartCount = selectCartItemCount(state);
  const subtotal = selectCartSubtotal(state);
  const discount = selectCartDiscount(state);
  const tax = selectCartTax(state);
  const total = selectCartTotal(state);
  const unreadCount = selectUnreadNotificationsCount(state);

  // Global browser error & unhandled rejection listeners
  useEffect(() => {
    const handleWindowError = (event: ErrorEvent) => {
      dispatch({
        type: 'RECORD_RUNTIME_ERROR',
        error: {
          id: `win-err-${Date.now()}`,
          source: 'window-error',
          message: event.message || 'Uncaught window error',
          detail: `${event.filename || 'inline'}:${event.lineno}:${event.colno}`,
          timestamp: new Date().toISOString(),
        },
      });
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      const reason =
        event.reason instanceof Error
          ? event.reason.message
          : String(event.reason ?? 'Unhandled promise rejection');
      dispatch({
        type: 'RECORD_RUNTIME_ERROR',
        error: {
          id: `rej-err-${Date.now()}`,
          source: 'unhandled-rejection',
          message: reason,
          detail: 'Captured by global window unhandledrejection listener',
          timestamp: new Date().toISOString(),
        },
      });
    };

    window.addEventListener('error', handleWindowError);
    window.addEventListener('unhandledrejection', handleRejection);
    return () => {
      window.removeEventListener('error', handleWindowError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  function handleQuickAdd(item: MenuItem) {
    dispatch({
      type: 'ADD_TO_CART',
      item: {
        menuItemId: item.id,
        name: item.name,
        imageUrl: item.imageUrl,
        variantLabel: item.variants[0]?.label ?? 'Standard',
        addonLabels: [],
        notes: '',
        unitPrice: item.basePrice + (item.variants[0]?.priceDelta ?? 0),
        quantity: 1,
      },
    });
  }

  function handleAdvanceStage(orderId: string) {
    dispatch({ type: 'ADVANCE_ORDER_STAGE', orderId });
    triggerNativeNotification(
      `Order #${orderId} Updated`,
      'Check the Orders screen for your latest preparation stage.'
    );
  }

  function handlePlaceOrder(payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress?: string;
  }) {
    dispatch({
      type: 'PLACE_ORDER',
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      deliveryAddress: payload.deliveryAddress,
    });
    triggerNativeNotification(
      'Order Confirmed',
      `Your Roast & Crumb order for ${payload.customerName} is now in the queue.`
    );
  }

  return (
    <ErrorBoundary fallbackTitle="Application Shell Error">
      <div className="min-h-screen bg-[#F7F8F7] pb-20 text-[#141715] md:pb-10">
        <TopBar
          activeTab={state.activeTab}
          onSelectTab={(tab) => dispatch({ type: 'SET_TAB', tab })}
          cartCount={cartCount}
          cartTotal={total}
          onOpenCart={() => setCartOpen(true)}
        />

        <NotificationStack
          notifications={state.notifications}
          onDismiss={(id) => dispatch({ type: 'DISMISS_NOTIFICATION', id })}
          onMarkRead={(id) => dispatch({ type: 'MARK_NOTIFICATION_READ', id })}
        />

        <main>
          {state.activeTab === 'menu' && (
            <MenuView
              items={filteredMenu}
              selectedCategory={state.selectedCategory}
              searchQuery={state.searchQuery}
              activeStore={activeStore}
              fulfillment={state.fulfillment}
              onSelectCategory={(category) => dispatch({ type: 'SET_CATEGORY', category })}
              onSearchChange={(query) => dispatch({ type: 'SET_SEARCH', query })}
              onOpenItem={(item) => setSelectedItem(item)}
              onQuickAdd={handleQuickAdd}
              onNavigateLocations={() => dispatch({ type: 'SET_TAB', tab: 'locations' })}
            />
          )}

          {state.activeTab === 'locations' && (
            <LocationsView
              coordinates={state.coordinates}
              selectedStoreId={state.selectedStoreId}
              onSetCoordinates={(coordinates) =>
                dispatch({ type: 'SET_COORDINATES', coordinates })
              }
              onSelectStore={(storeId) => dispatch({ type: 'SELECT_STORE', storeId })}
            />
          )}

          {state.activeTab === 'capture' && (
            <CaptureView
              gallery={state.gallery}
              orders={state.orders}
              activeStore={activeStore}
              coordinates={state.coordinates}
              onAddPhoto={(photo) => dispatch({ type: 'ADD_GALLERY_PHOTO', photo })}
              onDeletePhoto={(id) => dispatch({ type: 'DELETE_GALLERY_PHOTO', id })}
              onTagPhotoToOrder={(photoId, orderId) =>
                dispatch({ type: 'TAG_PHOTO_TO_ORDER', photoId, orderId })
              }
            />
          )}

          {state.activeTab === 'orders' && (
            <OrdersView
              orders={state.orders}
              notifications={state.notifications}
              gallery={state.gallery}
              onAdvanceStage={handleAdvanceStage}
              onReorder={(orderId) => {
                dispatch({ type: 'REORDER', orderId });
                setCartOpen(true);
              }}
              onMarkNotificationRead={(id) => dispatch({ type: 'MARK_NOTIFICATION_READ', id })}
            />
          )}

          {state.activeTab === 'engineering' && (
            <EngineeringLabView
              store={store}
              onUndo={() => dispatch({ type: 'UNDO_STATE' })}
              onRedo={() => dispatch({ type: 'REDO_STATE' })}
              onClearLog={() => dispatch({ type: 'CLEAR_ACTION_LOG' })}
              onDispatchNotification={(title, body, kind) => {
                dispatch({ type: 'PUSH_NOTIFICATION', title, body, kind });
                triggerNativeNotification(title, body);
              }}
              onRecordError={(error) => dispatch({ type: 'RECORD_RUNTIME_ERROR', error })}
              onClearErrors={() => dispatch({ type: 'CLEAR_RUNTIME_ERRORS' })}
            />
          )}
        </main>

        <footer className="mx-auto mt-14 max-w-7xl border-t border-[#E4E7E4] px-4 py-8 text-xs text-[#555D57] sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-display text-sm font-medium text-[#141715]">Roast &amp; Crumb</p>
            <p>San Francisco Roastery · Mobile Web Architecture Prototype</p>
          </div>
        </footer>

        <MobileTabBar
          activeTab={state.activeTab}
          onSelectTab={(tab) => dispatch({ type: 'SET_TAB', tab })}
          unreadNotifications={unreadCount}
        />

        {selectedItem && (
          <ItemDetailModal
            item={selectedItem}
            onClose={() => setSelectedItem(null)}
            onAddToCart={(item) => dispatch({ type: 'ADD_TO_CART', item })}
          />
        )}

        <CartDrawer
          isOpen={cartOpen}
          cart={state.cart}
          fulfillment={state.fulfillment}
          activeStore={activeStore}
          promoCode={state.promoCode}
          subtotal={subtotal}
          discount={discount}
          tax={tax}
          total={total}
          onClose={() => setCartOpen(false)}
          onUpdateQty={(lineId, delta) => dispatch({ type: 'UPDATE_CART_QTY', lineId, delta })}
          onRemoveItem={(lineId) => dispatch({ type: 'REMOVE_FROM_CART', lineId })}
          onSetFulfillment={(fulfillment) => dispatch({ type: 'SET_FULFILLMENT', fulfillment })}
          onApplyPromo={(code) => dispatch({ type: 'APPLY_PROMO', code })}
          onRemovePromo={() => dispatch({ type: 'REMOVE_PROMO' })}
          onPlaceOrder={handlePlaceOrder}
        />
      </div>
    </ErrorBoundary>
  );
}
