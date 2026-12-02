import { RotateCcw } from 'lucide-react';

export type AppView = 'chat' | 'menu' | 'testlab';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onClearChat: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string; mobileLabel: string }> = [
  { id: 'chat', label: 'Chat Assistant', mobileLabel: 'Chat' },
  { id: 'menu', label: 'Cake Menu', mobileLabel: 'Menu' },
  { id: 'testlab', label: 'Test Lab', mobileLabel: 'Test Lab' },
];

export function Header({ activeView, onSelectView, onClearChat }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#EAD8D0] bg-[#FFF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-8 sm:px-6">
        <a
          href="#chat"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('chat');
          }}
          className="font-display text-xl font-bold tracking-tight text-[#3B2621] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B63B5B]"
        >
          CakeSis
        </a>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-4 sm:gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B63B5B] cursor-pointer ${
                  isActive
                    ? 'text-[#B63B5B]'
                    : 'text-[#6D524A] hover:text-[#3B2621]'
                }`}
              >
                <span className="sm:hidden">{item.mobileLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#B63B5B]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onClearChat}
            aria-label="Clear Chat"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2C9C0] bg-white px-3 py-2 text-xs font-semibold text-[#3B2621] transition-colors duration-150 hover:border-[#C94A6A] hover:bg-[#FCECEF] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B63B5B] cursor-pointer sm:px-3.5 sm:gap-2"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#B63B5B]" aria-hidden="true" />
            <span className="sm:hidden">Clear</span>
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        </div>
      </div>
    </header>
  );
}
