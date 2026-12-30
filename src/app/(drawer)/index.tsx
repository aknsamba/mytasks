import { Ionicons } from '@expo/vector-icons';
import { router, useNavigation } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useLayoutEffect, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Task, useStore } from '../../store';

function group(t: Task) {
  if (t.due === undefined) return 'No date';
  const days = Math.round(
    (new Date(t.due).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000,
  );
  return days < 0 ? 'Overdue' : days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : 'Later';
}

export default function HomeScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { tasks, filter, colors, toggleDone, updateTask, formatTime } = useStore();
  const [undo, setUndo] = useState<Task | null>(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({
      header: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.header,
          paddingTop: insets.top, height: insets.top + 64 }}>
          <Pressable accessibilityLabel="Open menu" style={s.side}
            onPress={() => (navigation as any).openDrawer()}>
            <Ionicons name="menu" size={28} color="#fff" />
          </Pressable>
          <View style={{ flex: 1, alignItems: 'center' }}>
            {searching ? (
              <TextInput autoFocus onChangeText={setQuery} placeholder="Search tasks"
                placeholderTextColor="#ffffffaa" style={s.search} />
            ) : (
              <>
                <Text style={s.title}>Tasks</Text>
                <Text numberOfLines={1} style={s.subtitle}>{filter}</Text>
              </>
            )}
          </View>
          <Pressable accessibilityLabel={searching ? 'Close search' : 'Search'} style={s.side}
            onPress={() => { setSearching(!searching); setQuery(''); }}>
            <Ionicons name={searching ? 'close' : 'search'} size={24} color="#fff" />
          </Pressable>
        </View>
      ),
    });
  }, [navigation, filter, colors, searching, insets.top]);

  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), 4000);
    return () => clearTimeout(timer);
  }, [undo]);

  const visible = tasks
    .filter((t) =>
      filter === 'Finished' ? t.done : !t.done && (filter === 'All Lists' || t.list === filter),
    )
    .filter((t) => t.title.toLowerCase().includes(query.trim().toLowerCase()));
  const sections = ['Overdue', 'Today', 'Tomorrow', 'Later', 'No date']
    .map((title) => ({ title, data: visible.filter((t) => group(t) === title) }))
    .filter((section) => section.data.length > 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SectionList
        sections={sections}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 120, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="checkmark-circle" size={64} color={colors.muted} />
            <Text style={{ color: colors.muted, fontSize: 18 }}>No tasks</Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text style={{ color: colors.primary, fontWeight: '700', marginVertical: 8 }}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <Pressable
            style={[s.card, { backgroundColor: colors.card }]}
            onPress={() => router.push({ pathname: '/new-task', params: { id: item.id } })}>
            <Pressable accessibilityLabel="Tick task" hitSlop={12}
              onPress={() => { toggleDone(item.id); setUndo(item); }}>
              <Ionicons name={item.done ? 'checkbox' : 'square-outline'} size={24} color={colors.muted} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: '600' }}>{item.title}</Text>
              {item.due !== undefined && (
                <Text style={{ color: colors.primary }}>
                  {new Date(item.due).toDateString()}
                  {item.hasTime &&
                    ', ' + formatTime(item.due)}
                  {item.repeat && ' · ' + item.repeat}
                </Text>
              )}
            </View>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{item.list}</Text>
          </Pressable>
        )}
      />
      {undo && (
        <View style={s.snack}>
          <Text style={{ color: '#fff' }}>Task updated</Text>
          <Pressable onPress={() => { updateTask(undo.id, undo); setUndo(null); }}>
            <Text style={{ color: '#7FE0CB', fontWeight: '700' }}>Undo</Text>
          </Pressable>
        </View>
      )}
      <Pressable
        accessibilityLabel="New task"
        style={[s.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/new-task')}>
        <Ionicons name="add" size={32} color="#fff" />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  subtitle: { color: '#fff', opacity: 0.8 },
  side: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  search: { alignSelf: 'stretch', color: '#fff', fontSize: 18 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 14, marginBottom: 14, elevation: 3 },
  snack: {
    position: 'absolute', left: 12, right: 12, bottom: 130, flexDirection: 'row',
    justifyContent: 'space-between', backgroundColor: '#2B2F33', padding: 18, borderRadius: 8,
  },
  fab: {
    position: 'absolute', right: 20, bottom: 40, width: 72, height: 72, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', elevation: 4,
  },
});
