import { Moon, Smartphone, Sparkles, Sun, Volume2, VolumeX } from 'lucide-react';
import { useHabitSpin } from '../context/HabitSpinContext';
import { soundEngine } from '../utils/sound';
import { isHapticsSupported } from '../utils/haptics';

export function SettingsPage() {
  const { state, updateSettings } = useHabitSpin();
  const { settings } = state;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-24 md:pb-14">
      <div className="mb-8">
        <p className="text-[11px] font-mono-num uppercase tracking-[0.25em] text-[var(--gold)]">
          Preferences
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">
          Settings
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Customize appearance and sensory feedback.
        </p>
      </div>

      <div className="space-y-4">
        {/* Theme */}
        <div className="rounded-3xl p-5 border border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--gold-dim)] border border-[var(--gold-border)] flex items-center justify-center text-[var(--gold)]">
              {settings.theme === 'dark' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Theme</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Obsidian Dark (default) or Alabaster Light
              </p>
            </div>
          </div>

          <div className="inline-flex p-1 rounded-full bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-[var(--gold)] text-zinc-950 font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Dark
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-[var(--gold)] text-zinc-950 font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Light
            </button>
          </div>
        </div>

        {/* Sound Effects */}
        <div className="rounded-3xl p-5 border border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--gold-dim)] border border-[var(--gold-border)] flex items-center justify-center text-[var(--gold)]">
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Mechanical Sound Effects
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Synthesized reel ticks, lever clunks, and selection chime
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => soundEngine.playWinChime(true)}
              className="px-3 py-1.5 rounded-full text-[11px] font-medium border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Test
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              aria-label="Toggle sound effects"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                settings.soundEnabled ? 'bg-[var(--gold)]' : 'bg-zinc-700'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Haptic Vibration */}
        <div className="rounded-3xl p-5 border border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--gold-dim)] border border-[var(--gold-border)] flex items-center justify-center text-[var(--gold)]">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Haptic Vibration
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Tactile feedback on supported mobile browsers{' '}
                {!isHapticsSupported() && '(not supported on this device)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.hapticsEnabled}
            aria-label="Toggle haptic vibration"
            onClick={() => updateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
              settings.hapticsEnabled ? 'bg-[var(--gold)]' : 'bg-zinc-700'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                settings.hapticsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Reduced Motion */}
        <div className="rounded-3xl p-5 border border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--gold-dim)] border border-[var(--gold-border)] flex items-center justify-center text-[var(--gold)]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Reduced Motion
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Shortens animations and disables confetti bursts
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.reducedMotion}
            aria-label="Toggle reduced motion"
            onClick={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
              settings.reducedMotion ? 'bg-[var(--gold)]' : 'bg-zinc-700'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                settings.reducedMotion ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
