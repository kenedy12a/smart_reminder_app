import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { api } from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function registerForPushNotifications(): Promise<string | null> {
  const granted = await requestPermissions();
  if (!granted) return null;

  const token = (await Notifications.getExpoPushTokenAsync()).data;

  try {
    await api.registerDevice(token, Platform.OS === 'ios' ? 'ios' : 'android');
  } catch {}

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Smart Remind',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  return token;
}

export async function scheduleDebtReminder(
  debtId: string,
  title: string,
  body: string,
  triggerDate: Date
): Promise<string> {
  const id = await Notifications.scheduleNotificationAsync({
    content: { title, body, data: { debtId, screen: 'debt' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
  });
  return id;
}

export async function scheduleDueTodayReminder(debts: Array<{ personName: string; amount: number }>) {
  if (debts.length === 0) return;

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(7, 0, 0, 0);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Smart Remind',
      body: `You have ${debts.length} debt(s) due today`,
      data: { screen: 'dashboard' },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: tomorrow },
  });
}

export async function scheduleOverdueAlert(personName: string, amount: number, debtId: string) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Overdue Debt',
      body: `${personName} owes ${amount} — overdue`,
      data: { debtId, screen: 'debt' },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 60 },
  });
}

export async function scheduleWeeklySummary() {
  const now = new Date();
  const nextSunday = new Date(now);
  nextSunday.setDate(now.getDate() + ((7 - now.getDay()) % 7 || 7));
  nextSunday.setHours(18, 0, 0, 0);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Weekly Summary',
      body: 'Your weekly debt summary is ready',
      data: { screen: 'reports' },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: nextSunday },
  });
}

export async function cancelAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function cancelReminder(notificationId: string) {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}
