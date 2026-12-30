import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { DrawerContentComponentProps, DrawerContentScrollView } from 'expo-router/drawer';
import { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';

type Icon = ComponentProps<typeof Ionicons>['name'];

export default function DrawerMenu(props: DrawerContentComponentProps) {
  const { tasks, lists, filter, setFilter, colors, dark, toggleTheme } = useStore();
  const open = tasks.filter((t) => !t.done);

  const row = (icon: Icon, label: string, onPress: () => void, active = false, count = 0) => (
    <Pressable key={label} onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 14, borderRadius: 28,
        backgroundColor: active ? colors.highlight : 'transparent' }}>
      <Ionicons name={icon} size={24} color={colors.primary} />
      <Text style={{ flex: 1, color: colors.text, fontSize: 16 }}>{label}</Text>
      {count > 0 && (
        <View style={{ minWidth: 28, height: 28, borderRadius: 14, alignItems: 'center',
          justifyContent: 'center', backgroundColor: colors.primary }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>{count}</Text>
        </View>
      )}
    </Pressable>
  );

  const go = (path: '/lists' | '/settings') => () => {
    props.navigation.closeDrawer();
    router.push(path);
  };
  const show = (name: string) => () => { setFilter(name); props.navigation.closeDrawer(); };
  const line = <View style={{ height: 1, backgroundColor: colors.muted, opacity: 0.3, marginVertical: 8 }} />;

  return (
    <DrawerContentScrollView {...props} style={{ backgroundColor: colors.bg }}>
      <View style={{ alignItems: 'center', paddingVertical: 20 }}>
        <View style={{ width: 72, height: 72, borderRadius: 36, alignItems: 'center',
          justifyContent: 'center', backgroundColor: colors.primary, elevation: 4 }}>
          <Ionicons name="checkmark" size={44} color="#fff" />
        </View>
        <Text style={{ color: colors.primary, fontSize: 28, fontWeight: '800', marginTop: 10 }}>My Tasks</Text>
        <Text style={{ color: colors.muted }}>by aknsamba</Text>
      </View>
      {line}
      <Text style={{ color: colors.muted, padding: 14 }}>TASK LISTS</Text>
      {row('home-outline', 'All Lists', show('All Lists'), filter === 'All Lists', open.length)}
      {lists.map((l) =>
        row('list', l, show(l), filter === l, open.filter((t) => t.list === l).length))}
      {row('checkmark-done-outline', 'Finished', show('Finished'), filter === 'Finished')}
      <Pressable onPress={go('/lists')}
        style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, padding: 14 }}>
        <Ionicons name="pencil" size={18} color={colors.primary} />
        <Text style={{ color: colors.primary, fontWeight: '700' }}>Edit</Text>
      </Pressable>
      {line}
      {row('settings-outline', 'Settings', go('/settings'))}
      {line}
      <Pressable onPress={toggleTheme} accessibilityLabel="Switch theme" style={{ alignSelf: 'flex-end', padding: 16 }}>
        <Ionicons name={dark ? 'moon-outline' : 'sunny-outline'} size={28} color={colors.primary} />
      </Pressable>
    </DrawerContentScrollView>
  );
}
