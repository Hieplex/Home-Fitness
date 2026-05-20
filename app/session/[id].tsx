import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Minus,
  Pause,
  Play,
  Plus,
  StickyNote
} from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Pressable, Text, TextInput, View, useWindowDimensions } from "react-native";
import { GlassCard } from "@/components/glass-card";
import { GlowButton } from "@/components/glow-button";
import { FadeInView, PressableScale } from "@/components/motion";
import { Screen } from "@/components/screen";
import { exerciseById, getExerciseFrames, workoutById, workouts, type ExerciseTutorialFrame } from "@/data/workouts";
import { useAppStore } from "@/state/app-store";
import { canAccessWorkout } from "@/state/premium";
import {
  calculateSessionSummary,
  getNextSessionSet,
  isSessionComplete,
  updateSessionSet,
  type ExerciseSetLog,
  type SessionDraft
} from "@/state/session-utils";
import { accents, colors, glowShadow, radii } from "@/theme/theme";

const REST_SECONDS = 30;

export default function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = workoutById(id ?? "") ?? workouts[0];
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const session = useAppStore((state) => state.session);
  const startSession = useAppStore((state) => state.startSession);
  const updateSet = useAppStore((state) => state.updateSet);
  const updateExerciseMeta = useAppStore((state) => state.updateExerciseMeta);
  const finishSession = useAppStore((state) => state.finishSession);
  const activePlanId = useAppStore((state) => state.activePlanId);
  const premium = useAppStore((state) => state.premium);
  const { width } = useWindowDimensions();
  const [rest, setRest] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const freeWorkoutId = activePlanId ?? workout.id;
  const locked = !canAccessWorkout(premium, workout.id, freeWorkoutId);

  useEffect(() => {
    if (!hasHydrated || locked) return;
    if (!session || session.workoutId !== workout.id) startSession(workout.id);
  }, [hasHydrated, locked, session, startSession, workout.id]);

  const target = session ? getNextSessionSet(session) : null;
  const summary = session
    ? calculateSessionSummary(session)
    : { completedSets: 0, totalSets: 0, exercisesCompleted: 0, totalVolume: 0 };
  const complete = session ? isSessionComplete(session) : false;
  const activeSessionExercise = target
    ? session?.exercises[target.exerciseIndex]
    : session?.exercises[session.exercises.length - 1];
  const activeSet = target ? activeSessionExercise?.sets[target.setIndex] : undefined;
  const activeExercise = activeSessionExercise ? exerciseById(activeSessionExercise.exerciseId) : null;
  const sessionImageHeight = Math.min(320, Math.max(240, width * 0.58));
  const progress = summary.totalSets ? summary.completedSets / summary.totalSets : 0;
  const minutesElapsed = session ? Math.max(1, Math.round((Date.now() - session.startedAt) / 60000)) : workout.minutes;

  const handleCompleteSet = useCallback(() => {
    if (!session || !target || !activeSet) return;
    const patch = activeSet.targetSeconds
      ? { seconds: activeSet.targetSeconds, completed: true }
      : { reps: activeSet.reps ?? activeSet.targetReps ?? 0, completed: true };
    const nextSession = updateSessionSet(session, target.exerciseId, target.setId, patch);
    setRest(isSessionComplete(nextSession) ? 0 : REST_SECONDS);
    updateSet(target.exerciseId, target.setId, patch);
    setTimerRunning(false);
  }, [activeSet, session, target, updateSet]);

  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(activeSet?.seconds ?? activeSet?.targetSeconds ?? 0);
  }, [activeSet?.id, activeSet?.seconds, activeSet?.targetSeconds]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const handle = setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(handle);
  }, [secondsLeft, timerRunning]);

  useEffect(() => {
    if (timerRunning && secondsLeft === 0 && activeSet?.targetSeconds) {
      setTimerRunning(false);
      handleCompleteSet();
    }
  }, [activeSet?.targetSeconds, handleCompleteSet, secondsLeft, timerRunning]);

  useEffect(() => {
    if (rest <= 0) return;
    const handle = setInterval(() => setRest((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(handle);
  }, [rest]);

  function handleFinish() {
    finishSession(minutesElapsed);
    router.replace("/(tabs)/progress");
  }

  if (!hasHydrated) return null;

  if (locked) {
    return (
      <Screen>
        <Text style={{ color: colors.ink, fontSize: 28, fontWeight: "900" }}>Premium workout</Text>
        <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 23 }}>
          Your starter path stays free. Upgrade to run this workout inside the guided session flow.
        </Text>
        <GlowButton
          variant="brand"
          onPress={() =>
            router.push({
              pathname: "/paywall",
              params: {
                feature: "full_workout_library",
                source: "session-gate",
                returnTo: `/workout/${workout.id}`
              }
            } as never)
          }
        >
          Unlock premium
        </GlowButton>
        <GlowButton variant="ghost" onPress={() => router.replace(`/workout/${workout.id}`)}>
          Back to workout details
        </GlowButton>
      </Screen>
    );
  }

  if (!session || !activeSessionExercise || !activeExercise) {
    return (
      <Screen>
        <Text style={{ color: colors.ink, fontSize: 28, fontWeight: "900" }}>Loading workout...</Text>
      </Screen>
    );
  }

  if (rest > 0) {
    const nextTarget = getNextSessionSet(session);
    const nextExercise = nextTarget ? exerciseById(nextTarget.exerciseId) : null;
    return (
      <RestScreen
        rest={rest}
        nextName={nextExercise?.name ?? "Finish workout"}
        nextImage={nextExercise?.image}
        onSkip={() => setRest(0)}
      />
    );
  }

  if (complete || !target || !activeSet) {
    return <CompleteScreen session={session} minutes={minutesElapsed} onFinish={handleFinish} />;
  }

  const targetValue = activeSet.targetSeconds
    ? `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`
    : `${activeSet.reps ?? activeSet.targetReps ?? 0}`;
  const targetLabel = activeSet.targetSeconds ? "seconds" : "reps";

  return (
    <Screen
      footerBottomOffset={24}
      footer={
        <GlowButton variant="energy" icon={CheckCircle2} onPress={handleCompleteSet}>
          Complete set
        </GlowButton>
      }
    >
      <FadeInView distance={8} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <PressableScale
          onPress={() => router.back()}
          style={{ width: 56, height: 56 }}
          contentStyle={{
            width: 56,
            height: 56,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.82)"
          }}
        >
          <ArrowLeft color={colors.violet} size={26} />
        </PressableScale>
        <View style={{ alignItems: "center", flex: 1 }}>
          <Text style={{ color: colors.ink, fontSize: 19, fontWeight: "900" }}>{workout.title}</Text>
          <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "800" }}>
            Set {summary.completedSets + 1} of {summary.totalSets}
          </Text>
        </View>
        <View style={{ width: 56 }} />
      </FadeInView>

      <FadeInView delay={70}>
        <GlassCard padded={false}>
          <View style={{ minHeight: 560, borderRadius: radii.lg, overflow: "hidden", padding: 22, gap: 16 }}>
            <View style={{ gap: 10 }}>
              <Text style={{ color: colors.violet, fontSize: 16, fontWeight: "900" }}>
                Exercise {target.exerciseIndex + 1} / {session.exercises.length}
              </Text>
              <Text style={{ color: colors.ink, fontSize: 36, lineHeight: 40, fontWeight: "900" }}>
                {activeExercise.name}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 22 }}>
                {activeExercise.cues[target.setIndex % activeExercise.cues.length]}
              </Text>
            </View>

            <View
              style={{
                height: sessionImageHeight,
                borderRadius: radii.lg,
                overflow: "hidden",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(111,69,255,0.05)"
              }}
            >
              <Image source={activeExercise.image} style={{ width: "100%", height: "100%" }} contentFit="contain" />
            </View>

            <MovementFrames frames={getExerciseFrames(activeExercise)} />

            <View style={{ gap: 18 }}>
              <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
                <View>
                  <Text style={{ color: colors.muted, fontSize: 14, fontWeight: "900", textTransform: "uppercase" }}>
                    Set {activeSet.setNumber}
                  </Text>
                  <Text style={{ color: colors.ink, fontSize: 76, lineHeight: 82, fontWeight: "900", fontVariant: ["tabular-nums"] }}>
                    {targetValue}
                  </Text>
                  <Text style={{ color: colors.violet, fontSize: 18, fontWeight: "900" }}>{targetLabel}</Text>
                </View>
                {activeSet.targetSeconds ? (
                  <Pressable
                    onPress={() => setTimerRunning((value) => !value)}
                    style={{
                      width: 76,
                      height: 76,
                      borderRadius: radii.pill,
                      alignItems: "center",
                      justifyContent: "center",
                backgroundColor: timerRunning ? colors.coral : colors.mint,
                      ...glowShadow
                    }}
                  >
                    {timerRunning ? <Pause color="white" size={30} /> : <Play color="white" size={30} />}
                  </Pressable>
                ) : null}
              </View>
              <ProgressLine value={progress} />
            </View>
          </View>
        </GlassCard>
      </FadeInView>

      <FadeInView delay={110} style={{ flexDirection: "row", gap: 10 }}>
        <Stat label="Done" value={`${summary.completedSets}/${summary.totalSets}`} />
        <Stat label="Left" value={`${target.remainingSets}`} />
        <Stat label="Time" value={`${minutesElapsed}m`} />
      </FadeInView>

      <FadeInView delay={150}>
        <GlassCard>
          <View style={{ gap: 16 }}>
            <Text style={{ color: colors.ink, fontSize: 21, fontWeight: "900" }}>Adjust this set</Text>
            <SetControls
              set={activeSet}
              timed={Boolean(activeSet.targetSeconds)}
              secondsLeft={secondsLeft}
              onSecondsChange={setSecondsLeft}
              onChange={(patch) => updateSet(target.exerciseId, target.setId, patch)}
            />
          </View>
        </GlassCard>
      </FadeInView>

      <ExerciseQueue session={session} activeExerciseId={activeSessionExercise.exerciseId} />

      <FadeInView delay={230}>
        <GlassCard>
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <StickyNote color={colors.steel} size={18} />
              <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900" }}>Coach notes</Text>
            </View>
            <TextInput
              value={activeSessionExercise.notes}
              onChangeText={(notes) => updateExerciseMeta(activeSessionExercise.exerciseId, { notes })}
              placeholder="What did you feel? Any pain or form cue?"
              placeholderTextColor={colors.muted}
              multiline
              style={{
                minHeight: 76,
                borderRadius: radii.md,
                borderWidth: 1,
                borderColor: colors.line,
                backgroundColor: "rgba(255,255,255,0.72)",
                padding: 14,
                color: colors.ink,
                fontSize: 16,
                textAlignVertical: "top"
              }}
            />
          </View>
        </GlassCard>
      </FadeInView>
    </Screen>
  );
}

