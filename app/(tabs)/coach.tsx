import { router } from "expo-router";
import { Droplets, Flame, PlayCircle, Shield, Sparkles } from "lucide-react-native";
import { Text, View } from "react-native";
import { FadeInView } from "@/components/motion";
import { GlassCard } from "@/components/glass-card";
import { GlowButton } from "@/components/glow-button";
import { Screen } from "@/components/screen";
import { SectionTitle } from "@/components/section-title";
import { TopBar } from "@/components/top-bar";
import { UpgradeCard } from "@/components/upgrade-card";
import { buildWeeklyPlan, getNextPlannedWorkout } from "@/data/plan-utils";
import { buildNutritionGuide } from "@/data/nutrition";
import { recommendWorkout, workoutById, workouts } from "@/data/workouts";
import { useAppStore } from "@/state/app-store";
import { hasPremiumAccess } from "@/state/premium";
import { accents, colors, radii } from "@/theme/theme";

export default function CoachScreen() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const profile = useAppStore((state) => state.profile);
  const activePlanId = useAppStore((state) => state.activePlanId);
  const session = useAppStore((state) => state.session);
  const premium = useAppStore((state) => state.premium);

  if (!hasHydrated) return null;

  if (!profile) {
    return (
      <Screen>
        <TopBar />
        <SectionTitle title="Daily" accent="nutrition" />
        <GlassCard>
          <View style={{ gap: 12 }}>
            <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900" }}>Finish onboarding to unlock meal guidance</Text>
            <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 22 }}>
              Nutrition guidance is built from your place, goal, training level, and workout schedule.
            </Text>
          </View>
        </GlassCard>
        <GlowButton variant="energy" onPress={() => router.replace("/onboarding")}>
          Complete onboarding
        </GlowButton>
      </Screen>
    );
  }

  const plan = buildWeeklyPlan(profile, workouts);
  const todayPlan = getPlannedWorkoutForToday(plan, new Date());
  const nextPlanned = getNextPlannedWorkout(plan, new Date());
  const sessionWorkout = session ? workoutById(session.workoutId) : null;
  const fallbackWorkout = workoutById(activePlanId ?? "") ?? nextPlanned?.workout ?? recommendWorkout(profile);
  const activeWorkout = sessionWorkout ?? todayPlan?.workout ?? fallbackWorkout;
  const trainingDay = Boolean(sessionWorkout || todayPlan);
  const guide = buildNutritionGuide(profile, activeWorkout, { trainingDay });
  const contextLabel = sessionWorkout
    ? "Session in progress"
    : todayPlan
      ? `${todayPlan.day} training day`
      : "Recovery day";
  const workoutLabel = sessionWorkout
    ? sessionWorkout.title
    : todayPlan?.workout.title ?? nextPlanned?.workout.title ?? activeWorkout.title;
  const groceryList = [...new Set(guide.meals.flatMap((meal) => meal.foods).concat(guide.micronutrients.flatMap((item) => item.foods)))];
  const premiumActive = hasPremiumAccess(premium);
  const swaps = guide.meals.map((meal) => ({
    slot: meal.slot,
    suggestion:
      meal.slot === "Breakfast"
        ? "Use a faster version with yogurt, oats, fruit, and the same protein target."
        : meal.slot === "Lunch"
          ? "Swap to a wrap, bowl, or soup while keeping the same protein + carb balance."
          : meal.slot === "Snack"
            ? "Use fruit + dairy or a quick shake if appetite is low."
            : "Build dinner around protein first, then one easy carb and one green vegetable."
  }));

  return (
    <Screen>
      <TopBar />
      <FadeInView>
        <SectionTitle title="Daily" accent="nutrition" />
      </FadeInView>
      <FadeInView delay={70}>
        <Text style={{ color: colors.muted, fontSize: 17, lineHeight: 24 }}>
          Menu guidance built from your plan and goal. It stays honest about what the app actually knows.
        </Text>
      </FadeInView>

      <FadeInView delay={130}>
        <GlassCard selected>
          <View style={{ gap: 16 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              <GuideChip label={contextLabel} tone="focus" />
              <GuideChip label={guide.focusLabel} tone="recovery" />
              <GuideChip label={profile.goal === "build-muscle" ? "Muscle support" : profile.goal === "lose-weight" ? "Lean cut" : "Steady fuel"} tone="achievement" />
            </View>
            <View style={{ gap: 6 }}>
              <Text style={{ color: colors.ink, fontSize: 28, lineHeight: 32, fontWeight: "900", letterSpacing: -0.5 }}>{guide.title}</Text>
              <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 23 }}>{guide.subtitle}</Text>
            </View>
            <View
              style={{
                padding: 16,
                borderRadius: radii.lg,
                backgroundColor: "rgba(255,255,255,0.68)",
                borderWidth: 1,
                borderColor: colors.line
              }}
            >
              <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.8 }}>
                Today&apos;s workout context
              </Text>
              <Text style={{ color: colors.ink, fontSize: 21, fontWeight: "900", marginTop: 6 }}>{workoutLabel}</Text>
              <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 21, marginTop: 6 }}>
                {trainingDay
                  ? "Meals are slightly heavier in protein and workout-supporting carbs."
                  : `No heavy session is scheduled today. This menu keeps recovery moving before ${nextPlanned?.workout.title ?? activeWorkout.title}.`}
              </Text>
              <Text style={{ color: accents.focus.deep, fontSize: 13, lineHeight: 19, fontWeight: "700", marginTop: 8 }}>
                Based on your goal, level, training place, and the workout pattern saved in this app.
              </Text>
            </View>
          </View>
        </GlassCard>
      </FadeInView>

      <FadeInView delay={200} style={{ flexDirection: "row", gap: 12 }}>
        <NutritionMetric label="Est. calories" value={`${guide.calories}`} hint="kcal" tone="energy" icon={<Flame color="white" size={24} />} />
        <NutritionMetric label="Protein" value={`${guide.proteinGrams}g`} hint="target" tone="recovery" icon={<Sparkles color="white" size={24} />} />
      </FadeInView>
      <FadeInView delay={250} style={{ flexDirection: "row", gap: 12 }}>
        <NutritionMetric label="Carbs" value={`${guide.carbsGrams}g`} hint="fuel" tone="achievement" icon={<Sparkles color="white" size={24} />} />
        <NutritionMetric label="Water" value={`${guide.hydrationLiters}L`} hint="minimum" tone="focus" icon={<Droplets color="white" size={24} />} />
      </FadeInView>

      <FadeInView delay={300}>
        <GlassCard>
          <View style={{ gap: 14 }}>
            <Text style={{ color: colors.ink, fontSize: 23, fontWeight: "900" }}>Recovery nutrients</Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>{guide.recoveryNote}</Text>
            {guide.micronutrients.map((item) => (
              <View
                key={item.name}
                style={{
                  gap: 6,
                  paddingTop: 14,
                  borderTopWidth: 1,
                  borderTopColor: "rgba(102,112,149,0.14)"
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: radii.pill,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: accents.focus.soft
                    }}
                  >
                    <Shield color={accents.focus.deep} size={20} />
                  </View>
                  <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900" }}>{item.name}</Text>
                </View>
                <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 21 }}>{item.why}</Text>
                <Text style={{ color: accents.focus.deep, fontSize: 14, fontWeight: "700" }}>{item.foods.join(" - ")}</Text>
              </View>
            ))}
          </View>
        </GlassCard>
      </FadeInView>

      <FadeInView delay={360}>
        <GlassCard>
          <View style={{ gap: 14 }}>
            <Text style={{ color: colors.ink, fontSize: 23, fontWeight: "900" }}>Menu for the day</Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>
              Meals are examples. Swap foods inside the same protein-carb-veg pattern if needed.
            </Text>
            {guide.meals.map((meal) => (
              <MealRow key={meal.slot} meal={meal} />
            ))}
          </View>
        </GlassCard>
      </FadeInView>

      <FadeInView delay={430}>
        <GlassCard>
          <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21 }}>{guide.disclaimer}</Text>
        </GlassCard>
      </FadeInView>

      {premiumActive ? (
        <>
          <FadeInView delay={470}>
            <GlassCard>
              <View style={{ gap: 14 }}>
                <Text style={{ color: colors.ink, fontSize: 23, fontWeight: "900" }}>Premium meal swaps</Text>
                <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>
                  Keep the same nutrition pattern even when time, budget, or appetite changes.
                </Text>
                {swaps.map((swap) => (
                  <View key={swap.slot} style={{ gap: 4, paddingTop: 12, borderTopWidth: 1, borderTopColor: "rgba(8,17,48,0.08)" }}>
                    <Text style={{ color: accents.focus.deep, fontSize: 13, fontWeight: "900", textTransform: "uppercase" }}>{swap.slot}</Text>
                    <Text style={{ color: colors.ink, fontSize: 16, fontWeight: "800" }}>{swap.suggestion}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>
          </FadeInView>
          <FadeInView delay={520}>
            <GlassCard>
              <View style={{ gap: 14 }}>
                <Text style={{ color: colors.ink, fontSize: 23, fontWeight: "900" }}>Premium grocery list</Text>
                <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>
                  A simple shopping list built from today&apos;s guide and recovery nutrient targets.
                </Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                  {groceryList.map((item) => (
                    <View
                      key={item}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: radii.pill,
                        backgroundColor: "rgba(255,255,255,0.92)",
                        borderWidth: 1,
                        borderColor: "rgba(8,17,48,0.08)"
                      }}
                    >
                      <Text style={{ color: colors.ink, fontSize: 13, fontWeight: "800" }}>{item}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </GlassCard>
          </FadeInView>
        </>
      ) : (
        <FadeInView delay={470}>
          <UpgradeCard
            title="Unlock meal swaps and grocery planning"
            text="Today&apos;s guide stays free. Premium adds meal alternatives and a ready-to-shop grocery list built from your plan."
            bullets={["Meal swaps for busy days", "Daily grocery list", "Richer nutrition workflow"]}
            cta="Unlock nutrition"
            onPress={() =>
              router.push({
                pathname: "/paywall",
                params: {
                  feature: "nutrition_guidance",
                  source: "nutrition-tab",
                  returnTo: "/(tabs)/coach"
                }
              } as never)
            }
          />
        </FadeInView>
      )}

      <GlowButton
        variant={trainingDay ? "energy" : "recovery"}
        icon={PlayCircle}
        onPress={() =>
          trainingDay
            ? router.push(`/session/${session?.workoutId ?? activeWorkout.id}`)
            : router.push("/(tabs)/schedule")
        }
      >
        {trainingDay ? (session ? "Resume workout" : "Start workout") : "See weekly plan"}
      </GlowButton>
    </Screen>
  );
}

function getPlannedWorkoutForToday(plan: ReturnType<typeof buildWeeklyPlan>, today: Date) {
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
  const dayLabel = labels[today.getDay()];

  return plan.find((item) => item.day === dayLabel);
}

function GuideChip({ label, tone }: { label: string; tone: keyof typeof accents }) {
  const accent = accents[tone];

  return (
    <View
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: radii.pill,
        backgroundColor: accent.soft,
        borderWidth: 1,
        borderColor: accent.line
      }}
    >
      <Text style={{ color: accent.deep, fontSize: 13, fontWeight: "900" }}>{label}</Text>
    </View>
  );
}

