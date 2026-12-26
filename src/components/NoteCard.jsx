import { Bell, Clock, FileText, GitBranch, Pin, Trash2, Workflow } from 'lucide-react';
import { getColorConfig, getNotePreview, getReminderStatus } from '../lib/noteUtils';

export default function NoteCard({ note, onOpen, onTogglePin, onDelete }) {
  const colorCfg = getColorConfig(note.color);
  const { summary, tags } = getNotePreview(note);
  const reminderStatus = getReminderStatus(note);

  const typeMeta = {
    text: {
      label: 'Text',
      icon: FileText,
      pill: 'border-[#13172b] bg-white text-[#13172b] dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8]',
    },
    canvas: {
      label: 'Flowchart',
      icon: Workflow,
      pill: 'border-[#13172b] bg-[#5eead4] text-[#13172b]',
    },
    mermaid: {
      label: 'Mermaid',
      icon: GitBranch,
      pill: 'border-[#13172b] bg-[#c4b5fd] text-[#13172b]',
    },
  }[note.note_type] || {
    label: 'Note',
    icon: FileText,
    pill: 'border-[#13172b] bg-white text-[#13172b]',
  };

  const TypeIcon = typeMeta.icon;

  return (
    <article
      onClick={() => onOpen(note.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(note.id);
        }
      }}
      tabIndex={0}
      role="button"
      className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border-2 p-4 transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#13172b] focus:outline-none focus:ring-2 focus:ring-[#2563eb] dark:hover:shadow-[6px_6px_0px_#080a16] ${colorCfg.card}`}
    >
      <div>
        {/* Card Header */}
        <div className="mb-2.5 flex items-start justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-0.5 text-[11px] font-extrabold ${typeMeta.pill}`}
          >
            <TypeIcon className="h-3 w-3" />
            {typeMeta.label}
          </span>

          <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin(note);
              }}
              title={note.is_pinned ? 'Unpin note' : 'Pin note'}
              aria-label={note.is_pinned ? 'Unpin note' : 'Pin note'}
              className={`rounded-lg border-2 border-[#13172b] p-1.5 transition ${
                note.is_pinned
                  ? 'bg-[#ff6b35] text-white'
                  : 'bg-white text-[#13172b] hover:bg-[#5eead4] dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8]'
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(note.id);
              }}
              title="Delete note"
              aria-label="Delete note"
              className="rounded-lg border-2 border-[#13172b] bg-white p-1.5 text-[#dc2626] transition hover:bg-[#fee2e2] dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#f87171]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="line-clamp-1 text-base font-black tracking-tight text-[#13172b] dark:text-[#fbf5e8]">
          {note.title || 'Untitled'}
        </h3>

        {/* Content Preview */}
        <p
          className={`mt-1.5 line-clamp-4 whitespace-pre-wrap text-xs font-medium leading-relaxed text-[#262c47] dark:text-[#cbd5e1] ${
            note.note_type === 'mermaid' ? 'font-mono text-[11px]' : ''
          }`}
        >
          {summary}
        </p>

        {/* Tags (for Text Notes) */}
        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-[#13172b] bg-white px-2 py-0.5 text-[11px] font-bold text-[#13172b] dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#5eead4]"
              >
                #{tag}
              </span>
            ))}
            {tags.length > 4 && (
              <span className="text-[11px] font-bold text-[#262c47] dark:text-[#c4b5fd]">
                +{tags.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer: Reminder Badge & Updated At */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#13172b]/15 pt-2.5 dark:border-white/10">
        {reminderStatus.state !== 'none' ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full border-2 border-[#13172b] px-2 py-0.5 text-[11px] font-extrabold ${
              reminderStatus.state === 'overdue'
                ? 'bg-[#ff6b35] text-white'
                : reminderStatus.state === 'upcoming'
                  ? 'bg-[#2563eb] text-white'
                  : 'bg-[#efe3ca] text-[#13172b] dark:bg-[#262c47] dark:text-[#fbf5e8]'
            }`}
          >
            {reminderStatus.state === 'overdue' ? (
              <Clock className="h-3 w-3" />
            ) : (
              <Bell className="h-3 w-3" />
            )}
            {reminderStatus.state === 'overdue'
              ? `Overdue · ${reminderStatus.formatted}`
              : reminderStatus.state === 'upcoming'
                ? `Upcoming · ${reminderStatus.formatted}`
                : `Reminded · ${reminderStatus.formatted}`}
          </span>
        ) : (
          <span className="text-[11px] font-semibold opacity-65">No reminder</span>
        )}

        <span className="text-[11px] font-bold opacity-70">
          {note.updated_at
            ? new Date(note.updated_at).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })
            : ''}
        </span>
      </div>
    </article>
  );
}
