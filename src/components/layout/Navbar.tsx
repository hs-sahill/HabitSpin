import { ListChecks, Settings, Sparkles } from 'lucide-react';
import { useHabitSpin } from '../../context/HabitSpinContext';
import type { NavTab } from '../../types/habitspin';

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string; icon: typeof Sparkles }[] = [
  { id: 'spin', label: 'Spin', shortLabel: 'Spin', icon: Sparkles },
  { id: 'hobbies', label: 'My Hobbies', shortLabel: 'Hobbies', icon: ListChecks },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

export function Navbar() {
  const { activeTab, setActiveTab, enabledHobbies } = useHabitSpin();

  return (
    <>
      {/* Desktop & Tablet Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] backdrop-blur-xl bg-[var(--bg-primary)]/85">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('spin')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <span className="w-8 h-8 rounded-xl bg-[var(--gold-dim)] border border-[var(--gold-border)] flex items-center justify-center text-[var(--gold)] transition-transform group-hover:scale-105">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <span className="font-serif-display text-xl tracking-tight text-[var(--text-primary)] block leading-none">
                HabitSpin
              </span>
              <span className="text-[10px] font-mono-num text-[var(--text-muted)] hidden sm:block">
                {enabledHobbies.length} enabled
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--gold-dim)] text-[var(--gold)] border border-[var(--gold-border)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] backdrop-blur-xl bg-[var(--bg-primary)]/95 px-2 py-1.5"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-3 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[var(--gold)] bg-[var(--gold-dim)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
