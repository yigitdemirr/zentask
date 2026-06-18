/**
 * Local notifications (criterion 6: native device feature).
 * Schedules a reminder at a task's due date. No server needed.
 *
 * Permission handling is explicit: request -> handle denial gracefully,
 * which is what separates a student app from a real one.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Show notifications even when the app is foregrounded.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Ask for notification permission. Returns true if granted.
 * Safe to call multiple times — the OS only prompts once.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) return true;

  if (settings.canAskAgain) {
    const request = await Notifications.requestPermissionsAsync();
    return request.granted;
  }
  // Permanently denied — caller should show a sensible message, not crash.
  return false;
}

/**
 * Schedule a reminder for a task. Returns the notification id (store it on the
 * task so it can be cancelled later), or null if it could not be scheduled.
 */
export async function scheduleTaskReminder(
  taskId: string,
  title: string,
  dueDate: Date,
): Promise<string | null> {
  // Don't schedule reminders in the past.
  if (dueDate.getTime() <= Date.now()) return null;

  const granted = await requestNotificationPermission();
  if (!granted) return null;

  try {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Task due',
        body: title,
        data: { taskId },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: dueDate,
      },
    });
  } catch (err) {
    console.warn('[notifications] Failed to schedule reminder', err);
    return null;
  }
}

export async function cancelReminder(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Already fired or cancelled — nothing to do.
  }
}

/** Android requires a channel for notifications to appear reliably. */
export async function setupAndroidChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Task reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}