function SetControls({
  set,
  timed,
  secondsLeft,
  onSecondsChange,
  onChange
}: {
  set: ExerciseSetLog;
  timed: boolean;
  secondsLeft: number;
  onSecondsChange: (value: number) => void;
  onChange: (patch: Partial<Pick<ExerciseSetLog, "reps" | "seconds" | "weight" | "completed">>) => void;
}) {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Stepper
          label={timed ? "Seconds" : "Reps"}
          value={timed ? secondsLeft : set.reps ?? set.targetReps ?? 0}
          step={timed ? 5 : 1}
          min={0}
          onChange={(value) => {
            if (timed) {
              onSecondsChange(value);
              onChange({ seconds: value });
            } else {
              onChange({ reps: value });
            }
          }}
        />
        <Stepper label="Weight" value={set.weight} step={5} min={0} onChange={(weight) => onChange({ weight })} />
      </View>
    </View>
  );
}

function Stepper({
  label,
  value,
  step,
  min,
  onChange
}: {
  label: string;
  value: number;
  step: number;
  min: number;
  onChange: (value: number) => void;
}) {
  return (
    <View
      style={{
        flex: 1,
        minHeight: 76,
        borderRadius: radii.lg,
        backgroundColor: "rgba(255,255,255,0.78)",
        borderWidth: 1,
        borderColor: colors.line,
        padding: 10,
        gap: 8
      }}
    >
      <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "900", textAlign: "center" }}>{label}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable onPress={() => onChange(Math.max(min, value - step))} hitSlop={10}>
          <Minus color={colors.violet} size={22} />
        </Pressable>
        <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900", fontVariant: ["tabular-nums"] }}>
          {value}
        </Text>
        <Pressable onPress={() => onChange(value + step)} hitSlop={10}>
          <Plus color={colors.violet} size={22} />
        </Pressable>
      </View>
    </View>
  );
}

