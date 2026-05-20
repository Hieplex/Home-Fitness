import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { Flame, Lightbulb, PlayCircle, StretchHorizontal, Timer } from "lucide-react-native";
import { GlassCard } from "@/components/glass-card";
import { GlowButton } from "@/components/glow-button";
import { Screen } from "@/components/screen";
import { SectionTitle } from "@/components/section-title";
import { TopBar } from "@/components/top-bar";
import { WorkoutCard } from "@/components/workout-card";
import { recommendWorkout, workoutById } from "@/data/workouts";
import { getStreak, useAppStore } from "@/state/app-store";
import { calculateSessionSummary } from "@/state/session-utils";
import { buildCurrentWeekCalendar, formatSessionDate, getLocalDateKey } from "@/utils/date";
import { accents, colors, glowShadow, gradients, radii } from "@/theme/theme";

export default function HomeScreen() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const profile = useAppStore((state) => state.profile);
  const activePlanId = useAppStore((state) => state.activePlanId);
  const logs = useAppStore((state) => state.logs);
  const session = useAppStore((state) => state.session);
  const plan = recommendWorkout(profile);
  const activeWorkout = session ? workoutById(session.workoutId) : null;
  const sessionSummary = session ? calculateSessionSummary(session) : null;
  const weeklyTarget = profile?.daysPerWeek ?? 4;
  const completedDateKeys = new Set(logs.map((log) => getLocalDateKey(log.date)));
  const completed = buildCurrentWeekCalendar(new Date()).filter((day) => completedDateKeys.has(day.dateKey)).length;
  const streak = getStreak(logs);
  const latestLog = logs[0];
  const bestHour = getMostCommonWorkoutHour(logs);

  if (!hasHydrated) return null;

  if (!profile) {
    return (
      <Screen>
        <TopBar />
        <SectionTitle title="Today's" accent="plan" />
        <GlassCard>
          <View style={{ gap: 12 }}>
            <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900" }}>Finish onboarding to unlock your plan</Text>
            <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 22 }}>
              This tab only shows real workout guidance after your place, goal, and level are set.
            </Text>
          </View>
        </GlassCard>
        <GlowButton variant="energy" onPress={() => router.replace("/onboarding")}>
          Complete onboarding
        </GlowButton>
      </Screen>
    );
  }

  return (
    <Screen>
      <TopBar />
      <SectionTitle eyebrow={`Hi ${profile?.name ?? "Alex"}`} title="Today's" accent="plan" />
      <GlassCard>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
          <View
            style={{
              width: 122,
              height: 122,
              borderRadius: radii.pill,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(255,255,255,0.78)",
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.94)",
              ...glowShadow
            }}
          >
            <LinearGradient
              colors={gradients.achievement}
              style={{
                position: "absolute",
                width: 122,
                height: 122,
                borderRadius: radii.pill,
                opacity: 0.18
              }}
            />
            <View
              style={{
                width: 94,
                height: 94,
                borderRadius: radii.pill,
                borderWidth: 10,
                borderColor: accents.achievement.line,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(255,255,255,0.78)"
              }}
            >
              <Text style={{ color: colors.ink, fontSize: 28, fontWeight: "900", fontVariant: ["tabular-nums"], letterSpacing: -0.8 }}>
                {completed}/{weeklyTarget}
              </Text>
              <Text style={{ color: colors.muted, textAlign: "center", fontSize: 12, lineHeight: 14, fontWeight: "700" }}>days{"\n"}this week</Text>
            </View>
          </View>
          <View style={{ flex: 1, gap: 9 }}>
            <Text style={{ color: colors.ink, fontSize: 24, lineHeight: 29, fontWeight: "900", letterSpacing: -0.4 }}>Keep it going!</Text>
            <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 22, fontWeight: "600" }}>
              {latestLog
                ? `Last workout: ${formatSessionDate(latestLog.date)}`
                : "Your first finished session starts your streak and progress history."}
            </Text>
            <View
              style={{
                alignSelf: "flex-start",
                paddingHorizontal: 13,
                paddingVertical: 8,
                borderRadius: radii.pill,
                backgroundColor: accents.achievement.soft,
                borderWidth: 1,
                borderColor: colors.line
              }}
            >
              <Text style={{ color: accents.achievement.deep, fontSize: 15, fontWeight: "900" }}>
                {streak > 0 ? `${streak} day streak` : "No streak yet"}
              </Text>
            </View>
          </View>
        </View>
      </GlassCard>

      {session && activeWorkout && sessionSummary ? (
        <GlassCard selected>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <View
              style={{
                width: 58,
                height: 58,
                borderRadius: radii.pill,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.coral,
                ...glowShadow
              }}
            >
              <PlayCircle color="white" size={30} />
            </View>
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Session in progress</Text>
              <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 20 }}>
                {activeWorkout.title} - {sessionSummary.completedSets}/{sessionSummary.totalSets} sets logged
              </Text>
            </View>
          </View>
        </GlassCard>
      ) : null}

      <GlowButton variant="energy" icon={session ? PlayCircle : undefined} onPress={() => router.push(`/session/${session?.workoutId ?? activePlanId ?? plan.id}`)}>
        {session ? "Resume workout" : "Start workout"}
      </GlowButton>

      <WorkoutCard featured workout={plan} onPress={() => router.push(`/workout/${plan.id}`)} />

      <View style={{ flexDirection: "row", gap: 10 }}>
        <MiniAction icon={Flame} title="Warm up" subtitle="5 min" accent="energy" active />
        <MiniAction icon={StretchHorizontal} title="Stretch" subtitle="7 min" accent="recovery" />
        <MiniAction icon={Lightbulb} title="Quick tips" subtitle="3 min" accent="achievement" />
      </View>

      <GlassCard>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View
            style={{
              width: 58,
              height: 58,
              borderRadius: radii.pill,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: accents.focus.soft,
              borderWidth: 1,
              borderColor: colors.line
            }}
          >
            <Timer color={accents.focus.deep} size={29} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.86} style={{ color: colors.ink, fontSize: 20, fontWeight: "900", letterSpacing: -0.2 }}>
              {bestHour !== null ? `Best time: ${formatHour(bestHour)}` : "Best time: still learning"}
            </Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 20, fontWeight: "600" }}>
              {bestHour !== null
                ? "Based on when you actually finish workouts in this app."
                : "No timing pattern yet. Finish a few sessions before the app suggests a best time."}
            </Text>
          </View>
        </View>
      </GlassCard>
    </Screen>
  );
}

