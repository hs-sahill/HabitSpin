import { useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Columns3, Lock, Sparkles, X } from 'lucide-react';
import { useSideQuest } from '../context/SideQuestContext';
import type { ColumnCount, Hobby } from '../types/sidequest';
import { soundEngine } from '../utils/sound';
import { triggerHaptic } from '../utils/haptics';
import {
  addDaysToDateString,
  formatReadableDate,
  getLocalDateString,
} from '../utils/storage';
import { SlotMachine } from '../components/selector/SlotMachine';

const DURATION_OPTIONS = [7, 14, 21] as const;

export function SpinPage() {
  const {
    state,
    enabledHobbies,
    recordHobbySelected,
    lockHobbies,
    updateSettings,
    setActiveTab,
  } = useSideQuest();

  const [selectedHobbies, setSelectedHobbies] = useState<Hobby[] | null>(null);
  const [selectedDays, setSelectedDays] = useState<number>(7);

  const { settings } = state;
  const columnCount = settings.columnCount;
  const isDisabled = enabledHobbies.length < columnCount;

  const lockedReason =
    enabledHobbies.length === 0
      ? 'Enable or add at least one hobby in My Hobbies to spin.'
      : `Enable at least ${columnCount} hobbies in My Hobbies to spin ${columnCount} columns with distinct outcomes.`;

  const handleSelect = (picked: Hobby[]) => {
    picked.forEach((h) => recordHobbySelected(h.id));
    soundEngine.playWinChime(settings.soundEnabled);
    triggerHaptic(settings.hapticsEnabled, [30, 50, 40]);

    if (!settings.reducedMotion) {
      confetti({
        particleCount: 75,
        spread: 68,
        origin: { y: 0.58 },
        colors: ['#d4af37', '#f5df8d', '#ffffff', '#a1a1aa'],
      });
    }

    setSelectedHobbies(picked);
  };

  const startDate = getLocalDateString();
  const endDate = addDaysToDateString(startDate, selectedDays);

  return (
    <div className="px-4 sm:px-6 pt-6 pb-24 md:pb-12">
      {/* Hero Header */}
      <div className="max-w-3xl mx-auto text-center mb-6">
        <p className="text-[11px] font-mono-num uppercase tracking-[0.28em] text-[var(--gold)] mb-2">
          Personal Hobby Selector
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl text-[var(--text-primary)] tracking-tight">
          One quest at a time.
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
          Too many interests. One adventure at a time.
        </p>

        {/* Column Count Switcher (1, 2, or 3 Columns) */}
        <div className="mt-5 inline-flex items-center p-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
          {([1, 2, 3] as ColumnCount[]).map((cols) => {
            const active = columnCount === cols;
            return (
              <button
                key={cols}
                type="button"
                onClick={() => updateSettings({ columnCount: cols })}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--gold)] text-zinc-950 font-semibold shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Columns3 className="w-3.5 h-3.5" />
                {cols} {cols === 1 ? 'Column' : 'Columns'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Slot Machine */}
      <SlotMachine
        hobbies={enabledHobbies}
        columnCount={columnCount}
        disabled={isDisabled}
        lockedReason={lockedReason}
        soundEnabled={settings.soundEnabled}
        hapticsEnabled={settings.hapticsEnabled}
        reducedMotion={settings.reducedMotion}
        onSelect={handleSelect}
        onNavigateHobbies={isDisabled ? () => setActiveTab('hobbies') : undefined}
      />

      {/* Selected Hobbies Reveal Modal */}
      <AnimatePresence>
        {selectedHobbies && selectedHobbies.length > 0 && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Selected hobbies"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.22 }}
              className="relative w-full max-w-lg rounded-3xl border p-6 sm:p-8 shadow-2xl text-center"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--gold-border)',
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedHobbies(null)}
                aria-label="Close modal"
                className="absolute top-5 right-5 p-2 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono-num uppercase tracking-widest bg-[var(--gold-dim)] text-[var(--gold)] border border-[var(--gold-border)] mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                {selectedHobbies.length === 1
                  ? 'Your Next HabitSpin'
                  : `Your ${selectedHobbies.length} HabitSpins`}
              </div>

              <div className="space-y-3">
                {selectedHobbies.map((hobby, index) => (
                  <div
                    key={hobby.id}
                    className={
                      selectedHobbies.length > 1
                        ? 'rounded-2xl p-3.5 bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-left'
                        : ''
                    }
                  >
                    <h2
                      className={`font-serif-display text-[var(--text-primary)] leading-tight ${
                        selectedHobbies.length === 1 ? 'text-3xl sm:text-4xl' : 'text-2xl'
                      }`}
                    >
                      {selectedHobbies.length > 1 && (
                        <span className="font-mono-num text-xs text-[var(--gold)] mr-2 align-middle">
                          0{index + 1}
                        </span>
                      )}
                      {hobby.name}
                    </h2>
                    {hobby.description && (
                      <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {hobby.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Duration Options: 7 days, 15 days, 30 days */}
              <div className="mt-6 pt-5 border-t border-[var(--border-subtle)]">
                <span className="block text-[11px] font-mono-num uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  Choose Your Goal Window
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {DURATION_OPTIONS.map((days) => {
                    const active = selectedDays === days;
                    return (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setSelectedDays(days)}
                        className={`py-2.5 rounded-xl text-xs font-mono-num font-medium border transition cursor-pointer ${
                          active
                            ? 'bg-[var(--gold)] text-zinc-950 border-[var(--gold)] font-semibold'
                            : 'bg-[var(--bg-primary)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--gold-border)]'
                        }`}
                      >
                        {days} days
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex items-center justify-center gap-2 text-xs font-mono-num text-[var(--text-secondary)]">
                  <Calendar className="w-3.5 h-3.5 text-[var(--gold)]" />
                  <span>
                    {formatReadableDate(startDate)} → {formatReadableDate(endDate)}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                  Locking sets spin odds to 0% until {formatReadableDate(endDate)}.
                </p>
              </div>

              <div className="mt-6 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedHobbies(null)}
                  className="px-4 py-2.5 rounded-full text-xs font-medium border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
                >
                  Skip Lock
                </button>
                <button
                  type="button"
                  onClick={() => {
                    lockHobbies(
                      selectedHobbies.map((h) => h.id),
                      selectedDays
                    );
                    setSelectedHobbies(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-semibold bg-[var(--gold)] text-zinc-950 hover:brightness-110 transition cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Lock &amp; Start ({selectedDays} Days)
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
