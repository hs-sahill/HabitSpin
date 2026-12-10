import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Lock } from 'lucide-react';
import type { ColumnCount, Hobby } from '../../types/sidequest';
import { soundEngine } from '../../utils/sound';
import { triggerHaptic } from '../../utils/haptics';
import { pickDistinctRandomItems } from '../../utils/storage';

interface SlotMachineProps {
  hobbies: Hobby[];
  columnCount: ColumnCount;
  disabled: boolean;
  lockedReason?: string;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  reducedMotion: boolean;
  onSelect: (selectedHobbies: Hobby[]) => void;
  onNavigateHobbies?: () => void;
}

const ITEM_HEIGHT = 82; // px per slot cell

interface ReelState {
  items: Hobby[];
  targetIndex: number;
  duration: number;
}

function getReelDurations(columnCount: ColumnCount, reducedMotion: boolean): number[] {
  const duration = reducedMotion ? 0.35 : 5.0;
  return Array.from({ length: columnCount }, () => duration);
}

export function SlotMachine({
  hobbies,
  columnCount,
  disabled,
  lockedReason,
  soundEnabled,
  hapticsEnabled,
  reducedMotion,
  onSelect,
  onNavigateHobbies,
}: SlotMachineProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinId, setSpinId] = useState(0);
  const [reels, setReels] = useState<ReelState[]>(() =>
    Array.from({ length: columnCount }, (_, idx) => ({
      items: hobbies,
      targetIndex: hobbies.length > 0 ? idx % hobbies.length : 0,
      duration: 5.0,
    }))
  );
  const [lockedReels, setLockedReels] = useState<boolean[]>(() =>
    Array.from({ length: columnCount }, () => false)
  );
  const [leverPulled, setLeverPulled] = useState(false);

  const leverY = useMotionValue(0);
  const smoothLeverY = useSpring(leverY, { stiffness: 320, damping: 22 });
  const armScaleY = useTransform(smoothLeverY, [0, 90], [1, 0.25]);
  const knobShadow = useTransform(
    smoothLeverY,
    [0, 90],
    ['0 8px 18px rgba(0,0,0,0.6)', '0 2px 6px rgba(0,0,0,0.8)']
  );

  const dragStartY = useRef<number | null>(null);
  const hasTriggeredDrag = useRef(false);
  const timeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    if (isSpinning) return;
    setReels(
      Array.from({ length: columnCount }, (_, idx) => ({
        items: hobbies,
        targetIndex: hobbies.length > 0 ? idx % hobbies.length : 0,
        duration: 5.0,
      }))
    );
    setLockedReels(Array.from({ length: columnCount }, () => false));
  }, [hobbies, columnCount, isSpinning]);

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const clearTimers = () => {
    timeoutsRef.current.forEach((t) => window.clearTimeout(t));
    timeoutsRef.current = [];
  };

  const triggerSpin = () => {
    if (disabled || isSpinning || hobbies.length < columnCount) return;

    clearTimers();
    setIsSpinning(true);
    setLockedReels(Array.from({ length: columnCount }, () => false));
    setLeverPulled(true);
    soundEngine.playLeverPull(soundEnabled);
    triggerHaptic(hapticsEnabled, [20, 30, 20]);

    window.setTimeout(() => setLeverPulled(false), 380);

    const winners = pickDistinctRandomItems(hobbies, columnCount);
    const durations = getReelDurations(columnCount, reducedMotion);

    const newReels: ReelState[] = Array.from({ length: columnCount }, (_, reelIdx) => {
      const len = reducedMotion ? 5 : 56;
      const strip: Hobby[] = [];
      for (let i = 0; i < len; i++) {
        if (i === len - 2) {
          strip.push(winners[reelIdx]);
        } else {
          const randHobby = hobbies[Math.floor(Math.random() * hobbies.length)];
          strip.push(randHobby);
        }
      }
      return {
        items: strip,
        targetIndex: len - 2,
        duration: durations[reelIdx],
      };
    });

    setReels(newReels);
    setSpinId((prev) => prev + 1);

    if (!reducedMotion && soundEnabled) {
      let elapsed = 80;
      let step = 75;
      let i = 0;
      while (elapsed < 4750) {
        const delay = elapsed;
        const pitch = (i % 4) * 28;
        const t = window.setTimeout(() => {
          soundEngine.playTick(soundEnabled, pitch);
        }, delay);
        timeoutsRef.current.push(t);
        elapsed += step;
        step = Math.min(460, Math.round(step * 1.13));
        i += 1;
      }
    }

    // Lock all reels at the exact same time
    const lockDuration = durations[0] ?? 5.0;
    const lockTimer = window.setTimeout(() => {
      setLockedReels(Array.from({ length: columnCount }, () => true));
      soundEngine.playReelLock(soundEnabled, 1);
      triggerHaptic(hapticsEnabled, 20);
    }, lockDuration * 1000);
    timeoutsRef.current.push(lockTimer);

    const totalMs = Math.max(...durations) * 1000 + 240;
    const endTimer = window.setTimeout(() => {
      setIsSpinning(false);
      onSelect(winners);
    }, totalMs);
    timeoutsRef.current.push(endTimer);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (disabled || isSpinning || hobbies.length < columnCount) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartY.current = e.clientY;
    hasTriggeredDrag.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragStartY.current === null || hasTriggeredDrag.current) return;
    const delta = Math.max(0, Math.min(92, e.clientY - dragStartY.current));
    leverY.set(delta);
    if (delta >= 56) {
      hasTriggeredDrag.current = true;
      dragStartY.current = null;
      leverY.set(0);
      triggerSpin();
    }
  };

  const handlePointerUp = () => {
    leverY.set(0);
    dragStartY.current = null;
  };

  const allLocked = lockedReels.length > 0 && lockedReels.every(Boolean);
  const cabinetMaxWidth =
    columnCount === 1 ? 'max-w-[460px]' : columnCount === 2 ? 'max-w-[540px]' : 'max-w-[640px]';
  const gridColsClass =
    columnCount === 1 ? 'grid-cols-1' : columnCount === 2 ? 'grid-cols-2' : 'grid-cols-3';

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center">
      {/* Machine + Lever Container */}
      <div className="relative flex items-center justify-center w-full">
        {/* Main Slot Cabinet */}
        <div
          className={`relative w-full ${cabinetMaxWidth} rounded-3xl p-4 sm:p-6 border transition-all`}
          style={{
            background:
              'linear-gradient(165deg, var(--bg-elevated) 0%, var(--bg-secondary) 100%)',
            borderColor: allLocked ? 'var(--gold)' : 'var(--gold-border)',
            boxShadow: allLocked
              ? '0 0 50px -12px rgba(212, 175, 55, 0.35), var(--shadow-card)'
              : 'var(--shadow-card)',
          }}
        >
          {/* Top Marquee */}
          <div className="flex items-center justify-between px-2 pb-4 mb-4 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isSpinning ? 'animate-pulse bg-amber-400' : 'bg-[var(--gold)]'
                }`}
              />
              <span className="text-[11px] font-mono-num uppercase tracking-[0.22em] text-[var(--gold)]">
                HabitSpin • {columnCount} {columnCount === 1 ? 'Column' : 'Columns'}
              </span>
            </div>
            <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
              {hobbies.length} {hobbies.length === 1 ? 'option' : 'options'}
            </span>
          </div>

          {/* Recessed Reels Window */}
          <div
            className="relative rounded-2xl p-2 sm:p-3 border overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-primary)',
              borderColor: 'var(--border-strong)',
              boxShadow: 'inset 0 8px 24px rgba(0, 0, 0, 0.55)',
            }}
          >
            {/* Center Gold Payline */}
            <div
              className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-20 flex items-center justify-between px-1"
              style={{ height: `${ITEM_HEIGHT}px` }}
            >
              <div className="w-2.5 h-5 rounded-r bg-[var(--gold)] opacity-90 shadow" />
              <div
                className="flex-1 h-full border-y transition-colors duration-300"
                style={{
                  borderColor: allLocked ? 'var(--gold)' : 'rgba(212, 175, 55, 0.3)',
                  backgroundColor: allLocked ? 'rgba(212, 175, 55, 0.07)' : 'transparent',
                }}
              />
              <div className="w-2.5 h-5 rounded-l bg-[var(--gold)] opacity-90 shadow" />
            </div>

            {/* Top Row Blur + Vignette */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-10 backdrop-blur-[2px]"
              style={{
                height: `${ITEM_HEIGHT + 8}px`,
                background:
                  'linear-gradient(to bottom, var(--bg-primary) 18%, transparent 100%)',
              }}
            />

            {/* Bottom Row Blur + Vignette */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 backdrop-blur-[2px]"
              style={{
                height: `${ITEM_HEIGHT + 8}px`,
                background:
                  'linear-gradient(to top, var(--bg-primary) 18%, transparent 100%)',
              }}
            />

            {/* Reels Grid (1, 2, or 3 Columns) */}
            <div
              className={`grid ${gridColsClass} gap-2 sm:gap-3 relative`}
              style={{ height: `${ITEM_HEIGHT * 3}px` }}
            >
              {reels.map((reel, reelIndex) => {
                const finalY = -(reel.targetIndex - 1) * ITEM_HEIGHT;
                return (
                  <div
                    key={reelIndex}
                    className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60"
                  >
                    {hobbies.length === 0 ? (
                      <div className="h-full flex items-center justify-center p-4 text-center text-sm text-[var(--text-muted)]">
                        Empty
                      </div>
                    ) : (
                      <motion.div
                        key={`${spinId}-${reelIndex}`}
                        initial={{ y: spinId === 0 ? finalY : 0 }}
                        animate={{ y: finalY }}
                        transition={{
                          duration: spinId === 0 ? 0 : reel.duration,
                          ease: reducedMotion ? 'easeOut' : [0.04, 0.9, 0.14, 1],
                        }}
                        className="flex flex-col"
                      >
                        {reel.items.map((item, idx) => {
                          const isWinnerRow =
                            lockedReels[reelIndex] && idx === reel.targetIndex;
                          return (
                            <div
                              key={`${item.id}-${idx}`}
                              style={{ height: `${ITEM_HEIGHT}px` }}
                              className={`flex items-center justify-center text-center select-none shrink-0 ${
                                columnCount === 3 ? 'px-1.5 sm:px-3' : 'px-3'
                              }`}
                            >
                              <span
                                className={`leading-tight line-clamp-2 break-words transition-colors ${
                                  columnCount === 1
                                    ? 'text-base sm:text-xl'
                                    : columnCount === 2
                                    ? 'text-sm sm:text-base'
                                    : 'text-[11px] sm:text-sm'
                                } font-medium ${
                                  isWinnerRow
                                    ? 'text-[var(--gold-bright)] font-semibold'
                                    : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {item.name}
                              </span>
                            </div>
                          );
                        })}
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Empty / Insufficient Hobbies Overlay */}
            {disabled && (
              <div className="absolute inset-0 z-30 backdrop-blur-md bg-black/75 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-11 h-11 rounded-full bg-[var(--gold-dim)] border border-[var(--gold-border)] flex items-center justify-center mb-3">
                  <Lock className="w-5 h-5 text-[var(--gold)]" />
                </div>
                <p className="text-sm sm:text-base font-medium text-white max-w-sm">
                  {lockedReason || 'Selector is currently unavailable.'}
                </p>
                {onNavigateHobbies && (
                  <button
                    type="button"
                    onClick={onNavigateHobbies}
                    className="mt-4 px-4 py-2 rounded-full text-xs font-medium bg-[var(--gold)] text-black hover:opacity-90 transition cursor-pointer"
                  >
                    Manage Hobbies
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Bottom Cabinet Status */}
          <div className="mt-4 flex items-center justify-between px-2 text-xs text-[var(--text-muted)]">
            <span>
              {isSpinning
                ? 'Spinning (5s)...'
                : disabled
                ? 'Unavailable'
                : 'Pull the lever down to spin'}
            </span>
            <span className="font-mono-num">
              {columnCount > 1 ? 'Distinct outcomes' : `Equal odds • 1/${Math.max(1, hobbies.length)}`}
            </span>
          </div>
        </div>

        {/* Physical Pullable Lever (visible on all screen sizes) */}
        <div className="flex flex-col items-center ml-2.5 sm:ml-4 select-none shrink-0">
          <div className="relative w-10 sm:w-12 h-40 sm:h-44 flex flex-col items-center justify-start">
            <div
              className="w-5 sm:w-6 h-12 rounded-r-xl border border-l-0 border-[var(--gold-border)] bg-[var(--bg-elevated)] absolute -left-3 sm:-left-4 top-14"
              aria-hidden="true"
            />
            <motion.div
              style={{
                scaleY: leverPulled ? 0.35 : armScaleY,
                transformOrigin: 'bottom center',
              }}
              className="w-2 h-24 rounded-full bg-gradient-to-b from-zinc-300 to-zinc-600 mt-4"
            />
            <motion.button
              type="button"
              aria-label="Pull slot machine lever"
              disabled={disabled || isSpinning || hobbies.length < columnCount}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              style={{
                y: leverPulled ? 72 : smoothLeverY,
                boxShadow: knobShadow,
              }}
              whileHover={!disabled && !isSpinning ? { scale: 1.08 } : undefined}
              className={`absolute top-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-amber-200/70 flex items-center justify-center transition-opacity touch-none ${
                disabled || isSpinning || hobbies.length < columnCount
                  ? 'opacity-40 cursor-not-allowed'
                  : 'cursor-grab active:cursor-grabbing'
              }`}
              title="Drag down to pull lever"
            >
              <span
                className="w-full h-full rounded-full block"
                style={{
                  background:
                    'radial-gradient(circle at 32% 30%, #f5df8d 0%, #d4af37 55%, #8a6d1b 100%)',
                }}
              />
            </motion.button>
          </div>
          <span className="text-[10px] font-mono-num uppercase tracking-widest text-[var(--text-muted)] mt-1">
            Pull
          </span>
        </div>
      </div>
    </div>
  );
}
