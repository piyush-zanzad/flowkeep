import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import NoteEditorSharedBar from '../components/NoteEditorSharedBar';
import TextEditor from '../components/editors/TextEditor';

const CanvasEditor = lazy(() => import('../components/editors/CanvasEditor'));
const MermaidEditor = lazy(() => import('../components/editors/MermaidEditor'));

function EditorLoadingFallback({ label }) {
  return (
    <div className="flex h-[440px] flex-col items-center justify-center gap-3 p-8">
      <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

export default function NoteEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notes, loading, updateNote, deleteNote } = useOutletContext();
  const { addToast } = useToast();

  const note = useMemo(() => notes.find((n) => n.id === id) || null, [notes, id]);

  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftColor, setDraftColor] = useState('default');
  const [draftPinned, setDraftPinned] = useState(false);
  const [draftReminderAt, setDraftReminderAt] = useState(null);
  const [draftIsReminded, setDraftIsReminded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [initializedId, setInitializedId] = useState(null);

  useEffect(() => {
    if (note && note.id !== initializedId) {
      setDraftTitle(note.title || 'Untitled');
      setDraftContent(note.content || '');
      setDraftColor(note.color || 'default');
      setDraftPinned(Boolean(note.is_pinned));
      setDraftReminderAt(note.reminder_at || null);
      setDraftIsReminded(Boolean(note.is_reminded));
      setInitializedId(note.id);
    }
  }, [note, initializedId]);

  useEffect(() => {
    if (note && note.id === initializedId && note.is_reminded !== draftIsReminded) {
      if (note.reminder_at === draftReminderAt) {
        setDraftIsReminded(Boolean(note.is_reminded));
      }
    }
  }, [note, initializedId, draftIsReminded, draftReminderAt]);

  const hasUnsavedChanges = useMemo(() => {
    if (!note) return false;
    return (
      draftTitle !== (note.title || 'Untitled') ||
      draftContent !== (note.content || '') ||
      draftColor !== (note.color || 'default') ||
      draftPinned !== Boolean(note.is_pinned) ||
      (draftReminderAt || null) !== (note.reminder_at || null)
    );
  }, [note, draftTitle, draftContent, draftColor, draftPinned, draftReminderAt]);

  const handleSave = useCallback(async () => {
    if (!note || saving) return;
    setSaving(true);
    const updated = await updateNote(note.id, {
      title: draftTitle.trim() || 'Untitled',
      content: draftContent,
      color: draftColor,
      is_pinned: draftPinned,
      reminder_at: draftReminderAt,
    });
    setSaving(false);

    if (updated) {
      setDraftIsReminded(Boolean(updated.is_reminded));
      addToast({
        type: 'success',
        title: 'Saved changes',
        duration: 2200,
      });
    }
  }, [
    note,
    saving,
    updateNote,
    draftTitle,
    draftContent,
    draftColor,
    draftPinned,
    draftReminderAt,
    addToast,
  ]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave]);

  const handleDelete = async () => {
    if (!note) return;
    const ok = await deleteNote(note.id);
    if (ok) {
      navigate('/', { replace: true });
    }
  };

  if ((loading && !note) || (note && initializedId !== note.id)) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading note...</p>
        </div>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Note not found</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          This note may have been deleted or belongs to a different account.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Notes
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#fbf5e8]/92 backdrop-blur-sm dark:bg-[#13172b]/92">
      <div className="border-b-2 border-[#13172b] bg-[#efe3ca]/90 px-4 py-2 dark:border-[#2e3866] dark:bg-[#1b2240]/90 sm:px-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#13172b] hover:text-[#2563eb] dark:text-[#c4b5fd] dark:hover:text-[#5eead4]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Notes
        </button>
      </div>

      <NoteEditorSharedBar
        noteType={note.note_type}
        color={draftColor}
        onColorChange={setDraftColor}
        isPinned={draftPinned}
        onTogglePin={() => setDraftPinned((p) => !p)}
        reminderAt={draftReminderAt}
        isReminded={draftIsReminded}
        onReminderChange={(val) => {
          setDraftReminderAt(val);
          setDraftIsReminded(false);
        }}
        onSave={handleSave}
        onDelete={handleDelete}
        onClose={() => navigate('/')}
        saving={saving}
        hasUnsavedChanges={hasUnsavedChanges}
      />

      <div className="flex min-h-0 flex-1 flex-col">
        {note.note_type === 'text' && (
          <TextEditor
            noteId={note.id}
            noteColor={draftColor}
            title={draftTitle}
            onTitleChange={setDraftTitle}
            content={draftContent}
            onContentChange={setDraftContent}
          />
        )}

        {note.note_type === 'canvas' && (
          <Suspense fallback={<EditorLoadingFallback label="Loading Visual Flowchart editor..." />}>
            <CanvasEditor
              key={note.id}
              title={draftTitle}
              onTitleChange={setDraftTitle}
              content={draftContent}
              onContentChange={setDraftContent}
            />
          </Suspense>
        )}

        {note.note_type === 'mermaid' && (
          <Suspense fallback={<EditorLoadingFallback label="Loading Mermaid diagram engine..." />}>
            <MermaidEditor
              title={draftTitle}
              onTitleChange={setDraftTitle}
              content={draftContent}
              onContentChange={setDraftContent}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}
