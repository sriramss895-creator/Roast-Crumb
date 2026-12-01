import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { CartItem, MenuItem } from '../domain/types';

interface ItemDetailModalProps {
  item: MenuItem;
  onClose: () => void;
  onAddToCart: (item: Omit<CartItem, 'lineId'>) => void;
}

export function ItemDetailModal({ item, onClose, onAddToCart }: ItemDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(item.variants[0]?.id ?? '');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const activeVariant =
    item.variants.find((v) => v.id === selectedVariantId) ?? item.variants[0];
  const activeAddons = item.addons.filter((a) => selectedAddonIds.includes(a.id));

  const unitPrice = Number(
    (
      item.basePrice +
      (activeVariant?.priceDelta ?? 0) +
      activeAddons.reduce((sum, a) => sum + a.price, 0)
    ).toFixed(2)
  );
  const lineTotal = (unitPrice * quantity).toFixed(2);

  function toggleAddon(addonId: string) {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  }

  function handleSubmit() {
    onAddToCart({
      menuItemId: item.id,
      name: item.name,
      imageUrl: item.imageUrl,
      variantLabel: activeVariant?.label ?? 'Standard',
      addonLabels: activeAddons.map((a) => a.label),
      notes: notes.trim(),
      unitPrice,
      quantity,
    });
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#E4E7E4] sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#555D57]">
              {item.categoryLabel} · {item.calories} kcal · {item.prepMinutes} min prep
            </p>
            <h2 id="item-modal-title" className="mt-1 font-display text-2xl font-semibold text-[#141715]">
              {item.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization dialog"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E4E7E4] text-[#555D57] hover:bg-[#EFF2EF] hover:text-[#141715]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#555D57]">{item.description}</p>

        {/* Variants */}
        {item.variants.length > 0 && (
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#555D57]">
              Preparation / Size
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {item.variants.map((variant) => {
                const selected = variant.id === selectedVariantId;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                      selected
                        ? 'border-[#1B4D3E] bg-[#EFF2EF] font-semibold text-[#141715]'
                        : 'border-[#E4E7E4] bg-white text-[#555D57] hover:text-[#141715]'
                    }`}
                  >
                    <span>{variant.label}</span>
                    <span className="font-mono text-xs tabular-nums">
                      {variant.priceDelta > 0 ? `+$${variant.priceDelta.toFixed(2)}` : 'Included'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Addons */}
        {item.addons.length > 0 && (
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#555D57]">
              Optional Additions
            </p>
            <div className="mt-2 space-y-2">
              {item.addons.map((addon) => {
                const checked = selectedAddonIds.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                      checked
                        ? 'border-[#1B4D3E] bg-[#EFF2EF] text-[#141715]'
                        : 'border-[#E4E7E4] bg-white text-[#555D57]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="h-4 w-4 accent-[#1B4D3E]"
                      />
                      <span className="font-medium text-[#141715]">{addon.label}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums">
                      +${addon.price.toFixed(2)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Notes */}
        <div className="mt-6">
          <label htmlFor="item-notes" className="block text-xs font-semibold uppercase tracking-wider text-[#555D57]">
            Kitchen / Barista Notes
          </label>
          <input
            id="item-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Extra hot, light ice, cut in half"
            className="mt-2 min-h-[44px] w-full rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3.5 text-sm text-[#141715] focus:border-[#1B4D3E] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Footer Action */}
        <div className="mt-6 flex items-center gap-3 border-t border-[#E4E7E4] pt-5">
          <div className="flex items-center rounded-xl border border-[#E4E7E4] bg-[#F7F8F7]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-11 w-11 items-center justify-center text-[#141715] hover:bg-[#EFF2EF] rounded-l-xl"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="flex h-11 w-11 items-center justify-center text-[#141715] hover:bg-[#EFF2EF] rounded-r-xl"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="flex min-h-[44px] flex-1 items-center justify-between rounded-xl bg-[#1B4D3E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#143B2F]"
          >
            <span>Add to Bag</span>
            <span className="font-mono tabular-nums">${lineTotal}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
