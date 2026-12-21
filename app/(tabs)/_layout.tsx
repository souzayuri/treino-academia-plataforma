import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { useColors } from "@/hooks/use-colors";

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 62 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        headerShown: false,
        tabBarButton: HapticTab,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Hoje",
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={26} name="arm-flex" color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="programa"
        options={{
          title: "Programa",
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={26} name="calendar-month-outline" color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="historico"
        options={{
          title: "Histórico",
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={26} name="chart-timeline-variant" color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="medidas"
        options={{
          title: "Medidas",
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={26} name="tape-measure" color={color as string} />,
        }}
      />
    </Tabs>
  );
}
