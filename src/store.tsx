import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { nextDate, Repeat } from './repeat';
import { syncReminders } from './notifications';
import { light, dark as darkColors } from './theme';

export type Task = { id: string; title: string; list: string; due?: number; hasTime?: boolean; repeat?: Repeat; repeatDay?: number; done: boolean };

const KEY = 'todo-v1';
const DEFAULT_SETTINGS = { use24h: false, sound: true, vibration: true, confirmDelete: true };
const DEFAULT_LISTS = ['Default', 'Personal', 'Shopping', 'Wishlist', 'Work'];

function useStoreValue() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [lists, setLists] = useState(DEFAULT_LISTS);
  const [dark, setDark] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [filter, setFilter] = useState('All Lists');
  const [ready, setReady] = useState(false);
  const [canSave, setCanSave] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const data = JSON.parse(raw);
          setTasks(data.tasks);
          setLists(data.lists);
          setDark(data.dark);
          setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
        }
        setCanSave(true); // stays false after a failed read, so data isn't overwritten
      })
      .catch((e) => console.warn('Could not load tasks', e))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!canSave) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ tasks, lists, dark, settings }))
      .catch((e) => console.warn('Could not save tasks', e));
  }, [tasks, lists, dark, settings, canSave]);

  useEffect(() => {
    if (canSave) syncReminders(tasks, settings);
  }, [tasks, settings, canSave]);

  return {
    tasks, lists, dark, filter, ready, setFilter,
    settings,
    changeSetting: (key: keyof typeof DEFAULT_SETTINGS, value: boolean) =>
      setSettings((s) => ({ ...s, [key]: value })),
    formatTime: (ms: number) =>
      new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: !settings.use24h }),
    colors: dark ? darkColors : light,
    toggleTheme: () => setDark((d) => !d),
    addTask: (t: Omit<Task, 'id' | 'done'>) =>
      setTasks((all) => [...all, { ...t, id: `${Date.now()}-${Math.random()}`, done: false }]),
    updateTask: (id: string, changes: Partial<Task>) =>
      setTasks((all) => all.map((t) => (t.id === id ? { ...t, ...changes } : t))),
    deleteTask: (id: string) => setTasks((all) => all.filter((t) => t.id !== id)),
    addList: (name: string) => setLists((all) => [...all, name]),
    renameList: (from: string, to: string) => {
      setLists((all) => all.map((l) => (l === from ? to : l)));
      setTasks((all) => all.map((t) => (t.list === from ? { ...t, list: to } : t)));
      setFilter((f) => (f === from ? to : f));
    },
    deleteList: (name: string) => {
      setLists((all) => all.filter((l) => l !== name));
      setTasks((all) => all.filter((t) => t.list !== name));
      setFilter((f) => (f === name ? 'All Lists' : f));
    },
    toggleDone: (id: string) =>
      setTasks((all) =>
        all.map((t) => {
          if (t.id !== id) return t;
          if (t.done || !t.repeat || t.due === undefined) return { ...t, done: !t.done };
          let due = t.due; // a repeating task moves to its next date instead of finishing
          do due = nextDate(due, t.repeat, t.repeatDay);
          while (due <= Date.now());
          return { ...t, due };
        })),
  };
}

const Context = createContext<ReturnType<typeof useStoreValue> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <Context.Provider value={useStoreValue()}>{children}</Context.Provider>;
}

export const useStore = () => useContext(Context)!;
