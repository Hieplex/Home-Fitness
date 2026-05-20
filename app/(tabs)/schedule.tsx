import { router } from "expo-router";
import { Calendar, Clock, Dumbbell, Play } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { GlassCard } from "@/components/glass-card";
import { GlowButton } from "@/components/glow-button";
import { Screen } from "@/components/screen";
import { SectionTitle } from "@/components/section-title";
import { TopBar } from "@/components/top-bar";
import { buildWeeklyPlan, getNextPlannedWorkout, type PlannedWorkout } from "@/data/plan-utils";
import { workouts } from "@/data/workouts";
import { useAppStore } from "@/state/app-store";
import { accents, colors, radii } from "@/theme/theme";

const days: PlannedWorkout["day"][] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const calendarTones = [accents.energy, accents.recovery, accents.achievement, accents.focus];

export default function ScheduleScreen() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const profile = useAppStore((state) => state.profile);
  const weeklyPlan = buildWeeklyPlan(profile, workouts);
  const next = getNextPlannedWorkout(weeklyPlan);
  const today = new Date();
  const currentMonth = today.toLocaleString("en-US", { month: "long", year: "numeric" });
  const calendarDays = buildMonthCalendar(today, weeklyPlan);

  if (!hasHydrated) return null;

  if (!profile) {
    return (
      <Screen>
        <TopBar />
        <SectionTitle title="Workout" accent="schedule" />
        <GlassCard>
          <View style={{ gap: 12 }}>
            <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900" }}>Set up your plan before using the schedule</Text>
            <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 22 }}>
              The recurring template preview only becomes meaningful after onboarding captures your place, goal, and level.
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
      <SectionTitle title="Workout" accent="schedule" />
      <Text style={{ color: colors.muted, fontSize: 18 }}>
        This is a recurring template preview built from your place, goal, and experience level.
      </Text>
      <GlassCard>
        <View style={{ gap: 16 }}>
          <Text style={{ color: colors.ink, fontSize: 23, fontWeight: "900", textAlign: "center" }}>
            {currentMonth}
          </Text>
          <View style={{ flexDirection: "row" }}>
            {days.map((day) => (
              <Text key={day} style={{ flex: 1, color: colors.muted, fontWeight: "800", textAlign: "center" }}>
                {day}
              </Text>
            ))}
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 12 }}>
            {calendarDays.map((day, index) => {
              const tone = calendarTones[index % calendarTones.length];
              const activeTone = day.planIndex >= 0 ? calendarTones[day.planIndex % calendarTones.length] : tone;
              return (
                <View key={day.key} style={{ width: "14.28%", alignItems: "center" }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: radii.pill,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: day.isPlanned ? activeTone.base : day.isToday ? activeTone.soft : "transparent",
                      borderWidth: day.isToday ? 1 : 0,
                      borderColor: colors.lineStrong,
                      opacity: day.inCurrentMonth ? 1 : 0.42,
                      boxShadow: day.isPlanned ? "0 0 18px rgba(76,82,167,0.22)" : undefined
                    }}
                  >
                    <Text
                      style={{
                        color: day.isPlanned ? "white" : day.inCurrentMonth ? colors.ink : "#AEB5CE",
                        fontSize: 17,
                        fontWeight: "800"
                      }}
                    >
                      {day.dayNumber}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </GlassCard>

      {next ? (
        <GlowButton variant="energy" icon={Play} onPress={() => router.push(`/session/${next.workout.id}`)}>
          Start next: {next.workout.title}
        </GlowButton>
      ) : null}

      {weeklyPlan.map((item, index) => {
        const tone = calendarTones[index % calendarTones.length];
        return (
          <GlassCard key={`${item.day}-${item.workout.id}`}>
            <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
              <Pressable onPress={() => router.push(`/workout/${item.workout.id}`)} style={{ flex: 1, flexDirection: "row", gap: 14, alignItems: "center" }}>
                <View
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: radii.md,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: tone.soft,
                    borderWidth: 1,
                    borderColor: tone.line
                  }}
                >
                  <Calendar color={tone.deep} size={28} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>
                    {item.day} - {item.workout.title}
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 16 }}>
                    {item.workout.subtitle} - {item.workout.minutes} min
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 7, marginTop: 6 }}>
                    <Clock color={tone.base} size={17} />
                    <Text style={{ color: tone.deep, fontWeight: "800" }}>{item.time}</Text>
                  </View>
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Start ${item.workout.title}`}
                onPress={() => router.push(`/session/${item.workout.id}`)}
                hitSlop={10}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: radii.pill,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: tone.base
                }}
              >
                <Dumbbell color="white" size={22} />
              </Pressable>
            </View>
          </GlassCard>
        );
      })}
    </Screen>
  );
}

function buildMonthCalendar(today: Date, weeklyPlan: PlannedWorkout[]) {
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const leadingDays = firstDay.getDay();
  const trailingDays = 6 - lastDay.getDay();
  const startDate = new Date(year, month, 1 - leadingDays);
  const totalDays = leadingDays + lastDay.getDate() + trailingDays;
  const planByDay = new Map(weeklyPlan.map((item, index) => [item.day, index]));

  return Array.from({ length: totalDays }, (_, index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    const dayLabel = days[date.getDay()];
    const planIndex = planByDay.get(dayLabel) ?? -1;
    const inCurrentMonth = date.getMonth() === month;

    return {
      key: date.toISOString(),
      dayNumber: date.getDate(),
      inCurrentMonth,
      isToday: inCurrentMonth && date.getDate() === today.getDate(),
      isPlanned: inCurrentMonth && planIndex >= 0,
      planIndex
    };
  });
}
