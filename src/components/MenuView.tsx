import { useState } from 'react';
import { Coffee, MapPin, Plus, Search } from 'lucide-react';
import { HERO_IMAGE_URL } from '../domain/data';
import type { MenuCategory, MenuItem, StoreLocation } from '../domain/types';

interface MenuViewProps {
  items: MenuItem[];
  selectedCategory: MenuCategory;
  searchQuery: string;
  activeStore: StoreLocation;
  fulfillment: 'pickup' | 'delivery';
  onSelectCategory: (category: MenuCategory) => void;
  onSearchChange: (query: string) => void;
  onOpenItem: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  onNavigateLocations: () => void;
}

const CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'all', label: 'All Items' },
  { id: 'coffee', label: 'Coffee & Matcha' },
  { id: 'pastry', label: 'Viennoiserie' },
  { id: 'kitchen', label: 'Kitchen & Bowls' },
];

export function MenuView({
  items,
  selectedCategory,
  searchQuery,
  activeStore,
  fulfillment,
  onSelectCategory,
  onSearchChange,
  onOpenItem,
  onQuickAdd,
  onNavigateLocations,
}: MenuViewProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      {/* Editorial Storefront Hero */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col justify-between rounded-3xl border border-[#E4E7E4] bg-white p-6 sm:p-8 lg:col-span-5">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#555D57]">
              San Francisco Roastery &amp; Levain Bakery
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#141715] sm:text-4xl [text-wrap:balance]">
              Morning pours and naturally leavened pastry, timed to your arrival.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#555D57] sm:text-base">
              Order ahead for express window pickup or local bike courier. Customize espresso
              extractions, check live GPS store distance, and stamp pickup photos at the counter.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2.5">
            <a
              href="#menu-catalog"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1B4D3E] px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
            >
              Explore Menu
            </a>
            <button
              type="button"
              onClick={onNavigateLocations}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3.5 py-2.5 text-sm font-medium text-[#141715] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFF2EF]"
            >
              <MapPin className="h-4 w-4 shrink-0 text-[#1B4D3E]" aria-hidden="true" />
              <span className="max-w-[180px] truncate">{activeStore.neighborhood}</span>
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-[#E4E7E4] bg-[#EFF2EF] lg:col-span-7">
          {!failedImages['hero'] ? (
            <img
              src={HERO_IMAGE_URL}
              alt="Artisanal croissants, sourdough pastries, and pour-over coffee on a limestone counter"
              referrerPolicy="no-referrer"
              onError={() => setFailedImages((prev) => ({ ...prev, hero: true }))}
              className="aspect-video w-full object-cover lg:h-full"
            />
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center bg-[#EFF2EF] p-8 text-center lg:h-full">
              <Coffee className="h-10 w-10 text-[#1B4D3E]" aria-hidden="true" />
              <p className="mt-3 font-display text-xl font-semibold text-[#141715]">
                Roast &amp; Crumb Counter
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Store & Fulfillment Strip */}
      <section
        aria-label="Active pickup location summary"
        className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-[#E4E7E4] bg-white p-4 sm:grid-cols-4 sm:p-5"
      >
        <div>
          <p className="text-xs text-[#555D57]">Fulfillment</p>
          <p className="mt-1 text-sm font-semibold text-[#141715] capitalize">{fulfillment}</p>
        </div>
        <div>
          <p className="text-xs text-[#555D57]">Kitchen</p>
          <p className="mt-1 truncate text-sm font-semibold text-[#141715]">{activeStore.name}</p>
        </div>
        <div>
          <p className="text-xs text-[#555D57]">Pickup Spot</p>
          <p className="mt-1 truncate text-sm font-semibold text-[#141715]">
            {activeStore.pickupCounter}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#555D57]">Kitchen Queue</p>
          <p className="mt-1 font-mono text-sm font-semibold text-[#1B4D3E] tabular-nums">
            ~{activeStore.prepLoadMinutes} min
          </p>
        </div>
      </section>

      {/* Menu Catalog Filter Bar */}
      <section id="menu-catalog" className="mt-10">
        <div className="flex flex-col gap-4 border-b border-[#E4E7E4] pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#141715]">Daily Menu</h2>
            <p className="mt-1 text-sm text-[#555D57]">
              Select any item to customize milk, warmth, or kitchen additions.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555D57]"
                aria-hidden="true"
              />
              <label htmlFor="menu-search" className="sr-only">
                Search menu items
              </label>
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search espresso, fig, matcha..."
                className="min-h-[44px] w-full rounded-xl border border-[#E4E7E4] bg-white pl-9 pr-4 text-sm text-[#141715] placeholder:text-[#555D57]/70 focus:border-[#1B4D3E] focus:outline-none sm:w-64"
              />
            </div>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Menu categories"
          className="mt-4 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.id)}
                className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E] ${
                  active
                    ? 'bg-[#141715] text-white'
                    : 'border border-[#E4E7E4] bg-white text-[#555D57] hover:text-[#141715]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E4E7E4] bg-white p-10 text-center">
            <p className="font-display text-lg font-semibold text-[#141715]">
              No matching menu items
            </p>
            <p className="mt-1 text-sm text-[#555D57]">
              Clear your search filter or switch categories to view all daily offerings.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onSearchChange('');
              }}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#1B4D3E] px-4 py-2 text-sm font-medium text-white hover:bg-[#143B2F]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const showFallback = !item.imageUrl || failedImages[item.id];
              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E7E4] bg-white transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onOpenItem(item)}
                    className="block w-full text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1B4D3E]"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFF2EF]">
                      {!showFallback ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col justify-between bg-[#141715] p-6 text-white">
                          <span className="text-xs tracking-wide text-[#D4DCD7]">
                            {item.categoryLabel}
                          </span>
                          <div>
                            <p className="font-display text-2xl font-medium leading-snug">
                              {item.name}
                            </p>
                            <p className="mt-2 font-mono text-xs text-[#A3B1A8]">
                              Kenya Nyeri · Costa Rica Honey
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#555D57]">
                        <span>{item.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{item.prepMinutes} min prep</span>
                        {item.highlight && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.highlight}</span>
                          </>
                        )}
                      </div>

                      <div className="mt-2 flex items-baseline justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenItem(item)}
                          className="text-left text-base font-semibold text-[#141715] hover:text-[#1B4D3E]"
                        >
                          {item.name}
                        </button>
                        <span className="font-mono text-sm font-semibold text-[#141715] tabular-nums shrink-0">
                          ${item.basePrice.toFixed(2)}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm text-[#555D57]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2 pt-4 border-t border-[#EFF2EF]">
                      <button
                        type="button"
                        onClick={() => onOpenItem(item)}
                        className="min-h-[44px] flex-1 rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3 py-2 text-xs font-medium text-[#141715] transition-colors hover:bg-[#EFF2EF]"
                      >
                        Customize
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(item)}
                        aria-label={`Quick add ${item.name} to bag`}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#1B4D3E] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#143B2F]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
