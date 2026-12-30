import * as Notifications from 'expo-notifications';
import { nextDate } from './repeat';
import type { Task } from './store';

type Prefs = { sound: boolean; vibration: boolean };

// also show the reminder while the app is open
Notifications.setNotificationHandler({
  handleNotification: async (n) => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: n.request.content.data?.sound === true,
    shouldSetBadge: false,
  }),
});

async function sync(tasks: Task[], { sound, vibration }: Prefs) {
  // Android fixes a channel's sound and vibration once created, so use one per combination
  const channelId = `reminders-${sound ? 'sound' : 'silent'}-${vibration ? 'vibrate' : 'still'}`;
  await Notifications.setNotificationChannelAsync(channelId, {
    name: `Reminders (${sound ? 'sound' : 'silent'}, ${vibration ? 'vibration' : 'no vibration'})`,
    importance: Notifications.AndroidImportance.HIGH,
    sound: sound ? 'default' : null,
    enableVibrate: vibration,
    vibrationPattern: vibration ? [0, 300, 200, 300] : null,
  });

  let { granted } = await Notifications.getPermissionsAsync();
  if (!granted) ({ granted } = await Notifications.requestPermissionsAsync());
  if (!granted) return;

  // start fresh, so edited, ticked and deleted tasks are handled too
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const t of tasks) {
    if (t.done || !t.hasTime || t.due === undefined) continue;
    let date = t.due;
    // book the next 7 repeats, so reminders continue even if you don't open the app
    let left = t.repeat ? 7 : 1;
    while (t.repeat && date <= Date.now()) date = nextDate(date, t.repeat, t.repeatDay);
    while (left-- > 0 && date > Date.now()) {
      await Notifications.scheduleNotificationAsync({
        content: { title: t.title, body: t.list, sound: sound ? 'default' : false, data: { sound } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId },
      });
      if (t.repeat) date = nextDate(date, t.repeat, t.repeatDay);
    }
  }
}

let queue: Promise<void> = Promise.resolve();

// run one at a time so quick changes don't create duplicate reminders
export function syncReminders(tasks: Task[], prefs: Prefs) {
  queue = queue
    .then(() => sync(tasks, prefs))
    .catch((e) => console.warn('Could not set reminders', e));
}
