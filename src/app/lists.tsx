import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Button, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useStore } from '../store';

export default function ListsScreen() {
  const { lists, tasks, colors, addList, renameList, deleteList } = useStore();
  const [editing, setEditing] = useState<string | null>(null); // '' means a new list
  const [name, setName] = useState('');

  const open = (list: string) => { setEditing(list); setName(list); };

  function save() {
    const next = name.trim();
    if (!next || next === editing) return setEditing(null);
    if ([...lists, 'All Lists', 'Finished'].includes(next)) return Alert.alert('That name is taken');
    if (editing) renameList(editing, next);
    else addList(next);
    setEditing(null);
  }

  const confirmDelete = (list: string) =>
    Alert.alert('Are you sure?', 'All tasks from the list will also be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteList(list) },
    ]);

  const icon = (n: 'pencil' | 'trash-outline', label: string, onPress: () => void) => (
    <Pressable accessibilityLabel={label} hitSlop={8} onPress={onPress} style={{ padding: 8 }}>
      <Ionicons name={n} size={22} color={colors.primary} />
    </Pressable>
  );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120, gap: 14 }}>
        {lists.map((list) => {
          const count = tasks.filter((t) => t.list === list && !t.done).length;
          return (
            <View key={list} style={{ flexDirection: 'row', alignItems: 'center', padding: 16,
              borderRadius: 14, backgroundColor: colors.card, elevation: 3 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>{list}</Text>
                <Text style={{ color: count ? colors.primary : colors.muted }}>
                  {count ? `Tasks: ${count}` : 'No tasks'}
                </Text>
              </View>
              {list !== 'Default' && (
                <>
                  {icon('pencil', `Rename ${list}`, () => open(list))}
                  {icon('trash-outline', `Delete ${list}`, () => confirmDelete(list))}
                </>
              )}
            </View>
          );
        })}
      </ScrollView>

      <Pressable accessibilityLabel="New list" onPress={() => open('')}
        style={{ position: 'absolute', right: 20, bottom: 40, width: 72, height: 72, borderRadius: 20,
          alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, elevation: 4 }}>
        <Ionicons name="add" size={32} color="#fff" />
      </Pressable>

      <Modal visible={editing !== null} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <View style={{ flex: 1, justifyContent: 'center', padding: 32, backgroundColor: '#0008' }}>
          <View style={{ backgroundColor: colors.card, borderRadius: 20, padding: 20, gap: 16 }}>
            <Text style={{ color: colors.primary, fontSize: 20 }}>{editing ? 'Rename list' : 'New list'}</Text>
            <TextInput value={name} onChangeText={setName} autoFocus placeholder="Enter list name"
              placeholderTextColor={colors.muted}
              style={{ color: colors.text, borderWidth: 1, borderColor: colors.muted, borderRadius: 8, padding: 12 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>
              <Button title="Cancel" color={colors.muted} onPress={() => setEditing(null)} />
              <Button title="Save" color={colors.primary} onPress={save} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
