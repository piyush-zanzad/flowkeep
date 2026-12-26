import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getStarterContentForType } from '../lib/noteUtils';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function useNotes() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNotes = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !user) {
      setNotes([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('notes')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('updated_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      addToast({
        type: 'error',
        title: 'Failed to load notes',
        message: fetchError.message,
      });
    } else {
      setNotes(data || []);
    }
    setLoading(false);
  }, [user, addToast]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const createNote = useCallback(
    async (noteType = 'text', overrides = {}) => {
      if (!supabase || !user) {
        addToast({
          type: 'error',
          title: 'Cannot create note',
          message: 'Please sign in with Supabase configured first.',
        });
        return null;
      }

      const defaultTitles = {
        text: 'Untitled Note',
        canvas: 'Untitled Flowchart',
        mermaid: 'Untitled Diagram',
      };

      const payload = {
        user_id: user.id,
        title: overrides.title || defaultTitles[noteType] || 'Untitled',
        note_type: noteType,
        content:
          overrides.content !== undefined
            ? overrides.content
            : getStarterContentForType(noteType),
        color: overrides.color || 'default',
        is_pinned: Boolean(overrides.is_pinned),
        reminder_at: overrides.reminder_at || null,
        is_reminded: false,
      };

      const { data, error: insertError } = await supabase
        .from('notes')
        .insert(payload)
        .select()
        .single();

      if (insertError) {
        addToast({
          type: 'error',
          title: 'Could not create note',
          message: insertError.message,
        });
        return null;
      }

      setNotes((prev) => [data, ...prev]);
      return data;
    },
    [user, addToast]
  );

  const updateNote = useCallback(
    async (noteId, updates, { silent = false } = {}) => {
      if (!supabase || !user) return null;

      const patch = { ...updates };
      if (Object.prototype.hasOwnProperty.call(patch, 'reminder_at')) {
        if (!patch.reminder_at) {
          patch.reminder_at = null;
          patch.is_reminded = false;
        } else if (!Object.prototype.hasOwnProperty.call(patch, 'is_reminded')) {
          patch.is_reminded = false;
        }
      }

      const { data, error: updateError } = await supabase
        .from('notes')
        .update(patch)
        .eq('id', noteId)
        .select()
        .single();

      if (updateError) {
        if (!silent) {
          addToast({
            type: 'error',
            title: 'Save failed',
            message: updateError.message,
          });
        }
        return null;
      }

      setNotes((prev) => prev.map((n) => (n.id === noteId ? data : n)));
      return data;
    },
    [user, addToast]
  );

  const deleteNote = useCallback(
    async (noteId) => {
      if (!supabase || !user) return false;

      const { error: deleteError } = await supabase
        .from('notes')
        .delete()
        .eq('id', noteId);

      if (deleteError) {
        addToast({
          type: 'error',
          title: 'Delete failed',
          message: deleteError.message,
        });
        return false;
      }

      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      addToast({
        type: 'success',
        title: 'Note deleted',
        message: 'The note has been permanently removed.',
      });
      return true;
    },
    [user, addToast]
  );

  const togglePin = useCallback(
    async (note) => {
      if (!note) return null;
      const nextPinned = !note.is_pinned;
      const updated = await updateNote(note.id, { is_pinned: nextPinned });
      if (updated) {
        addToast({
          type: 'info',
          title: nextPinned ? 'Pinned to top' : 'Unpinned',
          duration: 2200,
        });
      }
      return updated;
    },
    [updateNote, addToast]
  );

  const markReminded = useCallback(
    async (noteId) => {
      return updateNote(noteId, { is_reminded: true }, { silent: true });
    },
    [updateNote]
  );

  return {
    notes,
    loading,
    error,
    fetchNotes,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
    markReminded,
  };
}
