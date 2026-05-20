import { router } from "expo-router";
import { Dumbbell, Flame, PlayCircle, Timer, TrendingUp } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { GlassCard } from "@/components/glass-card";
import { GlowButton } from "@/components/glow-button";
import { FadeInView } from "@/components/motion";
import { Screen } from "@/components/screen";
import { SectionTitle } from "@/components/section-title";
import { TopBar } from "@/components/top-bar";
import { UpgradeCard } from "@/components/upgrade-card";
import { recommendWorkout, workoutById, type WorkoutLog } from "@/data/workouts";
import { getStreak, useAppStore } from "@/state/app-store";
import { hasPremiumAccess } from "@/state/premium";
import { accents, colors, radii } from "@/theme/theme";
import { buildCurrentWeekCalendar, formatSessionDate, getLocalDateKey } from "@/utils/date";

const barTones = [accents.focus, accents.energy, accents.recovery, accents.achievement, accents.focus, accents.energy, accents.recovery];

export default function ProgressScreen() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const logs = useAppStore((state) => state.logs);
  const profile = useAppStore((state) => state.profile);
  const session = useAppStore((state) => state.session);
  const premium = useAppStore((state) => state.premium);
  const nextWorkout = recommendWorkout(profile);
  const totalMinutes = logs.reduce((sum, log) => sum + log.minutes, 0);
  const totalSets = logs.reduce((sum, log) => sum + (log.completedSets ?? log.exercisesCompleted), 0);
  const totalVolume = logs.reduce((sum, log) => sum + (log.totalVolume ?? 0), 0);
  const streak = getStreak(logs);
  const week = buildCurrentWeekCalendar(new Date());
  const bars = getWeeklyMinutes(logs, week.map((day) => day.dateKey));
  const premiumActive = hasPremiumAccess(premium);

  if (!hasHydrated) return null;

  return (
    <Screen>
      <TopBar />
      <FadeInView>
        <SectionTitle title="Your" accent="progress" />
      </FadeInView>
      <FadeInView delay={70}>
        <Text style={{ color: colors.muted, fontSize: 18 }}>
          Real stats from finished workouts, logged sets, and saved volume.
        </Text>
      </FadeInView>
      <FadeInView delay={130}>
        <GlassCard>
          <View style={{ gap: 22 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Weekly minutes</Text>
              <Text style={{ color: colors.muted, fontWeight: "800" }}>This week</Text>
            </View>
            <View style={{ height: 170, flexDirection: "row", alignItems: "flex-end", gap: 18 }}>
              {week.map((day, index) => (
                <View key={day.dateKey} style={{ flex: 1, alignItems: "center", gap: 8 }}>
                  <Text style={{ color: colors.ink, fontWeight: "900" }}>{bars[index]}</Text>
                  <AnimatedBar
                    height={bars[index]}
                    active={bars[index] > 0}
                    delay={index * 55}
                    color={barTones[index].base}
                    soft={barTones[index].soft}
                  />
                  <Text
                    style={{
                      color: day.isToday ? barTones[index].deep : colors.muted,
                      fontWeight: day.isToday ? "900" : "700"
                    }}
                  >
                    {day.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </GlassCard>
      </FadeInView>
      <FadeInView delay={210} style={{ flexDirection: "row", gap: 12 }}>
        <Metric icon={<Dumbbell color="white" size={25} />} label="Workouts" value={String(logs.length)} color={colors.coral} />
        <Metric icon={<Timer color="white" size={25} />} label="Minutes" value={String(totalMinutes)} color={colors.mint} />
        <Metric icon={<Flame color="white" size={25} />} label="Streak" value={String(streak)} color={colors.amber} />
      </FadeInView>
      {premiumActive ? (
        <FadeInView delay={245} style={{ flexDirection: "row", gap: 12 }}>
          <Metric icon={<Dumbbell color="white" size={25} />} label="Sets" value={String(totalSets)} color={colors.indigo} />
          <Metric icon={<TrendingUp color="white" size={25} />} label="Volume" value={formatCompact(totalVolume)} color={colors.steel} />
        </FadeInView>
      ) : (
        <FadeInView delay={245}>
          <UpgradeCard
            title="Unlock deeper progress"
            text="Free keeps your workouts, minutes, and streak visible. Premium adds volume, full history, and richer insight."
            bullets={["Volume and set-level depth", "Full workout history", "Advanced progress signals"]}
            cta="Unlock progress"
            onPress={() =>
              router.push({
                pathname: "/paywall",
                params: {
                  feature: "advanced_progress",
                  source: "progress-tab",
                  returnTo: "/(tabs)/progress"
                }
              } as never)
            }
          />
        </FadeInView>
      )}
      <FadeInView delay={280} style={{ flexDirection: "row", gap: 12 }}>
        <GlassCard style={{ flex: 1 }}>
          <View style={{ gap: 12 }}>
            <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Current streak</Text>
            <Text style={{ color: colors.muted }}>{streak > 0 ? "Keep the chain alive." : "Finish a workout to start."}</Text>
            <View
              style={{
                width: 58,
                height: 58,
                borderRadius: radii.pill,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: accents.achievement.soft
              }}
            >
              <Flame color={colors.amberDeep} size={30} />
            </View>
            <Text style={{ color: colors.amberDeep, fontSize: 42, fontWeight: "900" }}>
              {streak} <Text style={{ color: colors.muted, fontSize: 22 }}>days</Text>
            </Text>
          </View>
        </GlassCard>
        <GlassCard style={{ flex: 1, borderColor: accents.recovery.line }}>
          <View style={{ gap: 8 }}>
            <TrendingUp color={colors.mint} size={30} />
            <Text style={{ color: colors.ink, fontSize: 21, fontWeight: "900" }}>
              {logs.length ? "Your effort is compounding." : "No padded numbers"}
            </Text>
            <Text style={{ color: colors.muted }}>
              {logs.length ? `${formatCompact(totalVolume)} lb logged so far.` : "Stats appear after real sessions, not placeholders."}
            </Text>
          </View>
        </GlassCard>
      </FadeInView>
      <FadeInView delay={330}>
        <GlassCard>
          <View style={{ gap: 14 }}>
            <Text style={{ color: colors.ink, fontSize: 22, fontWeight: "900" }}>Workout history</Text>
            {logs.length === 0 ? (
              <View style={{ gap: 14 }}>
                <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 23 }}>
                  Finish one guided session and this becomes your training journal with sets, minutes, volume, and notes.
                </Text>
                <GlowButton variant="energy" icon={PlayCircle} onPress={() => router.push(`/session/${session?.workoutId ?? nextWorkout.id}`)}>
                  {session ? "Resume session" : "Start first session"}
                </GlowButton>
              </View>
            ) : (
              logs.slice(0, premiumActive ? 5 : 3).map((log) => <HistoryRow key={log.id} log={log} premiumActive={premiumActive} />)
            )}
          </View>
        </GlassCard>
      </FadeInView>
      {!premiumActive && logs.length > 0 ? (
        <FadeInView delay={360}>
          <UpgradeCard
            title="Need the full training journal?"
            text="Premium unlocks complete workout detail, notes, and advanced history beyond the most recent free entries."
            bullets={["Open full history detail", "Keep volume and note review", "See more than the starter timeline"]}
            cta="See premium"
            onPress={() =>
              router.push({
                pathname: "/paywall",
                params: {
                  feature: "unlimited_history",
                  source: "progress-history",
                  returnTo: "/(tabs)/progress"
                }
              } as never)
            }
          />
        </FadeInView>
      ) : null}
    </Screen>
  );
}

function AnimatedBar({ height, active, delay, color, soft }: { height: number; active: boolean; delay: number; color: string; soft: string }) {
  const entrance = useRef(new Animated.Value(0)).current;
  const displayHeight = Math.max(8, Math.min(120, height * 2));

  useEffect(() => {
    entrance.setValue(0);
    Animated.timing(entrance, {
      toValue: 1,
      duration: 420,
      delay,
      useNativeDriver: true
    }).start();
  }, [delay, displayHeight, entrance]);

  return (
    <View style={{ height: 120, justifyContent: "flex-end" }}>
      <Animated.View
        style={{
          width: 30,
          height: displayHeight,
          borderRadius: radii.pill,
          backgroundColor: active ? color : soft,
          boxShadow: active ? "0 10px 26px rgba(76,82,167,0.22)" : "0 8px 18px rgba(111,69,255,0.10)",
          opacity: entrance,
          transform: [
            {
              translateY: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [16, 0]
              })
            }
          ]
        }}
      />
    </View>
  );
}

function Metric({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <GlassCard style={{ flex: 1 }}>
      <View style={{ alignItems: "center", gap: 8, minHeight: 116, justifyContent: "center" }}>
        <View
          style={{
            width: 54,
            height: 54,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: color
          }}
        >
          {icon}
        </View>
        <Text style={{ color: colors.muted, fontSize: 14 }}>{label}</Text>
        <Text style={{ color: colors.ink, fontSize: 30, fontWeight: "900", fontVariant: ["tabular-nums"] }}>
          {value}
        </Text>
      </View>
    </GlassCard>
  );
}

function getWeeklyMinutes(logs: WorkoutLog[], weekDateKeys: string[]) {
  const values = weekDateKeys.map(() => 0);
  const indexByDate = new Map(weekDateKeys.map((dateKey, index) => [dateKey, index]));

  logs.forEach((log) => {
    const index = indexByDate.get(getLocalDateKey(log.date));
    if (index !== undefined) values[index] += log.minutes;
  });

  return values;
}

function formatCompact(value: number) {
  if (value >= 1000) return `${Math.round(value / 100) / 10}k`;
  return String(Math.round(value));
}

function HistoryRow({ log, premiumActive }: { log: WorkoutLog; premiumActive: boolean }) {
  const workout = workoutById(log.workoutId);

  return (
    <Pressable
      onPress={() =>
        premiumActive
          ? router.push(`/history/${log.id}`)
          : router.push({
              pathname: "/paywall",
              params: {
                feature: "unlimited_history",
                source: "history-row",
                returnTo: "/(tabs)/progress"
              }
            } as never)
      }
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: "rgba(102,112,149,0.14)"
      }}
    >
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: radii.md,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: accents.focus.soft
        }}
      >
        <Text style={{ fontSize: 22 }}>{workout?.accent ?? "GO"}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.ink, fontSize: 17, fontWeight: "900" }}>
          {workout?.title ?? "Workout"}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 14 }}>
          {formatSessionDate(log.date)} - {log.minutes} min - {log.completedSets ?? log.exercisesCompleted} sets
        </Text>
      </View>
      <Text style={{ color: colors.mint, fontWeight: "900" }}>{formatCompact(log.totalVolume ?? 0)} lb</Text>
    </Pressable>
  );
}
