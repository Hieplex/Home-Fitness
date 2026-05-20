import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect, router } from "expo-router";
import { ArrowRight, Check, Dumbbell, Flame, HeartPulse, Home, Scale, Sparkles, Trophy } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { GlowButton } from "@/components/glow-button";
import { GlassCard } from "@/components/glass-card";
import { Screen } from "@/components/screen";
import { SectionTitle } from "@/components/section-title";
import { TopBar } from "@/components/top-bar";
import { FitnessGoal, Level, TrainingPlace, recommendWorkout, referenceImages, UserProfile } from "@/data/workouts";
import { useAppStore } from "@/state/app-store";
import { colors, glowShadow, gradients, radii } from "@/theme/theme";

type Step = "place" | "goal" | "level";

export default function Onboarding() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const onboardingComplete = useAppStore((state) => state.onboardingComplete);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);
  const [step, setStep] = useState<Step>("place");
  const [place, setPlace] = useState<TrainingPlace>("home");
  const [goal, setGoal] = useState<FitnessGoal>("stay-fit");
  const [level, setLevel] = useState<Level>("beginner");

  const finish = () => {
    const profile: UserProfile = { name: "Alex", place, goal, level, daysPerWeek: place === "home" ? 4 : 3, minutes: place === "home" ? 25 : 40 };
    const plan = recommendWorkout(profile);
    completeOnboarding(profile, plan.id);
    router.replace("/(tabs)/home");
  };

  if (!hasHydrated) return null;
  if (onboardingComplete) return <Redirect href="/(tabs)/home" />;

  return (
    <Screen
      footerBottomOffset={24}
      footer={
        step === "place" ? null : (
          <GlowButton onPress={step === "goal" ? () => setStep("level") : finish}>
            {step === "goal" ? "Continue" : "Build my plan"}
          </GlowButton>
        )
      }
    >
      <TopBar />
      {step === "place" ? (
        <View style={{ gap: 18 }}>
          <SectionTitle title="Where do you want to" accent="workout?" />
          <PlaceCard
            title="Workout at Home"
            subtitle="No commute. Mat, chair, and bodyweight."
            image={referenceImages.homePlan}
            icon={Home}
            selected={place === "home"}
            onPress={() => {
              setPlace("home");
              setStep("goal");
            }}
          />
          <PlaceCard
            title="Train at the Gym"
            subtitle="Dumbbells, benches, and guided strength."
            image={referenceImages.gymPlan}
            icon={Dumbbell}
            selected={place === "gym"}
            onPress={() => {
              setPlace("gym");
              setStep("goal");
            }}
          />
        </View>
      ) : null}
      {step === "goal" ? (
        <View style={{ gap: 20 }}>
          <SectionTitle title="Set your" accent="goal" />
          <Text style={{ color: colors.muted, fontSize: 18, lineHeight: 25, fontWeight: "600" }}>Personalize your training journey</Text>
          <ChoiceRow title="Lose Weight" subtitle="Burn fat & feel lighter" icon={Scale} selected={goal === "lose-weight"} onPress={() => setGoal("lose-weight")} />
          <ChoiceRow title="Build Muscle" subtitle="Gain strength & size" icon={Dumbbell} selected={goal === "build-muscle"} onPress={() => setGoal("build-muscle")} />
          <ChoiceRow title="Stay Fit" subtitle="Improve overall fitness" icon={HeartPulse} selected={goal === "stay-fit"} onPress={() => setGoal("stay-fit")} />
          <GlassCard style={{ marginTop: 2 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
              <Image source={referenceImages.avatar} style={{ width: 108, height: 108, borderRadius: 30 }} contentFit="cover" />
              <Text style={{ flex: 1, color: colors.ink, fontSize: 20, lineHeight: 26, fontWeight: "900", letterSpacing: -0.2 }}>
                Great goals lead to great results.
              </Text>
            </View>
          </GlassCard>
        </View>
      ) : null}
      {step === "level" ? (
        <View style={{ gap: 20 }}>
          <SectionTitle title="Choose your" accent="level" />
          <Text style={{ color: colors.muted, fontSize: 18, lineHeight: 25, fontWeight: "600" }}>Start smart. The plan adapts around your baseline.</Text>
          <View style={{ gap: 12 }}>
            {(["beginner", "intermediate", "advanced"] as Level[]).map((item) => (
              <ChoiceRow
                key={item}
                title={item[0].toUpperCase() + item.slice(1)}
                subtitle={item === "beginner" ? "Build the habit safely" : item === "intermediate" ? "More volume and structure" : "Higher intensity"}
                icon={item === "beginner" ? Sparkles : item === "intermediate" ? Flame : Trophy}
                selected={level === item}
                onPress={() => setLevel(item)}
              />
            ))}
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

function PlaceCard({
  title,
  subtitle,
  image,
  icon: Icon,
  selected,
  onPress
}: {
  title: string;
  subtitle: string;
  image: number;
  icon: typeof Home;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <View>
      <Pressable onPress={onPress} accessibilityRole="button">
        <GlassCard padded={false} selected={selected}>
          <View style={{ minHeight: 280, overflow: "hidden", borderRadius: radii.lg, borderCurve: "continuous" }}>
            <LinearGradient
              colors={gradients.glow}
              style={{ position: "absolute", right: -10, bottom: -12, width: 282, height: 282, borderRadius: radii.pill }}
            />
            <View
              style={{
                position: "absolute",
                right: 0,
                top: 14,
                bottom: 14,
                width: "50%",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Image source={image} style={{ width: "100%", height: "100%" }} contentFit="contain" />
            </View>
            <View style={{ padding: 22, maxWidth: "48%", minHeight: 280, justifyContent: "space-between" }}>
              <View style={{ gap: 11 }}>
                <View
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: radii.pill,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "rgba(255,255,255,0.84)",
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.92)",
                    ...glowShadow
                  }}
                >
                  <Icon color={colors.violetDeep} size={27} />
                </View>
                <Text
                  adjustsFontSizeToFit
                  minimumFontScale={0.82}
                  numberOfLines={2}
                  style={{ color: colors.ink, fontSize: 31, lineHeight: 35, fontWeight: "900", letterSpacing: -0.6 }}
                >
                  {title}
                </Text>
                <Text numberOfLines={2} style={{ color: colors.muted, fontSize: 15, lineHeight: 21, fontWeight: "600" }}>{subtitle}</Text>
              </View>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: radii.pill,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "rgba(255,255,255,0.86)",
                  borderWidth: 1,
                  borderColor: selected ? colors.lineStrong : "rgba(255,255,255,0.92)",
                  ...glowShadow
                }}
              >
                <ArrowRight color={colors.violetDeep} size={25} />
              </View>
            </View>
          </View>
        </GlassCard>
      </Pressable>
    </View>
  );
}

function ChoiceRow({
  title,
  subtitle,
  icon: Icon,
  selected,
  onPress
}: {
  title: string;
  subtitle: string;
  icon: typeof Home;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: selected }}>
      <GlassCard selected={selected} style={{ borderColor: selected ? colors.lineStrong : "rgba(255,255,255,0.9)" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 15, minHeight: 74 }}>
          <View
            style={{
              width: 62,
              height: 62,
              borderRadius: radii.md,
              backgroundColor: selected ? colors.violet : "rgba(111,69,255,0.1)",
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: selected ? "rgba(255,255,255,0.64)" : "rgba(111,69,255,0.1)",
              ...(selected ? glowShadow : {})
            }}
          >
            <Icon color={selected ? "white" : colors.violet} size={27} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.86} style={{ color: colors.ink, fontSize: 22, fontWeight: "900", letterSpacing: -0.3 }}>{title}</Text>
            <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 15, fontWeight: "600" }}>{subtitle}</Text>
          </View>
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: radii.pill,
              borderWidth: selected ? 0 : 2,
              borderColor: colors.line,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: selected ? colors.violet : "rgba(255,255,255,0.42)",
              ...(selected ? glowShadow : {})
            }}
          >
            {selected ? <Check color="white" size={20} strokeWidth={3} /> : null}
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}
