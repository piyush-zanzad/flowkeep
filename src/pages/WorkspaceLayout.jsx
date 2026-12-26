import { Suspense, lazy, useCallback, useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useNotes } from '../hooks/useNotes';
import { useReminderChecker } from '../hooks/useReminderChecker';
import { getReminderStatus } from '../lib/noteUtils';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import SetupBanner from '../components/SetupBanner';

const RetroCityScene = lazy(() => import('../components/RetroCityScene'));

export default function WorkspaceLayout() {
  const { user, isConfigured, signOut } = useAuth();
  const { theme, cityBackdrop } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const {
    notes,
    loading,
    error,
    fetchNotes,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
    markReminded,
  } = useNotes();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleOpenNote = useCallback(
    (noteId) => {
      navigate(`/notes/${noteId}`);
    },
    [navigate]
  );

  const { notificationPermission, requestNotificationPermission } = useReminderChecker({
    notes,
    markReminded,
    onOpenNote: handleOpenNote,
  });

  const handleCreateNote = useCallback(
    async (noteType) => {
      const created = await createNote(noteType);
      if (created) {
        addToast({
          type: 'success',
          title: 'Created new note',
          duration: 2200,
        });
        navigate(`/notes/${created.id}`);
      }
    },
    [createNote, addToast, navigate]
  );

  const handleSignOut = async () => {
    try {
      await signOut();
      addToast({ type: 'info', title: 'Signed out' });
      navigate('/login', { replace: true });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Sign out failed',
        message: err?.message,
      });
    }
  };

  const counts = useMemo(() => {
    let pinned = 0;
    let reminders = 0;
    let overdue = 0;
    let canvas = 0;
    let mermaid = 0;

    for (const note of notes) {
      if (note.is_pinned) pinned += 1;
      if (note.reminder_at) {
        reminders += 1;
        if (getReminderStatus(note).state === 'overdue') {
          overdue += 1;
        }
      }
      if (note.note_type === 'canvas') canvas += 1;
      if (note.note_type === 'mermaid') mermaid += 1;
    }

    return {
      all: notes.length,
      pinned,
      reminders,
      overdue,
      canvas,
      mermaid,
    };
  }, [notes]);

  return (
    <div className="relative flex h-screen overflow-hidden bg-[#dff8ff] dark:bg-[#13172b]">
      {cityBackdrop && (
        <Suspense fallback={null}>
          <RetroCityScene
            darkMode={theme === 'dark'}
            interactive={false}
            className="fixed inset-0 z-0 h-full w-full opacity-95"
          />
        </Suspense>
      )}

      <div className="relative z-10 flex h-full w-full overflow-hidden">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          counts={counts}
          onCreateNote={handleCreateNote}
          userEmail={user?.email}
          onSignOut={handleSignOut}
        />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <TopBar
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onCreateNote={handleCreateNote}
            notificationPermission={notificationPermission}
            onRequestNotificationPermission={requestNotificationPermission}
          />

          <main
            className={`flex-1 overflow-y-auto ${
              cityBackdrop
                ? 'bg-[#fbf5e8]/55 backdrop-blur-[2px] dark:bg-[#13172b]/65'
                : 'bg-[#f6f1e4] dark:bg-[#13172b]'
            }`}
          >
            {!isConfigured && (
              <div className="px-4 pt-4 sm:px-6">
                <SetupBanner />
              </div>
            )}

            <Outlet
              context={{
                notes,
                loading,
                error,
                fetchNotes,
                createNote: handleCreateNote,
                updateNote,
                deleteNote,
                togglePin,
                searchQuery,
                setSearchQuery,
              }}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
