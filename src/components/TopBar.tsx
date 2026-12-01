import { ShoppingBag } from 'lucide-react';
import type { AppTab } from '../domain/types';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'menu', label: 'Menu' },
  { id: 'locations', label: 'Locations' },
  { id: 'capture', label: 'Capture' },
  { id: 'orders', label: 'Orders' },
  { id: 'engineering', label: 'Lab' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  cartCount,
  cartTotal,
  onOpenCart,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-[52px] md:h-16 border-b border-[#E4E7E4] bg-[#F7F8F7]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSelectTab('menu')}
          className="font-display text-lg md:text-xl font-semibold tracking-tight text-[#141715] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4D3E]"
        >
          Roast &amp; Crumb
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4D3E] ${
                  isActive
                    ? 'text-[#141715] underline decoration-[#1B4D3E] decoration-2 underline-offset-8'
                    : 'text-[#555D57] hover:text-[#141715]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} items`}
            className="inline-flex min-h-[40px] md:min-h-[44px] items-center gap-2 rounded-xl bg-[#1B4D3E] px-4 py-2 text-xs md:text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono tabular-nums">
              {cartCount > 0 ? `(${cartCount}) · $${cartTotal.toFixed(2)}` : '(0)'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
