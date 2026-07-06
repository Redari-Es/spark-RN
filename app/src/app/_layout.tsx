import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="ritual/[id]" />
        <Stack.Screen name="complete/[id]" />
        <Stack.Screen name="library/index" />
        <Stack.Screen name="stats/index" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
