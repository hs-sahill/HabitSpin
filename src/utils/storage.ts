import type { ColumnCount, Hobby, HabitSpinState } from '../types/habitspin';

const STORAGE_KEY = 'habitspin_data_v1';
const LEGACY_STORAGE_KEY = 'sidequest_data_v1';
export const CURRENT_VERSION = 1;

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return getLocalDateString(dt);
}

export function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isHobbyLocked(hobby: Hobby, today: string = getLocalDateString()): boolean {
  return Boolean(hobby.lockedUntil && hobby.lockedUntil > today);
}

export function daysUntilDate(targetDateStr: string, today: string = getLocalDateString()): number {
  const [ty, tm, td] = today.split('-').map(Number);
  const [ey, em, ed] = targetDateStr.split('-').map(Number);
  const start = new Date(ty, tm - 1, td).getTime();
  const end = new Date(ey, em - 1, ed).getTime();
  return Math.max(0, Math.round((end - start) / (1000 * 60 * 60 * 24)));
}

export function getUniformRandomIndex(length: number): number {
  if (length <= 1) return 0;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const array = new Uint32Array(1);
    const maxUnbiased = Math.floor(0xffffffff / length) * length;
    let rand: number;
    do {
      crypto.getRandomValues(array);
      rand = array[0];
    } while (rand >= maxUnbiased);
    return rand % length;
  }
  return Math.floor(Math.random() * length);
}

/**
 * Picks `count` distinct items uniformly without replacement.
 */
export function pickDistinctRandomItems<T>(items: T[], count: number): T[] {
  const pool = [...items];
  const picked: T[] = [];
  const target = Math.min(count, pool.length);
  for (let i = 0; i < target; i++) {
    const idx = getUniformRandomIndex(pool.length);
    picked.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return picked;
}

export const STARTER_HOBBIES: Omit<Hobby, 'id' | 'createdAt' | 'updatedAt' | 'timesSelected'>[] = [
  {
    name: 'Analog Photography',
    description: 'Shoot 35mm film, learn manual exposure, and compose candid street frames.',
    enabled: true,
  },
  {
    name: 'Sourdough Baking',
    description: 'Maintain a wild starter and master fermentation, shaping, and crust.',
    enabled: true,
  },
  {
    name: 'Acoustic Guitar',
    description: 'Build fingerstyle dexterity and learn three full songs cleanly.',
    enabled: true,
  },
  {
    name: 'Watercolor Sketching',
    description: 'Paint quick urban & nature studies focusing on light and washes.',
    enabled: true,
  },
  {
    name: 'Chess Tactics',
    description: 'Solve daily puzzles, study endgames, and analyze every rapid game.',
    enabled: true,
  },
  {
    name: 'Origami & Paper Craft',
    description: 'Fold modular geometric forms and intricate single-sheet models.',
    enabled: true,
  },
];

export function createStarterHobbies(): Hobby[] {
  const now = new Date().toISOString();
  return STARTER_HOBBIES.map((h) => ({
    ...h,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
    timesSelected: 0,
  }));
}

export function getDefaultState(): HabitSpinState {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return {
    version: CURRENT_VERSION,
    hobbies: createStarterHobbies(),
    settings: {
      theme: 'dark',
      columnCount: 1,
      soundEnabled: true,
      hapticsEnabled: true,
      reducedMotion: Boolean(prefersReduced),
    },
  };
}

function normalizeColumnCount(val: unknown): ColumnCount {
  if (val === 2 || val === 3) return val;
  return 1;
}

export function loadState(): HabitSpinState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) {
      const initial = getDefaultState();
      saveState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<HabitSpinState>;
    const defaults = getDefaultState();
    const rawSettings = (parsed.settings && typeof parsed.settings === 'object'
      ? parsed.settings
      : {}) as Record<string, unknown>;

    return {
      version: CURRENT_VERSION,
      hobbies: Array.isArray(parsed.hobbies)
        ? parsed.hobbies.filter(
            (h): h is Hobby =>
              Boolean(
                h &&
                  typeof h === 'object' &&
                  typeof (h as Hobby).id === 'string' &&
                  typeof (h as Hobby).name === 'string'
              )
          )
        : defaults.hobbies,
      settings: {
        theme: rawSettings.theme === 'light' ? 'light' : 'dark',
        columnCount: normalizeColumnCount(rawSettings.columnCount),
        soundEnabled:
          typeof rawSettings.soundEnabled === 'boolean'
            ? rawSettings.soundEnabled
            : defaults.settings.soundEnabled,
        hapticsEnabled:
          typeof rawSettings.hapticsEnabled === 'boolean'
            ? rawSettings.hapticsEnabled
            : defaults.settings.hapticsEnabled,
        reducedMotion:
          typeof rawSettings.reducedMotion === 'boolean'
            ? rawSettings.reducedMotion
            : defaults.settings.reducedMotion,
      },
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: HabitSpinState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to persist HabitSpin state:', err);
  }
}
