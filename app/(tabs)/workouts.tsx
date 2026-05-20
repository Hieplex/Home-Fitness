import { router } from "expo-router";
import { Search } from "lucide-react-native";
import { useDeferredValue, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { GlassCard } from "@/components/glass-card";
import { GlowButton } from "@/components/glow-button";
import { Screen } from "@/components/screen";
import { SectionTitle } from "@/components/section-title";
import { TopBar } from "@/components/top-bar";
import { UpgradeCard } from "@/components/upgrade-card";
import { WorkoutCard } from "@/components/workout-card";
import { recommendWorkout, TrainingPlace, workouts } from "@/data/workouts";
import { useAppStore } from "@/state/app-store";
import { canAccessWorkout, hasPremiumAccess } from "@/state/premium";
import { colors, radii } from "@/theme/theme";

const filters: (TrainingPlace | "all")[] = ["all", "home", "gym"];

export default function WorkoutsScreen() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const profile = useAppStore((state) => state.profile);
  const activePlanId = useAppStore((state) => state.activePlanId);
  const premium = useAppStore((state) => state.premium);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TrainingPlace | "all">("all");
  const deferredQuery = useDeferredValue(query.toLowerCase());
  const freeWorkoutId = activePlanId ?? recommendWorkout(profile).id;
  const visible = workouts.filter((workout) => {
    const matchesFilter = filter === "all" || workout.place === filter;
    const matchesQuery = `${workout.title} ${workout.subtitle}`.toLowerCase().includes(deferredQuery);
    return matchesFilter && matchesQuery;
  });

  if (!hasHydrated) return null;

  return (
    <Screen>
      <TopBar />
      <SectionTitle title="Explore" accent="workouts" />
      <View
        style={{
          height: 58,
          borderRadius: radii.pill,
          backgroundColor: "rgba(255,255,255,0.78)",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.92)",
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 18
        }}
      >
        <Search color={colors.violet} size={24} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search workouts..."
          placeholderTextColor="#9AA2C2"
          style={{ flex: 1, color: colors.ink, fontSize: 17 }}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {filters.map((item) => (
          <Pressable
            key={item}
            onPress={() => setFilter(item)}
            style={{
              paddingHorizontal: 18,
              paddingVertical: 11,
              borderRadius: radii.pill,
              backgroundColor: filter === item ? colors.violet : "rgba(255,255,255,0.76)",
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.9)"
            }}
          >
            <Text style={{ color: filter === item ? "white" : colors.muted, fontWeight: "800", textTransform: "capitalize" }}>{item}</Text>
          </Pressable>
        ))}
      </View>
      {!hasPremiumAccess(premium) ? (
        <UpgradeCard
          title="Your starter path is free"
          text="Browse the full library now. Premium unlocks every program beyond your recommended starter workout."
          bullets={["Full workout library", "Premium plans and progress depth", "Advanced nutrition tools"]}
          cta="See premium"
          onPress={() =>
            router.push({
              pathname: "/paywall",
              params: {
                feature: "full_workout_library",
                source: "workouts-tab",
                returnTo: "/(tabs)/workouts"
              }
            } as never)
          }
        />
      ) : null}
      <View style={{ gap: 16 }}>
        {visible.length ? (
          visible.map((workout, index) => (
            <View key={workout.id} style={{ gap: 8 }}>
              <WorkoutCard workout={workout} index={index} onPress={() => router.push(`/workout/${workout.id}`)} />
              {!canAccessWorkout(premium, workout.id, freeWorkoutId) ? (
                <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "800" }}>
                  Premium program. Preview details, then upgrade to start it.
                </Text>
              ) : null}
            </View>
          ))
        ) : (
          <GlassCard>
            <View style={{ gap: 14, alignItems: "flex-start" }}>
              <Text style={{ color: colors.ink, fontSize: 22, fontWeight: "900" }}>No workouts match this search</Text>
              <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 23 }}>
                Try a broader keyword or clear the place filter to see the full workout library again.
              </Text>
              <GlowButton
                variant="ghost"
                onPress={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                Clear filters
              </GlowButton>
            </View>
          </GlassCard>
        )}
      </View>
    </Screen>
  );
}