function getMostCommonWorkoutHour(logs: { date: string }[]) {
  if (logs.length === 0) return null;

  const counts = new Map<number, number>();

  logs.forEach((log) => {
    const hour = new Date(log.date).getHours();
    counts.set(hour, (counts.get(hour) ?? 0) + 1);
  });

  return [...counts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0] ?? null;
}

function formatHour(hour: number) {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric" }).format(new Date(2026, 0, 1, hour));
}

function MiniAction({
  icon: Icon,
  title,
  subtitle,
  accent,
  active = false
}: {
  icon: typeof Flame;
  title: string;
  subtitle: string;
  accent: "energy" | "recovery" | "achievement";
  active?: boolean;
}) {
  const tone = accents[accent];
  return (
    <GlassCard style={{ flex: 1 }} padded>
      <View style={{ alignItems: "center", gap: 8, minHeight: 116, justifyContent: "center" }}>
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: active ? tone.base : tone.soft,
            borderWidth: 1,
            borderColor: active ? "rgba(255,255,255,0.64)" : tone.line,
            ...(active ? glowShadow : {})
          }}
        >
          <Icon color={active ? "white" : tone.deep} size={27} />
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.78} style={{ color: colors.ink, fontWeight: "900", textAlign: "center", fontSize: 14 }}>
          {title}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "700" }}>{subtitle}</Text>
      </View>
    </GlassCard>
  );
}
