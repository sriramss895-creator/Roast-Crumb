import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, StoreLocation } from '../domain/types';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  fulfillment: 'pickup' | 'delivery';
  activeStore: StoreLocation;
  promoCode: string | null;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  onClose: () => void;
  onUpdateQty: (lineId: string, delta: number) => void;
  onRemoveItem: (lineId: string) => void;
  onSetFulfillment: (mode: 'pickup' | 'delivery') => void;
  onApplyPromo: (code: string) => void;
  onRemovePromo: () => void;
  onPlaceOrder: (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress?: string;
  }) => void;
}

export function CartDrawer({
  isOpen,
  cart,
  fulfillment,
  activeStore,
  promoCode,
  subtotal,
  discount,
  tax,
  total,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onSetFulfillment,
  onApplyPromo,
  onRemovePromo,
  onPlaceOrder,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [formError, setFormError] = useState('');

  if (!isOpen) return null;

  function handleApplyPromo(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (cleaned !== 'MORNING15' && cleaned !== 'ROAST10') {
      setPromoError('Try MORNING15 (15% off) or ROAST10 (10% off).');
      return;
    }
    setPromoError('');
    onApplyPromo(cleaned);
    setPromoInput('');
  }

  function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    if (customerName.trim().length < 2) {
      setFormError('Please enter your name for pickup or courier handoff.');
      return;
    }
    if (customerPhone.trim().length < 7) {
      setFormError('Please enter a valid phone number for order alerts.');
      return;
    }
    if (fulfillment === 'delivery' && deliveryAddress.trim().length < 5) {
      setFormError('Please enter a street address for local courier delivery.');
      return;
    }

    setFormError('');
    onPlaceOrder({
      customerName,
      customerPhone,
      deliveryAddress: fulfillment === 'delivery' ? deliveryAddress : undefined,
    });
    setCustomerName('');
    setCustomerPhone('');
    setDeliveryAddress('');
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E4E7E4] px-6 py-4">
          <div>
            <h2 id="cart-drawer-title" className="font-display text-xl font-semibold text-[#141715]">
              Your Bag
            </h2>
            <p className="text-xs text-[#555D57]">{activeStore.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E4E7E4] text-[#555D57] hover:bg-[#EFF2EF] hover:text-[#141715]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Fulfillment Segmented Control */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#EFF2EF] p-1">
            <button
              type="button"
              onClick={() => onSetFulfillment('pickup')}
              className={`min-h-[40px] rounded-lg text-xs font-medium transition-colors ${
                fulfillment === 'pickup'
                  ? 'bg-white text-[#141715] shadow-xs'
                  : 'text-[#555D57] hover:text-[#141715]'
              }`}
            >
              Store Pickup
            </button>
            <button
              type="button"
              onClick={() => onSetFulfillment('delivery')}
              className={`min-h-[40px] rounded-lg text-xs font-medium transition-colors ${
                fulfillment === 'delivery'
                  ? 'bg-white text-[#141715] shadow-xs'
                  : 'text-[#555D57] hover:text-[#141715]'
              }`}
            >
              Courier Delivery
            </button>
          </div>

          {cart.length === 0 ? (
            <div className="mt-12 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#555D57]/50" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-semibold text-[#141715]">
                Your bag is empty
              </p>
              <p className="mt-1 text-sm text-[#555D57]">
                Add coffee, viennoiserie, or bowls from the daily menu to begin checkout.
              </p>
            </div>
          ) : (
            <>
              <ul className="mt-5 divide-y divide-[#E4E7E4]">
                {cart.map((line) => (
                  <li key={line.lineId} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#141715]">{line.name}</p>
                        <p className="mt-0.5 text-xs text-[#555D57]">
                          {line.variantLabel}
                          {line.addonLabels.length > 0 ? ` · ${line.addonLabels.join(', ')}` : ''}
                        </p>
                        {line.notes && (
                          <p className="mt-1 text-xs italic text-[#555D57]">Note: {line.notes}</p>
                        )}
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#141715] tabular-nums">
                        ${(line.unitPrice * line.quantity).toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-[#E4E7E4] bg-[#F7F8F7]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(line.lineId, -1)}
                          aria-label={`Decrease quantity of ${line.name}`}
                          className="flex h-10 w-10 items-center justify-center text-[#141715] hover:bg-[#EFF2EF]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(line.lineId, 1)}
                          aria-label={`Increase quantity of ${line.name}`}
                          className="flex h-10 w-10 items-center justify-center text-[#141715] hover:bg-[#EFF2EF]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(line.lineId)}
                        aria-label={`Remove ${line.name} from bag`}
                        className="inline-flex min-h-[40px] items-center gap-1 px-2 text-xs text-[#A62626] hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} className="mt-4 border-t border-[#E4E7E4] pt-4">
                <label htmlFor="promo-input" className="text-xs font-medium text-[#555D57]">
                  Promo code (try MORNING15)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="MORNING15"
                    className="min-h-[44px] flex-1 rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3 font-mono text-xs uppercase text-[#141715] focus:border-[#1B4D3E] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-xl border border-[#E4E7E4] bg-white px-4 text-xs font-medium text-[#141715] hover:bg-[#EFF2EF]"
                  >
                    Apply
                  </button>
                </div>
                {promoError && <p className="mt-1.5 text-xs text-[#A62626]">{promoError}</p>}
                {promoCode && (
                  <div className="mt-2 flex items-center justify-between text-xs text-[#1B4D3E]">
                    <span className="font-mono font-medium">{promoCode} active</span>
                    <button type="button" onClick={onRemovePromo} className="underline">
                      Remove
                    </button>
                  </div>
                )}
              </form>

              {/* Totals */}
              <div className="mt-5 space-y-2 border-t border-[#E4E7E4] pt-4 text-sm">
                <div className="flex justify-between text-[#555D57]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#1B4D3E]">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums">-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#555D57]">
                  <span>Estimated Tax (8.5%)</span>
                  <span className="font-mono tabular-nums">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-[#E4E7E4] pt-2 text-base font-semibold text-[#141715]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout Form */}
              <form id="checkout-form" onSubmit={handleCheckout} className="mt-6 space-y-3 border-t border-[#E4E7E4] pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#555D57]">
                  Customer Details
                </p>
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-[#555D57]">
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Jordan Taylor"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3 text-sm text-[#141715] focus:border-[#1B4D3E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#555D57]">
                    Mobile Number (for pickup alerts)
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="(415) 555-0148"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3 text-sm text-[#141715] focus:border-[#1B4D3E] focus:bg-white focus:outline-none"
                  />
                </div>
                {fulfillment === 'delivery' && (
                  <div>
                    <label htmlFor="checkout-address" className="block text-xs font-medium text-[#555D57]">
                      Delivery Street Address
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="450 Sutter St, Apt 4B"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3 text-sm text-[#141715] focus:border-[#1B4D3E] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}

                {formError && (
                  <p role="alert" className="text-xs font-medium text-[#A62626]">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-2 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#1B4D3E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#143B2F]"
                >
                  Place {fulfillment === 'pickup' ? 'Pickup' : 'Delivery'} Order · ${total.toFixed(2)}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
