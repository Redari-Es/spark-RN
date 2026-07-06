import { Tabs } from 'expo-router';
import { View, Text } from 'react-native';

function TabIcon({ focused, label, icon }: { focused: boolean; label: string; icon: string }) {
  return (
    <View className="items-center justify-center pt-1">
      <Text className={`text-lg ${focused ? '' : 'opacity-40'}`}>{icon}</Text>
      <Text
        className={`text-[10px] mt-0.5 ${
          focused ? 'text-gray-900 font-medium' : 'text-gray-400'
        }`}
      >
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#F0F0F0',
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: '#1A1A1A',
        tabBarInactiveTintColor: '#999999',
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '开始',
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="开始" icon="◉" />
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: '知识库',
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="知识库" icon="▤" />
          ),
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: '统计',
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="统计" icon="◈" />
          ),
        }}
      />
    </Tabs>
  );
}