function NutritionMetric({
  icon,
  label,
  value,
  hint,
  tone
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
  tone: keyof typeof accents;
}) {
  const accent = accents[tone];

  return (
    <GlassCard style={{ flex: 1 }}>
      <View style={{ minHeight: 132, justifyContent: "center", gap: 10 }}>
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: accent.base
          }}
        >
          {icon}
        </View>
        <Text style={{ color: colors.muted, fontSize: 14, fontWeight: "700" }}>{label}</Text>
        <Text style={{ color: colors.ink, fontSize: 28, fontWeight: "900", letterSpacing: -0.4 }}>{value}</Text>
        <Text style={{ color: accent.deep, fontSize: 13, fontWeight: "800" }}>{hint}</Text>
      </View>
    </GlassCard>
  );
}

function MealRow({
  meal
}: {
  meal: {
    slot: string;
    title: string;
    calories: number;
    foods: string[];
    reason: string;
  };
}) {
  return (
    <View
      style={{
        gap: 8,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: "rgba(102,112,149,0.14)"
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.8 }}>{meal.slot}</Text>
          <Text style={{ color: colors.ink, fontSize: 19, fontWeight: "900" }}>{meal.title}</Text>
        </View>
        <View
          style={{
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: radii.pill,
            backgroundColor: accents.achievement.soft,
            borderWidth: 1,
            borderColor: accents.achievement.line
          }}
        >
          <Text style={{ color: accents.achievement.deep, fontSize: 13, fontWeight: "900" }}>{meal.calories} kcal</Text>
        </View>
      </View>
      <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 21 }}>{meal.reason}</Text>
      <Text style={{ color: colors.ink, fontSize: 14, lineHeight: 21 }}>{meal.foods.join(" - ")}</Text>
    </View>
  );
}
