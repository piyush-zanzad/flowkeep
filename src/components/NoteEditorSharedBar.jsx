import { useState } from 'react';
import {
  Bell,
  BellOff,
  Check,
  Loader2,
  Pin,
  PinOff,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  NOTE_COLORS,
  fromLocalDateTimeInput,
  getReminderStatus,
  toLocalDateTimeInput,
} from '../lib/noteUtils';

export default function NoteEditorSharedBar({
  noteType,
  color,
  onColorChange,
  isPinned,
  onTogglePin,
  reminderAt,
  isReminded,
  onReminderChange,
  onSave,
  onDelete,
  onClose,
  saving,
  hasUnsavedChanges,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const localReminderValue = toLocalDateTimeInput(reminderAt);
  const reminderStatus = getReminderStatus({
    reminder_at: reminderAt,
    is_reminded: isReminded,
  });

  const typeBadgeMap = {
    text: {
      label: 'Text Note',
      classes: 'border-[#13172b] bg-white text-[#13172b] dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8]',
    },
    canvas: {
      label: 'Visual Flowchart',
      classes: 'border-[#13172b] bg-[#5eead4] text-[#13172b]',
    },
    mermaid: {
      label: 'Mermaid Diagram',
      classes: 'border-[#13172b] bg-[#c4b5fd] text-[#13172b]',
    },
  };

  const badge = typeBadgeMap[noteType] || typeBadgeMap.text;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#13172b] bg-[#fbf5e8]/95 px-4 py-3 backdrop-blur-md dark:border-[#2e3866] dark:bg-[#1b2240]/95 sm:px-6">
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={`inline-flex items-center rounded-full border-2 px-3 py-1 text-xs font-extrabold ${badge.classes}`}
        >
          {badge.label}
        </span>

        {/* Color Label Picker */}
        <div
          className="flex items-center gap-1.5 rounded-xl border-2 border-[#13172b] bg-white px-2.5 py-1 dark:border-[#2e3866] dark:bg-[#13172b]"
          role="group"
          aria-label="Color label"
        >
          {NOTE_COLORS.map((c) => {
            const active = color === c.id;
            return (
              <button
                key={c.id}
                type="button"
                title={`Color: ${c.label}`}
                aria-label={`Set color ${c.label}`}
                onClick={() => onColorChange(c.id)}
                className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 transition-transform hover:scale-110 ${c.swatch} ${
                  active ? 'ring-2 ring-[#2563eb] ring-offset-1 dark:ring-offset-[#13172b]' : ''
                }`}
              >
                {active && <Check className="h-3 w-3 text-[#13172b] dark:text-white" />}
              </button>
            );
          })}
        </div>

        {/* Pin Toggle */}
        <button
          type="button"
          onClick={onTogglePin}
          className={`toon-btn inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-extrabold ${
            isPinned
              ? 'bg-[#ff6b35] text-white'
              : 'bg-white text-[#13172b] hover:bg-[#ffedd5] dark:bg-[#13172b] dark:text-[#fbf5e8]'
          }`}
        >
          {isPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
          {isPinned ? 'Pinned' : 'Pin'}
        </button>

        {/* Reminder Picker */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border-2 border-[#13172b] bg-white px-2.5 py-1 dark:border-[#2e3866] dark:bg-[#13172b]">
          <Bell
            className={`h-3.5 w-3.5 ${
              reminderStatus.state === 'overdue'
                ? 'text-[#ff6b35]'
                : reminderStatus.state === 'upcoming'
                  ? 'text-[#2563eb] dark:text-[#67e8f9]'
                  : 'text-slate-400'
            }`}
          />
          <input
            type="datetime-local"
            aria-label="Reminder date and time"
            value={localReminderValue}
            onChange={(e) => onReminderChange(fromLocalDateTimeInput(e.target.value))}
            className="bg-transparent text-xs font-bold text-[#13172b] focus:outline-none dark:text-[#fbf5e8]"
          />
          {reminderAt && (
            <button
              type="button"
              onClick={() => onReminderChange(null)}
              title="Clear Reminder"
              className="inline-flex items-center gap-1 rounded-lg border border-[#13172b] bg-[#efe3ca] px-2 py-0.5 text-[11px] font-extrabold text-[#13172b] hover:bg-[#ffedd5] dark:border-[#2e3866] dark:bg-[#262c47] dark:text-[#fbf5e8]"
            >
              <BellOff className="h-3 w-3" />
              Clear Reminder
            </button>
          )}
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {hasUnsavedChanges && (
          <span className="hidden rounded-full border border-[#13172b] bg-[#ffedd5] px-2.5 py-0.5 text-xs font-extrabold text-[#13172b] sm:inline">
            Unsaved
          </span>
        )}

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? 'Saving...' : 'Save'}
        </button>

        {confirmDelete ? (
          <div className="flex items-center gap-1 rounded-xl border-2 border-[#13172b] bg-[#fee2e2] px-2 py-1">
            <span className="text-xs font-extrabold text-[#991b1b]">Delete?</span>
            <button
              type="button"
              onClick={onDelete}
              className="rounded-lg bg-[#dc2626] px-2 py-0.5 text-xs font-extrabold text-white hover:bg-[#b91c1c]"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg px-1.5 py-0.5 text-xs font-bold text-[#13172b] hover:bg-white"
            >
              No
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            title="Delete note"
            aria-label="Delete note"
            className="toon-btn inline-flex items-center gap-1 rounded-xl bg-[#fee2e2] px-2.5 py-1.5 text-xs font-extrabold text-[#991b1b] hover:bg-[#fecaca] dark:bg-[#3f1620] dark:text-[#fca5a5]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          title="Close editor"
          aria-label="Close editor"
          className="toon-btn inline-flex items-center rounded-xl bg-white p-1.5 text-[#13172b] hover:bg-[#efe3ca] dark:bg-[#13172b] dark:text-[#fbf5e8]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
