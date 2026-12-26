import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { AlertTriangle, FileText, GitBranch, Pin, RefreshCw, Workflow } from 'lucide-react';
import { parseTextNoteContent, richHtmlToPlainText } from '../lib/noteUtils';
import NoteCard from '../components/NoteCard';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';

const FILTER_TITLES = {
  all: { title: 'All Notes', subtitle: 'Your notes, visual flowcharts, and Mermaid diagrams.' },
  pinned: { title: 'Pinned Notes', subtitle: 'Important items kept front and center.' },
  reminders: { title: 'Reminders', subtitle: 'Scheduled & overdue reminders across all note types.' },
  canvas: { title: 'Visual Flowcharts', subtitle: 'Interactive node-and-arrow diagrams.' },
  mermaid: { title: 'Mermaid Diagrams', subtitle: 'Code-driven flowcharts, sequence, and ER diagrams.' },
};

export default function DashboardPage({ filter = 'all' }) {
  const {
    notes,
    loading,
    error,
    fetchNotes,
    createNote,
    deleteNote,
    togglePin,
    searchQuery,
    setSearchQuery,
  } = useOutletContext();
  const navigate = useNavigate();

  const [typeSubFilter, setTypeSubFilter] = useState('all');
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    let list = notes.filter((note) => {
      if (filter === 'pinned' && !note.is_pinned) return false;
      if (filter === 'reminders' && !note.reminder_at) return false;
      if (filter === 'canvas' && note.note_type !== 'canvas') return false;
      if (filter === 'mermaid' && note.note_type !== 'mermaid') return false;

      if ((filter === 'all' || filter === 'pinned' || filter === 'reminders') && typeSubFilter !== 'all') {
        if (note.note_type !== typeSubFilter) return false;
      }

      if (!query) return true;

      const titleMatch = (note.title || '').toLowerCase().includes(query);
      if (titleMatch) return true;

      if (note.note_type === 'text') {
        const { body, tags } = parseTextNoteContent(note.content);
        const plainBody = richHtmlToPlainText(body).toLowerCase();
        if (plainBody.includes(query)) return true;
        if (tags.some((t) => t.toLowerCase().includes(query))) return true;
      } else if ((note.content || '').toLowerCase().includes(query)) {
        return true;
      }

      return false;
    });

    if (filter === 'reminders') {
      list = [...list].sort((a, b) => {
        const aTime = new Date(a.reminder_at).getTime();
        const bTime = new Date(b.reminder_at).getTime();
        return aTime - bTime;
      });
    }

    return list;
  }, [notes, filter, typeSubFilter, searchQuery]);

  const pinnedNotes = useMemo(
    () => (filter === 'all' ? filteredNotes.filter((n) => n.is_pinned) : []),
    [filteredNotes, filter]
  );
  const otherNotes = useMemo(
    () => (filter === 'all' ? filteredNotes.filter((n) => !n.is_pinned) : filteredNotes),
    [filteredNotes, filter]
  );

  const headerMeta = FILTER_TITLES[filter] || FILTER_TITLES.all;
  const showTypePills = filter === 'all' || filter === 'pinned' || filter === 'reminders';

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    const id = deleteTargetId;
    setDeleteTargetId(null);
    await deleteNote(id);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Header Row */}
      <div className="toon-panel mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#fbf5e8]/95 p-4 dark:bg-[#1b2240]/95 sm:px-5">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-[#13172b] dark:text-[#fbf5e8]">
            {headerMeta.title}
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-[#262c47] dark:text-[#c4b5fd]">
            {headerMeta.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showTypePills && (
            <div className="inline-flex rounded-xl border-2 border-[#13172b] bg-white p-1 dark:border-[#2e3866] dark:bg-[#13172b]">
              {[
                { id: 'all', label: 'All Types' },
                { id: 'text', label: 'Text', icon: FileText },
                { id: 'canvas', label: 'Flowchart', icon: Workflow },
                { id: 'mermaid', label: 'Mermaid', icon: GitBranch },
              ].map((pill) => {
                const active = typeSubFilter === pill.id;
                const Icon = pill.icon;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setTypeSubFilter(pill.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                      active
                        ? 'bg-[#2563eb] text-white'
                        : 'text-[#13172b] hover:bg-[#efe3ca] dark:text-[#c4b5fd] dark:hover:bg-[#262c47]'
                    }`}
                  >
                    {Icon && <Icon className="h-3 w-3" />}
                    {pill.label}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={fetchNotes}
            title="Refresh notes"
            className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-[#13172b] hover:bg-[#5eead4] dark:bg-[#13172b] dark:text-[#fbf5e8] dark:hover:bg-[#2563eb]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="toon-panel mb-6 flex items-center justify-between gap-3 rounded-xl bg-[#fee2e2] p-4 text-sm font-bold text-[#991b1b]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchNotes}
            className="toon-btn rounded-lg bg-[#dc2626] px-3 py-1 text-xs font-extrabold text-white hover:bg-[#b91c1c]"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading / Empty / Grid */}
      {loading ? (
        <LoadingSkeleton />
      ) : filteredNotes.length === 0 ? (
        <EmptyState
          filter={filter}
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          onCreateNote={createNote}
        />
      ) : (
        <div className="space-y-8">
          {pinnedNotes.length > 0 && (
            <section>
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border-2 border-[#13172b] bg-[#ff6b35] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-[2px_2px_0px_#13172b]">
                <Pin className="h-3.5 w-3.5" />
                Pinned ({pinnedNotes.length})
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {pinnedNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onOpen={(id) => navigate(`/notes/${id}`)}
                    onTogglePin={togglePin}
                    onDelete={(id) => setDeleteTargetId(id)}
                  />
                ))}
              </div>
            </section>
          )}

          {otherNotes.length > 0 && (
            <section>
              {pinnedNotes.length > 0 && (
                <div className="mb-3 inline-flex items-center rounded-full border-2 border-[#13172b] bg-[#fbf5e8] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#13172b] shadow-[2px_2px_0px_#13172b] dark:border-[#2e3866] dark:bg-[#1b2240] dark:text-[#c4b5fd]">
                  Others ({otherNotes.length})
                </div>
              )}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {otherNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onOpen={(id) => navigate(`/notes/${id}`)}
                    onTogglePin={togglePin}
                    onDelete={(id) => setDeleteTargetId(id)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#13172b]/60 p-4 backdrop-blur-sm">
          <div className="toon-panel w-full max-w-sm rounded-2xl bg-[#fbf5e8] p-5 dark:bg-[#1b2240]">
            <h2 className="text-base font-black text-[#13172b] dark:text-[#fbf5e8]">
              Delete this note?
            </h2>
            <p className="mt-1.5 text-xs font-medium text-[#262c47] dark:text-[#c4b5fd]">
              This action cannot be undone. The note and any attached reminder will be permanently
              removed.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="toon-btn rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#13172b] dark:bg-[#13172b] dark:text-[#fbf5e8]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="toon-btn rounded-xl bg-[#ef4444] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#dc2626]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
