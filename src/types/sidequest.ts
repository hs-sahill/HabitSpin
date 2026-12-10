export type NavTab = 'spin' | 'hobbies' | 'settings';

export type ThemeMode = 'dark' | 'light';

export type ColumnCount = 1 | 2 | 3;

export interface Hobby {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  lockedUntil?: string; // YYYY-MM-DD (local date); while today < lockedUntil, probability is 0%
  createdAt: string;
  updatedAt: string;
  timesSelected: number;
}

export interface Settings {
  theme: ThemeMode;
  columnCount: ColumnCount;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  reducedMotion: boolean;
}

export interface SideQuestState {
  version: number;
  hobbies: Hobby[];
  settings: Settings;
}