function MovementFrames({ frames }: { frames: ExerciseTutorialFrame[] }) {
  return (
    <View style={{ flexDirection: "row", gap: 9 }}>
      {frames.map((frame, index) => {
        const tone = accents[frame.accent];

        return (
          <View
            key={frame.id}
            style={{
              flex: 1,
              minHeight: 76,
              borderRadius: radii.md,
              padding: 9,
              backgroundColor: tone.soft,
              borderWidth: 1,
              borderColor: tone.line
            }}
          >
            <View style={{ height: 42, borderRadius: radii.sm, overflow: "hidden", marginBottom: 6 }}>
              <Image source={frame.image} style={{ width: "100%", height: "100%" }} contentFit="cover" />
            </View>
            <Text style={{ color: tone.deep, fontSize: 12, fontWeight: "900" }}>
              {index + 1}. {frame.title}
            </Text>
            <Text numberOfLines={2} style={{ color: colors.ink, fontSize: 12, lineHeight: 16, fontWeight: "700", marginTop: 4 }}>
              {frame.cue}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function ExerciseQueue({ session, activeExerciseId }: { session: SessionDraft; activeExerciseId: string }) {
  return (
    <FadeInView delay={190}>
      <GlassCard>
        <View style={{ gap: 14 }}>
          <Text style={{ color: colors.ink, fontSize: 21, fontWeight: "900" }}>Workout queue</Text>
          {session.exercises.map((sessionExercise, index) => {
            const exercise = exerciseById(sessionExercise.exerciseId);
            const completedSets = sessionExercise.sets.filter((set) => set.completed).length;
            const active = sessionExercise.exerciseId === activeExerciseId;
            if (!exercise) return null;

            return (
              <View key={sessionExercise.exerciseId} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: radii.pill,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: active ? colors.coral : completedSets === sessionExercise.sets.length ? colors.mint : accents.focus.soft
                  }}
                >
                  {completedSets === sessionExercise.sets.length ? (
                    <Check color="white" size={20} />
                  ) : (
                    <Text style={{ color: active ? "white" : accents.focus.deep, fontWeight: "900" }}>{index + 1}</Text>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.ink, fontSize: 17, fontWeight: "900" }}>{exercise.name}</Text>
                  <Text style={{ color: colors.muted, fontSize: 14 }}>
                    {completedSets}/{sessionExercise.sets.length} sets - {exercise.muscles.join(", ")}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </GlassCard>
    </FadeInView>
  );
}

function RestScreen({
  rest,
  nextName,
  nextImage,
  onSkip
}: {
  rest: number;
  nextName: string;
  nextImage?: number;
  onSkip: () => void;
}) {
  return (
    <Screen footerBottomOffset={24} footer={<GlowButton variant="recovery" onPress={onSkip}>Start next set</GlowButton>}>
      <FadeInView distance={8} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <PressableScale
          onPress={onSkip}
          style={{ width: 56, height: 56 }}
          contentStyle={{
            width: 56,
            height: 56,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.82)"
          }}
        >
          <ArrowLeft color={colors.violet} size={26} />
        </PressableScale>
        <View style={{ width: 56 }} />
      </FadeInView>
      <FadeInView delay={70}>
        <Text style={{ color: colors.ink, fontSize: 38, textAlign: "center", fontWeight: "900" }}>
          Breathe. Reset. Go again.
        </Text>
      </FadeInView>
      <RestTimer rest={rest} />
      <FadeInView delay={230}>
        <GlassCard padded={false}>
          <View style={{ minHeight: 230, overflow: "hidden", borderRadius: radii.lg, padding: 20, flexDirection: "row", gap: 16 }}>
            <View style={{ flex: 1, gap: 10, justifyContent: "center" }}>
              <Text style={{ color: colors.mint, fontSize: 18, fontWeight: "900" }}>Next up</Text>
              <Text style={{ color: colors.ink, fontSize: 34, lineHeight: 38, fontWeight: "900" }}>{nextName}</Text>
            </View>
            {nextImage ? (
              <View
                style={{
                  width: 208,
                  height: 190,
                  borderRadius: radii.lg,
                  overflow: "hidden",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "rgba(111,69,255,0.05)"
                }}
              >
                <Image source={nextImage} style={{ width: "100%", height: "100%" }} contentFit="contain" />
              </View>
            ) : null}
          </View>
        </GlassCard>
      </FadeInView>
    </Screen>
  );
}

function CompleteScreen({ session, minutes, onFinish }: { session: SessionDraft; minutes: number; onFinish: () => void }) {
  const summary = calculateSessionSummary(session);

  return (
    <Screen footerBottomOffset={24} footer={<GlowButton variant="achievement" icon={CheckCircle2} onPress={onFinish}>Save to progress</GlowButton>}>
      <FadeInView>
        <Text style={{ color: colors.ink, fontSize: 44, lineHeight: 48, fontWeight: "900", textAlign: "center" }}>
          Workout complete
        </Text>
      </FadeInView>
      <FadeInView delay={90}>
        <GlassCard>
          <View style={{ alignItems: "center", gap: 14 }}>
            <View
              style={{
                width: 132,
                height: 132,
                borderRadius: radii.pill,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.amber,
                ...glowShadow
              }}
            >
              <CheckCircle2 color="white" size={72} />
            </View>
            <Text style={{ color: colors.ink, fontSize: 26, fontWeight: "900" }}>Strong finish</Text>
            <Text style={{ color: colors.muted, fontSize: 17, textAlign: "center", lineHeight: 24 }}>
              Your sets, volume, notes, and time are ready to save into Progress.
            </Text>
          </View>
        </GlassCard>
      </FadeInView>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Stat label="Sets" value={`${summary.completedSets}`} />
        <Stat label="Volume" value={`${Math.round(summary.totalVolume)}`} />
        <Stat label="Time" value={`${minutes}m`} />
      </View>
    </Screen>
  );
}

function RestTimer({ rest }: { rest: number }) {
  const pulse = useRef(new Animated.Value(0)).current;
  const progress = Math.max(0, Math.min(1, rest / REST_SECONDS));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, useNativeDriver: true })
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <FadeInView delay={120} style={{ height: 310, alignItems: "center", justifyContent: "center" }}>
      <Animated.View
        style={{
          position: "absolute",
          width: 286,
          height: 286,
          borderRadius: 143,
          backgroundColor: "rgba(32,201,151,0.12)",
          opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.34, 0] }),
          transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1.08] }) }]
        }}
      />
      <View
        style={{
          width: 260,
          height: 260,
          borderRadius: 130,
          borderWidth: 3,
          borderColor: accents.recovery.line,
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 0 44px rgba(32,201,151,0.22)"
        }}
      >
        <Text style={{ color: colors.mint, fontSize: 74, fontWeight: "900", fontVariant: ["tabular-nums"] }}>
          00:{String(rest).padStart(2, "0")}
        </Text>
        <View
          style={{
            width: 150,
            height: 8,
            borderRadius: radii.pill,
            backgroundColor: accents.recovery.soft,
            overflow: "hidden",
            marginTop: 14
          }}
        >
          <View
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              borderRadius: radii.pill,
              backgroundColor: colors.mint
            }}
          />
        </View>
      </View>
    </FadeInView>
  );
}

function ProgressLine({ value }: { value: number }) {
  return (
    <View style={{ height: 10, borderRadius: radii.pill, backgroundColor: accents.energy.soft, overflow: "hidden" }}>
      <View
        style={{
          width: `${Math.max(0.04, Math.min(1, value)) * 100}%`,
          height: "100%",
          borderRadius: radii.pill,
          backgroundColor: colors.coral
        }}
      />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <GlassCard style={{ flex: 1 }}>
      <View style={{ alignItems: "center", gap: 6 }}>
        <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "800" }}>{label}</Text>
        <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900", fontVariant: ["tabular-nums"] }}>
          {value}
        </Text>
      </View>
    </GlassCard>
  );
}
