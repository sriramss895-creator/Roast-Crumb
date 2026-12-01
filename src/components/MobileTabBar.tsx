import { Camera, Coffee, Compass, Cpu, ReceiptText } from 'lucide-react';
import type { AppTab } from '../domain/types';

interface MobileTabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  unreadNotifications: number;
}

const MOBILE_TABS: {
  id: AppTab;
  label: string;
  Icon: typeof Coffee;
}[] = [
  { id: 'menu', label: 'Menu', Icon: Coffee },
  { id: 'locations', label: 'Locate', Icon: Compass },
  { id: 'capture', label: 'Camera', Icon: Camera },
  { id: 'orders', label: 'Orders', Icon: ReceiptText },
  { id: 'engineering', label: 'Lab', Icon: Cpu },
];

export function MobileTabBar({
  activeTab,
  onSelectTab,
  unreadNotifications,
}: MobileTabBarProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-[#E4E7E4] bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-full grid-cols-5 items-center">
        {MOBILE_TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1B4D3E] ${
                isActive ? 'text-[#1B4D3E]' : 'text-[#555D57]'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
              <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                {label}
              </span>
              {id === 'orders' && unreadNotifications > 0 && (
                <span className="sr-only">{unreadNotifications} unread notifications</span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
