import { Ionicons } from '@expo/vector-icons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Button, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { Repeat, REPEATS } from '../repeat';
import { useStore } from '../store';

export default function NewTaskScreen() {
  'use no memo'; // stops React Compiler rewriting this screen
  const { tasks, lists, filter, addTask, updateTask, deleteTask, colors, settings, formatTime } = useStore();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const task = tasks.find((t) => t.id === id); // undefined for a new task
  const saved = task?.due !== undefined ? new Date(task.due) : null;
  const [title, setTitle] = useState(task?.title ?? '');
  const [list, setList] = useState(task?.list ?? (lists.includes(filter) ? filter : 'Default'));
  const [date, setDate] = useState<Date | null>(saved);
  const [time, setTime] = useState<Date | null>(task?.hasTime ? saved : null);

  const [repeat, setRepeat] = useState<Repeat | undefined>(task?.repeat);
  const [batch, setBatch] = useState(false);

  function pick(mode: 'date' | 'time') {
    DateTimePickerAndroid.open({
      mode,
      value: (mode === 'date' ? date : time) ?? new Date(),
      minimumDate: mode === 'date' ? new Date() : undefined,
      is24Hour: settings.use24h,
      onChange: (event, chosen) => {
        if (event.type !== 'set' || !chosen) return; // Cancel was pressed
        if (mode === 'date') setDate(chosen);
        else setTime(chosen);
      },
    });
  }

  function save() {
    if (!title.trim()) return;
    let due: number | undefined;
    if (date || time) {
      const d = new Date(date ?? new Date()); // a time with no date means today
      if (time) d.setHours(time.getHours(), time.getMinutes(), 0, 0);
      while (repeat === 'Mon-Fri' && (d.getDay() === 0 || d.getDay() === 6)) d.setDate(d.getDate() + 1);
      due = d.getTime();
    }
    const values = {
      title: title.trim(), list, due, hasTime: !!time,
      repeat: due === undefined ? undefined : repeat,
      // keep the original day of the month unless you pick a new date
      repeatDay: due === undefined ? undefined
        : task?.repeatDay && date?.getTime() === task.due ? task.repeatDay : new Date(due).getDate(),
    };
    if (task) updateTask(task.id, values);
    else if (batch) {
      title.split('\n').map((line) => line.trim()).filter(Boolean)
        .forEach((line) => addTask({ ...values, title: line }));
    } else addTask(values);
    router.back();
  }

  function remove() {
    const run = () => { if (task) deleteTask(task.id); router.back(); };
    if (!settings.confirmDelete) return run();
    Alert.alert('Delete this task?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: run },
    ]);
  }

  const box = { backgroundColor: colors.card, padding: 16, borderRadius: 12 };

  const field = (icon: 'calendar-outline' | 'time-outline', label: string, onPress: () => void) => (
    <Pressable onPress={onPress} style={[box, { flexDirection: 'row', gap: 12, alignItems: 'center' }]}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={{ color: colors.text, fontSize: 16 }}>{label}</Text>
    </Pressable>
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: task ? 'Edit task' : 'New task' }} />
      <TextInput value={title} onChangeText={setTitle} multiline={batch}
        placeholder={batch ? 'One task per line' : 'What is to be done?'}
        placeholderTextColor={colors.muted} autoFocus={!task}
        style={[box, { color: colors.text, fontSize: 18 }]} />

      {!task && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Switch value={batch} onValueChange={setBatch} trackColor={{ true: colors.primary }} />
          <Text style={{ color: colors.text }}>Add in batch mode</Text>
        </View>
      )}

      {field('calendar-outline', date ? date.toDateString() : 'Set date', () => pick('date'))}
      {field('time-outline',
        time ? formatTime(time.getTime()) : 'Set time',
        () => pick('time'))}
      {(date || time) && (
        <Pressable onPress={() => { setDate(null); setTime(null); setRepeat(undefined); }}>
          <Text style={{ color: colors.primary }}>Clear date and time</Text>
        </Pressable>
      )}

      {(date || time) && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[undefined, ...REPEATS].map((r) => (
            <Pressable key={r ?? 'none'} onPress={() => setRepeat(r)}
              style={{ padding: 10, borderRadius: 20, backgroundColor: r === repeat ? colors.highlight : colors.card }}>
              <Text style={{ color: colors.text }}>{r ?? 'No repeat'}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {lists.map((name) => (
          <Pressable key={name} onPress={() => setList(name)}
            style={{ padding: 10, borderRadius: 20, backgroundColor: name === list ? colors.highlight : colors.card }}>
            <Text style={{ color: colors.text }}>{name}</Text>
          </Pressable>
        ))}
      </View>
      <Button title="Save task" color={colors.primary} onPress={save} />
      {task && (
        <Button title="Delete task" color="#C0392B"
          onPress={remove} />
      )}
    </ScrollView>
  );
}