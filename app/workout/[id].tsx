import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Clock, Crown, Dumbbell, Shield, Signal } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { GlassCard } from "@/components/glass-card";
import { GlowButton } from "@/components/glow-button";
import { Screen } from "@/components/screen";
import { UpgradeCard } from "@/components/upgrade-card";
import { exerciseById, getExerciseFrames, workoutById, type ExerciseTutorialFrame } from "@/data/workouts";
import { useAppStore } from "@/state/app-store";
import { canAccessWorkout } from "@/state/premium";
import { calculateSessionSummary } from "@/state/session-utils";
import { accents, colors, radii } from "@/theme/theme";

export default function WorkoutDetailScreen() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = workoutById(id ?? "");
  const workoutExercises = workout?.exercises.map((exerciseId) => exerciseById(exerciseId)).filter(Boolean) ?? [];
  const session = useAppStore((state) => state.session);
  const activePlanId = useAppStore((state) => state.activePlanId);
  const premium = useAppStore((state) => state.premium);
  const activeSummary = session && workout && session.workoutId === workout.id ? calculateSessionSummary(session) : null;
  const freeWorkoutId = activePlanId ?? workout?.id ?? "";
  const locked = workout ? !canAccessWorkout(premium, workout.id, freeWorkoutId) : false;

  if (!hasHydrated) return null;

  if (!workout) {
    return (
      <Screen>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Pressable
            onPress={() => router.back()}
            style={{
              width: 56,
              height: 56,
              borderRadius: radii.pill,
              backgroundColor: "rgba(255,255,255,0.88)",
              borderWidth: 1,
              borderColor: colors.line,
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <ArrowLeft color={colors.indigo} size={24} />
          </Pressable>
          <View style={{ width: 56 }} />
        </View>
        <GlassCard>
          <View style={{ gap: 12 }}>
            <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900" }}>Workout not found</Text>
            <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 22 }}>
              This route does not match a workout in the current catalog.
            </Text>
          </View>
        </GlassCard>
        <GlowButton variant="brand" onPress={() => router.replace("/(tabs)/workouts")}>
          Browse workouts
        </GlowButton>
      </Screen>
    );
  }

  return (
    <Screen footerBottomOffset={24}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Pressable
          onPress={() => router.back()}
          style={{
            width: 56,
            height: 56,
            borderRadius: radii.pill,
            backgroundColor: "rgba(255,255,255,0.88)",
            borderWidth: 1,
            borderColor: colors.line,
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <ArrowLeft color={colors.indigo} size={24} />
        </Pressable>
        <View style={{ alignItems: "center", gap: 2 }}>
          <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "700", letterSpacing: 0.8 }}>WORKOUT</Text>
          <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Details</Text>
        </View>
        <View style={{ width: 56 }} />
      </View>

      <GlassCard>
        <View style={{ gap: 16 }}>
          {activePlanId === workout.id ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                paddingHorizontal: 10,
                paddingVertical: 8,
                borderRadius: radii.pill,
                alignSelf: "flex-start",
                backgroundColor: "rgba(73,104,255,0.10)",
                borderWidth: 1,
                borderColor: "rgba(73,104,255,0.24)"
              }}
            >
              <Text style={{ color: colors.blue, fontWeight: "900", fontSize: 12, letterSpacing: 0.5 }}>YOUR CURRENT PLAN</Text>
            </View>
          ) : null}

          <View style={{ gap: 14 }}>
            <Text style={{ color: colors.ink, fontSize: 36, lineHeight: 40, fontWeight: "900" }}>{workout.title}</Text>
            <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 23 }}>
              {workout.subtitle}. Review the exercise flow and start when this plan fits your current goal, level, and equipment.
            </Text>
          </View>

          <View
            style={{
              height: 214,
              borderRadius: 22,
              overflow: "hidden",
              backgroundColor: "rgba(73,104,255,0.08)",
              borderWidth: 1,
              borderColor: "rgba(73,104,255,0.20)",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <Image source={workout.image} style={{ width: "92%", height: "92%" }} contentFit="contain" />
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9 }}>
            <Info icon={<Clock color={colors.blue} size={18} />} label={`${workout.minutes} min`} />
            <Info icon={<Dumbbell color={colors.mint} size={18} />} label={`${workout.exercises.length} exercises`} />
            <Info icon={<Signal color={colors.amberDeep} size={18} />} label={workout.level} />
          </View>
        </View>
      </GlassCard>

      {locked ? (
        <UpgradeCard
          title="Premium program"
          text="You can preview this workout now. Upgrade when you are ready to run the full guided session."
          bullets={["Start this premium workout", "Unlock the full workout library", "Keep advanced progress and nutrition together"]}
          cta="Unlock this workout"
          onPress={() =>
            router.push({
              pathname: "/paywall",
              params: {
                feature: "full_workout_library",
                source: "workout-detail",
                returnTo: `/workout/${workout.id}`
              }
            } as never)
          }
        />
      ) : (
        <GlowButton variant="brand" onPress={() => router.push(`/session/${workout.id}`)}>
          {activeSummary ? "Resume session" : "Start workout"}
        </GlowButton>
      )}

      <View style={{ gap: 8 }}>
        <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900" }}>Today&apos;s flow</Text>
        <Text style={{ color: colors.muted, fontSize: 15 }}>Tap any move to preview form tips before you begin.</Text>
      </View>

      <GlassCard>
        {workoutExercises.map((exercise, index) => {
          const tone = [accents.energy, accents.recovery, accents.achievement, accents.focus][index % 4];

          return exercise ? (
            <Pressable
              key={exercise.id}
              onPress={() => router.push(`/exercise/${exercise.id}`)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
                paddingVertical: 10,
                borderBottomWidth: index === workoutExercises.length - 1 ? 0 : 1,
                borderBottomColor: "rgba(102,112,149,0.15)"
              }}
            >
              <View
                style={{
                  width: 108,
                  height: 86,
                  borderRadius: 18,
                  overflow: "hidden",
                  backgroundColor: tone.soft,
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <Image source={exercise.image} style={{ width: 104, height: 82 }} contentFit="contain" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>{exercise.name}</Text>
                <Text style={{ color: colors.muted, fontSize: 15 }}>
                  {exercise.sets} sets - {exercise.reps ? `${exercise.reps} reps` : `${exercise.durationSec} sec`}
                </Text>
                <MiniFramePreview frames={getExerciseFrames(exercise)} />
              </View>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: radii.pill,
                  backgroundColor: "rgba(255,255,255,0.92)",
                  borderWidth: 1,
                  borderColor: tone.line,
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <Text style={{ color: tone.deep, fontWeight: "900", fontSize: 18 }}>{index + 1}</Text>
              </View>
            </Pressable>
          ) : null;
        })}
      </GlassCard>

      <GlassCard>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          {locked ? <Crown color={colors.amber} size={30} /> : <Shield color={colors.mint} size={30} />}
          <View>
            <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>{locked ? "Premium note" : "Coach note"}</Text>
            <Text style={{ color: colors.muted, fontSize: 15 }}>
              {locked
                ? "This workout stays previewable, but starting it is part of Premium so the paid library feels deliberate."
                : "This is a general pacing reminder, not live coaching. Move with control and scale load to match your form."}
            </Text>
          </View>
        </View>
      </GlassCard>

      {activeSummary ? (
        <GlassCard selected>
          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>You already started this workout</Text>
            <Text style={{ color: colors.muted, fontSize: 16 }}>
              {activeSummary.completedSets}/{activeSummary.totalSets} sets are logged. Resume from the next unfinished set.
            </Text>
          </View>
        </GlassCard>
      ) : null}
    </Screen>
  );
}

function Info({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: radii.pill,
        backgroundColor: "rgba(255,255,255,0.88)",
        borderWidth: 1,
        borderColor: "rgba(73,104,255,0.18)"
      }}
    >
      {icon}
      <Text style={{ color: colors.ink, fontWeight: "800", textTransform: "capitalize" }}>{label}</Text>
    </View>
  );
}

function MiniFramePreview({ frames }: { frames: ExerciseTutorialFrame[] }) {
  return (
    <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
      {frames.map((frame, index) => {
        const tone = accents[frame.accent];

        return (
          <View
            key={frame.id}
            style={{
              alignItems: "center",
              gap: 3,
              paddingHorizontal: 5,
              paddingVertical: 5,
              borderRadius: radii.md,
              backgroundColor: tone.soft,
              borderWidth: 1,
              borderColor: tone.line
            }}
          >
            <View style={{ width: 34, height: 28, borderRadius: radii.sm, overflow: "hidden" }}>
              <Image source={frame.image} style={{ width: "100%", height: "100%" }} contentFit="cover" />
            </View>
            <Text numberOfLines={1} style={{ color: tone.deep, fontSize: 11, fontWeight: "800" }}>
              {index + 1}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
