import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../context/ToastContext';
import { formatReminderDate } from '../lib/noteUtils';

export function useReminderChecker({ notes, markReminded, onOpenNote }) {
  const { addToast } = useToast();
  const processingRef = useRef(new Set());
  const notesRef = useRef(notes);
  notesRef.current = notes;

  const [permission, setPermission] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      addToast({
        type: 'info',
        title: 'Browser notifications unavailable',
        message: 'Your browser does not support desktop notifications. In-app alerts will still work.',
      });
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        addToast({
          type: 'success',
          title: 'Desktop notifications enabled',
          message: 'You will receive browser alerts when reminders are due.',
        });
      } else if (result === 'denied') {
        addToast({
          type: 'info',
          title: 'Desktop notifications blocked',
          message: 'In-app reminder alerts remain active while FlowKeep is open.',
        });
      }
      return result;
    } catch {
      return permission;
    }
  }, [addToast, permission]);

  const checkDueReminders = useCallback(async () => {
    const currentNotes = notesRef.current || [];
    if (!currentNotes.length) return;

    const now = Date.now();
    const dueNotes = currentNotes.filter((note) => {
      if (!note.reminder_at || note.is_reminded) return false;
      if (processingRef.current.has(note.id)) return false;
      const reminderMs = new Date(note.reminder_at).getTime();
      return !Number.isNaN(reminderMs) && reminderMs <= now;
    });

    for (const note of dueNotes) {
      processingRef.current.add(note.id);
      try {
        const updated = await markReminded(note.id);
        if (updated) {
          const timeText = formatReminderDate(note.reminder_at);
          if (
            typeof window !== 'undefined' &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            try {
              const notification = new Notification(`FlowKeep Reminder: ${note.title}`, {
                body: `Due ${timeText} (${note.note_type} note)`,
                tag: `flowkeep-reminder-${note.id}`,
              });
              notification.onclick = () => {
                window.focus();
                onOpenNote?.(note.id);
              };
            } catch {
              // Ignore desktop notification instantiation issues in restricted contexts
            }
          }

          addToast({
            type: 'reminder',
            title: `Reminder: ${note.title}`,
            message: `Scheduled for ${timeText}`,
            duration: 9000,
            actionLabel: onOpenNote ? 'Open note' : undefined,
            onAction: onOpenNote ? () => onOpenNote(note.id) : undefined,
          });
        }
      } finally {
        processingRef.current.delete(note.id);
      }
    }
  }, [markReminded, addToast, onOpenNote]);

  useEffect(() => {
    checkDueReminders();
    const intervalId = setInterval(() => {
      checkDueReminders();
    }, 30000);
    return () => clearInterval(intervalId);
  }, [checkDueReminders, notes.length]);

  return {
    notificationPermission: permission,
    requestNotificationPermission: requestPermission,
  };
}
