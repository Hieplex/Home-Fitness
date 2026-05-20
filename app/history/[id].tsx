import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Dumbbell, Timer, TrendingUp } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { GlassCard } from "@/components/glass-card";
import { Screen } from "@/components/screen";
import { UpgradeCard } from "@/components/upgrade-card";
import { exerciseById, workoutById } from "@/data/workouts";
import { useAppStore } from "@/state/app-store";
import { hasPremiumAccess } from "@/state/premium";
import { colors, radii } from "@/theme/theme";

export default function HistoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const log = useAppStore((state) => state.logs.find((item) => item.id === id));
  const premium = useAppStore((state) => state.premium);
  const workout = log ? workoutById(log.workoutId) : null;

  if (!hasHydrated) return null;

  if (!log) {
    return (
      <Screen>
        <Header title="Workout history" />
        <GlassCard>
          <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900" }}>Workout not found</Text>
          <Text style={{ color: colors.muted, fontSize: 16, marginTop: 8 }}>This saved session may have been removed.</Text>
        </GlassCard>
      </Screen>
    );
  }

  if (!hasPremiumAccess(premium)) {
    return (
      <Screen>
        <Header title="Workout history" />
        <GlassCard>
          <View style={{ gap: 10 }}>
            <Text style={{ color: colors.ink, fontSize: 26, fontWeight: "900" }}>{workout?.title ?? "Workout"} saved</Text>
            <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 23 }}>
              Your free plan keeps recent progress visible. Premium unlocks full set-by-set history, notes, and volume review.
            </Text>
          </View>
        </GlassCard>
        <UpgradeCard
          title="Unlock full history"
          text="Review every completed set, note, and workout detail across your saved training journal."
          bullets={["Exercise-level history", "Session notes and volume", "Full progress journal"]}
          cta="Unlock history"
          onPress={() =>
            router.push({
              pathname: "/paywall",
              params: {
                feature: "unlimited_history",
                source: "history-detail",
                returnTo: `/history/${log.id}`
              }
            } as never)
          }
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title="Workout history" />
      <GlassCard>
        <View style={{ gap: 14 }}>
          <Text style={{ color: colors.violet, fontSize: 18, fontWeight: "900" }}>
            {new Date(log.date).toLocaleString()}
          </Text>
          <Text style={{ color: colors.ink, fontSize: 34, lineHeight: 38, fontWeight: "900" }}>
            {workout?.accent ?? "WK"} {workout?.title ?? "Workout"}
          </Text>
          <Text style={{ color: colors.muted, fontSize: 17, lineHeight: 24 }}>
            {workout?.subtitle ?? "Completed workout session"}
          </Text>
        </View>
      </GlassCard>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <Metric icon={<Timer color="white" size={23} />} label="Minutes" value={String(log.minutes)} />
        <Metric icon={<Dumbbell color="white" size={23} />} label="Sets" value={String(log.completedSets ?? log.exercisesCompleted)} />
        <Metric icon={<TrendingUp color="white" size={23} />} label="Volume" value={`${Math.round(log.totalVolume ?? 0)}`} />
      </View>

      {log.exerciseLogs?.map((exerciseLog) => {
        const exercise = exerciseById(exerciseLog.exerciseId);
        const completedSets = exerciseLog.sets.filter((set) => set.completed);

        return (
          <GlassCard key={exerciseLog.exerciseId}>
            <View style={{ gap: 12 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.ink, fontSize: 21, fontWeight: "900" }}>
                    {exercise?.emoji ?? "EX"} {exercise?.name ?? "Exercise"}
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 15 }}>
                    {completedSets.length}/{exerciseLog.sets.length} sets - RPE {exerciseLog.rpe ?? "-"}
                  </Text>
                </View>
              </View>
              {exerciseLog.sets.map((set) => (
                <View
                  key={set.id}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingVertical: 10,
                    borderTopWidth: 1,
                    borderTopColor: "rgba(102,112,149,0.14)"
                  }}
                >
                  <Text style={{ color: colors.ink, fontWeight: "900" }}>Set {set.setNumber}</Text>
                  <Text style={{ color: set.completed ? colors.success : colors.muted, fontWeight: "900" }}>
                    {set.completed ? "Done" : "Skipped"}
                  </Text>
                  <Text style={{ color: colors.muted, fontWeight: "800" }}>
                    {set.seconds ? `${set.seconds}s` : `${set.reps ?? 0} reps`} - {set.weight > 0 ? `${set.weight} lb` : "Bodyweight"}
                  </Text>
                </View>
              ))}
              {exerciseLog.notes ? (
                <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>Note: {exerciseLog.notes}</Text>
              ) : null}
            </View>
          </GlassCard>
        );
      })}
    </Screen>
  );
}

function Header({ title }: { title: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Pressable
        onPress={() => router.back()}
        style={{
          width: 56,
          height: 56,
          borderRadius: radii.pill,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(255,255,255,0.78)"
        }}
      >
        <ArrowLeft color={colors.violet} size={26} />
      </Pressable>
      <Text style={{ color: colors.ink, fontSize: 22, fontWeight: "900" }}>{title}</Text>
      <View style={{ width: 56 }} />
    </View>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <GlassCard style={{ flex: 1 }}>
      <View style={{ alignItems: "center", gap: 8 }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.violet
          }}
        >
          {icon}
        </View>
        <Text style={{ color: colors.muted, fontSize: 13 }}>{label}</Text>
        <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900", fontVariant: ["tabular-nums"] }}>
          {value}
        </Text>
      </View>
    </GlassCard>
  );
}
