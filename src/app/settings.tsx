import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, Share, Switch, Text, View } from 'react-native';
import { useStore } from '../store';

export default function SettingsScreen() {
  const { colors, dark, toggleTheme, settings, changeSetting } = useStore();

  const row = (icon: ComponentProps<typeof Ionicons>['name'], label: string, right: ReactNode,
    onPress?: () => void) => (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56 }}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={{ flex: 1, color: colors.text, fontSize: 16 }}>{label}</Text>
      {right}
    </Pressable>
  );

  const card = (title: string, children: ReactNode) => (
    <View style={{ gap: 8 }}>
      <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>{title}</Text>
      <View style={{ backgroundColor: colors.card, borderRadius: 14, paddingHorizontal: 16, elevation: 3 }}>
        {children}
      </View>
    </View>
  );

  const value = (text: string) => <Text style={{ color: colors.muted }}>{text}</Text>;
  const toggle = (key: keyof typeof settings) => (
    <Switch value={settings[key]} onValueChange={(v) => changeSetting(key, v)}
      trackColor={{ true: colors.primary }} />
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 20 }}>
      {card('General', <>
        {row(dark ? 'moon-outline' : 'sunny-outline', 'Theme', value(dark ? 'Dark' : 'Light'), toggleTheme)}
        {row('time-outline', 'Time format', value(settings.use24h ? '24-hour' : '12-hour'),
          () => changeSetting('use24h', !settings.use24h))}
      </>)}
      {card('Notification', <>
        {row('volume-high-outline', 'Sound', toggle('sound'))}
        {row('phone-portrait-outline', 'Vibration', toggle('vibration'))}
      </>)}
      {card('Advanced', row('trash-outline', 'Confirm before deleting', toggle('confirmDelete')))}
      {card('About', <>
        {row('share-social-outline', 'Invite friends to the app', null,
          () => Share.share({ message: 'Try My Tasks, a to-do list app by aknsamba.' }))}
        {row('information-circle-outline', 'Version', value(Constants.expoConfig?.version ?? '1.0.0'))}
      </>)}
    </ScrollView>
  );
}
