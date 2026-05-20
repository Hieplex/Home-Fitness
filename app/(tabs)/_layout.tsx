import { Tabs } from "expo-router";
import { CalendarDays, Dumbbell, Home, Sparkles, TrendingUp, User } from "lucide-react-native";
import { colors } from "@/theme/theme";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.violet,
        tabBarInactiveTintColor: "#7D86AA",
        tabBarStyle: {
          height: 82,
          paddingTop: 10,
          paddingBottom: 10,
          marginHorizontal: 14,
          marginBottom: 10,
          borderRadius: 28,
          position: "absolute",
          borderTopWidth: 0,
          backgroundColor: "#FFFFFF",
          boxShadow: "0 -12px 34px rgba(76,82,167,0.16)"
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "700" }
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: ({ color }) => <Home color={color} size={24} /> }} />
      <Tabs.Screen name="workouts" options={{ title: "Workouts", tabBarIcon: ({ color }) => <Dumbbell color={color} size={24} /> }} />
      <Tabs.Screen name="schedule" options={{ title: "Plan", tabBarIcon: ({ color }) => <CalendarDays color={color} size={24} /> }} />
      <Tabs.Screen name="progress" options={{ title: "Progress", tabBarIcon: ({ color }) => <TrendingUp color={color} size={24} /> }} />
      <Tabs.Screen name="coach" options={{ title: "Nutrition", tabBarIcon: ({ color }) => <Sparkles color={color} size={24} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color }) => <User color={color} size={24} /> }} />
    </Tabs>
  );
}
