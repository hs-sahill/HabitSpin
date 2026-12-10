import React, { useState } from 'react';
import { Check, Edit3, Lock, Plus, Sparkles, Trash2, Unlock, X } from 'lucide-react';
import { useSideQuest } from '../context/SideQuestContext';
import { daysUntilDate, formatReadableDate, isHobbyLocked } from '../utils/storage';

export function HobbiesPage() {
  const {
    state,
    enabledHobbies,
    addHobby,
    updateHobby,
    toggleHobby,
    deleteHobby,
    unlockHobby,
    loadStarterHobbies,
  } = useSideQuest();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editError, setEditError] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addHobby(name, description);
    if (!res.ok) {
      setFormError(res.error || 'Could not add hobby.');
      return;
    }
    setName('');
    setDescription('');
    setFormError('');
  };

  const startEdit = (id: string, currentName: string, currentDesc?: string) => {
    setEditingId(id);
    setEditName(currentName);
    setEditDesc(currentDesc || '');
    setEditError('');
  };

  const saveEdit = (id: string) => {
    const res = updateHobby(id, editName, editDesc);
    if (!res.ok) {
      setEditError(res.error || 'Invalid hobby name.');
      return;
    }
    setEditingId(null);
    setEditError('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 pb-24 md:pb-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[11px] font-mono-num uppercase tracking-[0.25em] text-[var(--gold)]">
            Wishlist
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">
            My Hobbies
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Curate the pool of interests you want HabitSpin to pick from.
          </p>
        </div>

        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] self-start sm:self-auto">
          <div className="text-right">
            <span className="block text-[10px] font-mono-num uppercase tracking-wider text-[var(--text-muted)]">
              Available in Selector
            </span>
            <span className="font-mono-num text-sm font-semibold text-[var(--gold)]">
              {enabledHobbies.length} / {state.hobbies.length} hobbies
            </span>
          </div>
        </div>
      </div>

      {/* Add Hobby Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-3xl p-5 sm:p-6 border border-[var(--border-subtle)] bg-[var(--bg-card)] mb-8"
      >
        <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-[var(--gold)]" />
          Add a New Hobby
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="hobby-name" className="sr-only">
              Hobby Name
            </label>
            <input
              id="hobby-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="e.g., Film Photography, Espresso Dialing..."
              maxLength={60}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)]"
            />
          </div>
          <div>
            <label htmlFor="hobby-desc" className="sr-only">
              Optional Description
            </label>
            <input
              id="hobby-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional note or goal (e.g., shoot 2 rolls)"
              maxLength={140}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)]"
            />
          </div>
        </div>
        {formError && <p className="mt-2 text-xs text-[var(--danger)]">{formError}</p>}
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[var(--gold)] text-zinc-950 hover:brightness-110 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add to Wishlist
          </button>
        </div>
      </form>

      {/* Hobby List or Empty State */}
      {state.hobbies.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-strong)] p-10 text-center bg-[var(--bg-card)]/50">
          <Sparkles className="w-8 h-8 text-[var(--gold)] mx-auto mb-3 opacity-80" />
          <h3 className="text-base font-medium text-[var(--text-primary)]">
            Your wishlist is empty
          </h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-md mx-auto">
            Add your own hobbies above, or load a curated starter set to try the selector
            immediately.
          </p>
          <button
            type="button"
            onClick={loadStarterHobbies}
            className="mt-5 px-5 py-2.5 rounded-full text-xs font-semibold border border-[var(--gold-border)] bg-[var(--gold-dim)] text-[var(--gold)] hover:brightness-110 transition cursor-pointer"
          >
            Load Starter Hobbies
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {state.hobbies.map((hobby) => {
            const isEditing = editingId === hobby.id;
            const locked = isHobbyLocked(hobby);
            const lockDaysLeft =
              locked && hobby.lockedUntil ? daysUntilDate(hobby.lockedUntil) : 0;
            return (
              <div
                key={hobby.id}
                className={`rounded-2xl p-4 sm:p-5 border transition-colors ${
                  hobby.enabled && !locked
                    ? 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-card)]/40 opacity-75'
                }`}
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => {
                          setEditName(e.target.value);
                          setEditError('');
                        }}
                        aria-label="Edit hobby name"
                        className="w-full px-3.5 py-2 rounded-xl text-sm bg-[var(--bg-primary)] border border-[var(--gold-border)] text-[var(--text-primary)] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        aria-label="Edit hobby description"
                        placeholder="Optional description"
                        className="w-full px-3.5 py-2 rounded-xl text-sm bg-[var(--bg-primary)] border border-[var(--border-strong)] text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                    {editError && <p className="text-xs text-[var(--danger)]">{editError}</p>}
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(hobby.id)}
                        className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--gold)] text-zinc-950 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-base font-medium text-[var(--text-primary)]">
                          {hobby.name}
                        </h3>
                        {!hobby.enabled && (
                          <span className="text-[10px] font-mono-num uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                            Paused
                          </span>
                        )}
                        {locked && hobby.lockedUntil && (
                          <span
                            title={`Locked until ${formatReadableDate(hobby.lockedUntil)}`}
                            className="inline-flex items-center gap-1 text-[10px] font-mono-num uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--gold-dim)] border border-[var(--gold-border)] text-[var(--gold)]"
                          >
                            <Lock className="w-2.5 h-2.5" />
                            Locked {lockDaysLeft}d • 0% odds
                          </span>
                        )}
                        {hobby.timesSelected > 0 && (
                          <span className="text-[10px] font-mono-num text-[var(--text-muted)]">
                            Selected {hobby.timesSelected}×
                          </span>
                        )}
                      </div>
                      {hobby.description && (
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                          {hobby.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {locked && (
                        <button
                          type="button"
                          onClick={() => unlockHobby(hobby.id)}
                          aria-label={`Unlock ${hobby.name}`}
                          title="Unlock early"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border border-[var(--gold-border)] text-[var(--gold)] hover:bg-[var(--gold-dim)] transition cursor-pointer"
                        >
                          <Unlock className="w-3 h-3" />
                          Unlock
                        </button>
                      )}
                      {/* Enable / Disable Toggle */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={hobby.enabled}
                        aria-label={`Toggle ${hobby.name}`}
                        onClick={() => toggleHobby(hobby.id)}
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                          hobby.enabled ? 'bg-[var(--gold)]' : 'bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                            hobby.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => startEdit(hobby.id, hobby.name, hobby.description)}
                        aria-label={`Edit ${hobby.name}`}
                        className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteHobby(hobby.id)}
                        aria-label={`Delete ${hobby.name}`}
                        className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-red-500/10 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
