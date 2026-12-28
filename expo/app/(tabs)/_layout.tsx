import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ColorValue } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

function TabIcon({ name, color }: { name: string; color: ColorValue }) {
  return <SymbolView {...symbolProps(name as never)} size={22} tintColor={color} />;
}

export default function TabsLayout() {
  const c = useThemeColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: c.background },
        headerTitleStyle: { color: c.foreground, fontWeight: "700" },
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.mutedForeground,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Idag",
          tabBarLabel: "Idag",
          tabBarIcon: ({ color }) => <TabIcon name="checkmark.circle" color={color} />,
        }}
      />
      <Tabs.Screen
        name="week"
        options={{
          title: "Vecka",
          tabBarLabel: "Vecka",
          tabBarIcon: ({ color }) => <TabIcon name="calendar" color={color} />,
        }}
      />
      <Tabs.Screen
        name="pack"
        options={{
          title: "Packa",
          tabBarLabel: "Packa",
          tabBarIcon: ({ color }) => <TabIcon name="checklist" color={color} />,
        }}
      />
      <Tabs.Screen
        name="family"
        options={{
          title: "Familj",
          tabBarLabel: "Familj",
          tabBarIcon: ({ color }) => <TabIcon name="person.2" color={color} />,
        }}
      />
    </Tabs>
  );
}