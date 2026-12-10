import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Hobby, NavTab, Settings, SideQuestState } from '../types/sidequest';
import {
  addDaysToDateString,
  createStarterHobbies,
  generateId,
  getLocalDateString,
  isHobbyLocked,
  loadState,
  saveState,
} from '../utils/storage';

interface SideQuestContextValue {
  state: SideQuestState;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  enabledHobbies: Hobby[];
  addHobby: (name: string, description?: string) => { ok: boolean; error?: string };
  updateHobby: (id: string, name: string, description?: string) => { ok: boolean; error?: string };
  toggleHobby: (id: string) => void;
  deleteHobby: (id: string) => void;
  lockHobbies: (ids: string[], durationDays: number) => void;
  unlockHobby: (id: string) => void;
  recordHobbySelected: (id: string) => void;
  loadStarterHobbies: () => void;
  updateSettings: (partial: Partial<Settings>) => void;
}

const SideQuestContext = createContext<SideQuestContextValue | null>(null);

export function SideQuestProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SideQuestState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('spin');

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }

    if (state.settings.reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
  }, [state.settings.theme, state.settings.reducedMotion]);

  const enabledHobbies = useMemo(() => {
    const today = getLocalDateString();
    return state.hobbies.filter((h) => h.enabled && !isHobbyLocked(h, today));
  }, [state.hobbies]);

  const addHobby = (name: string, description?: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return { ok: false, error: 'Please enter a hobby name.' };
    }
    const duplicate = state.hobbies.some(
      (h) => h.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: 'This hobby is already in your wishlist.' };
    }

    const now = new Date().toISOString();
    const newHobby: Hobby = {
      id: generateId(),
      name: trimmed,
      description: description?.trim() || undefined,
      enabled: true,
      createdAt: now,
      updatedAt: now,
      timesSelected: 0,
    };

    setState((prev) => ({
      ...prev,
      hobbies: [newHobby, ...prev.hobbies],
    }));

    return { ok: true };
  };

  const updateHobby = (id: string, name: string, description?: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return { ok: false, error: 'Hobby name cannot be empty.' };
    }
    const duplicate = state.hobbies.some(
      (h) => h.id !== id && h.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: 'Another hobby already has that name.' };
    }

    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      hobbies: prev.hobbies.map((h) =>
        h.id === id
          ? {
              ...h,
              name: trimmed,
              description: description?.trim() || undefined,
              updatedAt: now,
            }
          : h
      ),
    }));
    return { ok: true };
  };

  const toggleHobby = (id: string) => {
    setState((prev) => ({
      ...prev,
      hobbies: prev.hobbies.map((h) =>
        h.id === id ? { ...h, enabled: !h.enabled, updatedAt: new Date().toISOString() } : h
      ),
    }));
  };

  const deleteHobby = (id: string) => {
    setState((prev) => ({
      ...prev,
      hobbies: prev.hobbies.filter((h) => h.id !== id),
    }));
  };

  const lockHobbies = (ids: string[], durationDays: number) => {
    const idSet = new Set(ids);
    const lockedUntil = addDaysToDateString(getLocalDateString(), durationDays);
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      hobbies: prev.hobbies.map((h) =>
        idSet.has(h.id) ? { ...h, lockedUntil, updatedAt: now } : h
      ),
    }));
  };

  const unlockHobby = (id: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      hobbies: prev.hobbies.map((h) =>
        h.id === id ? { ...h, lockedUntil: undefined, updatedAt: now } : h
      ),
    }));
  };

  const recordHobbySelected = (id: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      hobbies: prev.hobbies.map((h) =>
        h.id === id ? { ...h, timesSelected: h.timesSelected + 1, updatedAt: now } : h
      ),
    }));
  };

  const loadStarterHobbies = () => {
    const starters = createStarterHobbies();
    setState((prev) => {
      const existingNames = new Set(prev.hobbies.map((h) => h.name.toLowerCase()));
      const fresh = starters.filter((s) => !existingNames.has(s.name.toLowerCase()));
      return {
        ...prev,
        hobbies: [...prev.hobbies, ...fresh],
      };
    });
  };

  const updateSettings = (partial: Partial<Settings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  };

  return (
    <SideQuestContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        enabledHobbies,
        addHobby,
        updateHobby,
        toggleHobby,
        deleteHobby,
        lockHobbies,
        unlockHobby,
        recordHobbySelected,
        loadStarterHobbies,
        updateSettings,
      }}
    >
      {children}
    </SideQuestContext.Provider>
  );
}

export function useSideQuest() {
  const ctx = useContext(SideQuestContext);
  if (!ctx) {
    throw new Error('useSideQuest must be used inside SideQuestProvider');
  }
  return ctx;
}
