import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StoreProvider, useStore } from '../store';

const title = (icon: 'list' | 'settings-outline', label: string) => () => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
    <Ionicons name={icon} size={24} color="#fff" />
    <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{label}</Text>
  </View>
);

function Screens() {
  const { colors, ready } = useStore();
  if (!ready) return null;
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.header },
          headerTintColor: '#fff',
          contentStyle: { backgroundColor: colors.bg },
        }}>
        <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
        <Stack.Screen name="new-task" options={{ title: 'New task' }} />
        <Stack.Screen name="lists" options={{ headerTitle: title('list', 'Task Lists') }} />
        <Stack.Screen name="settings" options={{ headerTitle: title('settings-outline', 'Settings') }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StoreProvider>
        <Screens />
      </StoreProvider>
    </GestureHandlerRootView>
  );
}
