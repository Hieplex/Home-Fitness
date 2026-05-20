import { Image } from "expo-image";
import { router } from "expo-router";
import { Flame, Goal, RotateCcw, ShieldCheck, Trophy } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { GlassCard } from "@/components/glass-card";
import { GlowButton } from "@/components/glow-button";
import { Screen } from "@/components/screen";
import { SectionTitle } from "@/components/section-title";
import { TopBar } from "@/components/top-bar";
import { UpgradeCard } from "@/components/upgrade-card";
import { recommendWorkout, referenceImages } from "@/data/workouts";
import { getStreak, useAppStore } from "@/state/app-store";
import { hasPremiumAccess } from "@/state/premium";
import { colors, radii } from "@/theme/theme";

export default function ProfileScreen() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const profile = useAppStore((state) => state.profile);
  const logs = useAppStore((state) => state.logs);
  const session = useAppStore((state) => state.session);
  const reset = useAppStore((state) => state.resetOnboarding);
  const premium = useAppStore((state) => state.premium);
  const streak = getStreak(logs);
  const workoutsCompleted = logs.length;
  const totalMinutes = logs.reduce((sum, log) => sum + log.minutes, 0);
  const recommended = recommendWorkout(profile);
  const premiumActive = hasPremiumAccess(premium);

  if (!hasHydrated) return null;

  if (!profile) {
    return (
      <Screen>
        <TopBar />
        <SectionTitle title="Profile" />
        <GlassCard>
          <View style={{ gap: 12 }}>
            <Text style={{ color: colors.ink, fontSize: 24, fontWeight: "900" }}>No profile is set on this device</Text>
            <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 22 }}>
              Complete onboarding before using profile, plan, and achievement surfaces.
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
      <SectionTitle title="Profile" />
      <GlassCard>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
          <Image source={referenceImages.avatar} style={{ width: 116, height: 116, borderRadius: 58 }} contentFit="cover" />
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={{ color: colors.ink, fontSize: 29, fontWeight: "900" }}>{profile.name}</Text>
            <Text style={{ color: colors.muted, fontSize: 16 }}>
              Level <Text style={{ color: colors.coralDeep, fontWeight: "900" }}>{profile?.level ?? "Beginner"}</Text>
            </Text>
            <Text style={{ color: colors.muted, fontSize: 16 }}>
              {workoutsCompleted > 0 ? `${streak} day streak in progress` : "No streak yet. Your first workout starts the streak."}
            </Text>
          </View>
        </View>
      </GlassCard>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <MetricCard label="Workouts" value={String(workoutsCompleted)} />
        <MetricCard label="Minutes" value={String(totalMinutes)} />
        <MetricCard label="Streak" value={String(streak)} />
      </View>

      <GlassCard>
        <View style={{ gap: 12 }}>
          <Text style={{ color: colors.ink, fontSize: 22, fontWeight: "900" }}>Current plan</Text>
          <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 22 }}>
            {profile
              ? `${recommended.title} matched to your ${profile.place} setup and ${profile.goal} goal.`
              : "Finish onboarding to lock in a plan that matches your setup and goal."}
          </Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pill title={profile?.place ?? "home"} />
            <Pill title={profile?.goal ?? "stay-fit"} />
            <Pill title={profile?.level ?? "beginner"} />
          </View>
        </View>
      </GlassCard>

      {premiumActive ? (
        <GlassCard selected>
          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.ink, fontSize: 22, fontWeight: "900" }}>Premium active</Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>
              {premium.planType[0].toUpperCase() + premium.planType.slice(1)} test plan is active on this build.
            </Text>
            <Text style={{ color: colors.violetDeep, fontSize: 13, fontWeight: "900" }}>
              Manage real billing later when you wire the store API.
            </Text>
          </View>
        </GlassCard>
      ) : (
        <UpgradeCard
          title="Upgrade when you want smarter coaching"
          text="Keep the starter path free, then unlock the full workout library, deeper progress, and richer nutrition tools."
          bullets={["Full workout library", "Advanced progress and history", "Nutrition swaps and grocery list"]}
          cta="See premium"
          onPress={() =>
            router.push({
              pathname: "/paywall",
              params: {
                feature: "advanced_progress",
                source: "profile-upgrade",
                returnTo: "/(tabs)/profile"
              }
            } as never)
          }
        />
      )}

      <Text style={{ color: colors.ink, fontSize: 22, fontWeight: "900" }}>Achievements</Text>
      <View style={{ gap: 12 }}>
        <AchievementCard
          icon={<ShieldCheck color={colors.mint} size={24} />}
          title="First Workout"
          text={workoutsCompleted > 0 ? "Unlocked from your first saved session." : "Complete one workout to unlock this."}
          unlocked={workoutsCompleted > 0}
        />
        <AchievementCard
          icon={<Flame color={colors.amberDeep} size={24} />}
          title="7 Day Streak"
          text={streak >= 7 ? "Unlocked by training seven days in a row." : "Train seven consecutive days to unlock this."}
          unlocked={streak >= 7}
        />
        <AchievementCard
          icon={<Trophy color={colors.violet} size={24} />}
          title="Consistency"
          text={workoutsCompleted >= 10 ? "Unlocked by completing ten workouts." : "Complete ten workouts to unlock this."}
          unlocked={workoutsCompleted >= 10}
        />
      </View>

      <GlassCard>
        <ProfileRow icon={<Goal color={colors.coral} size={28} />} title="Recommended next" subtitle={recommended.title} />
        <ProfileRow icon={<ShieldCheck color={colors.violetDeep} size={28} />} title="Legal and support" subtitle="Privacy, disclaimer, and store handoff notes" onPress={() => router.push("/legal")} />
        <ProfileRow icon={<RotateCcw color={colors.steel} size={28} />} title="Restart onboarding" subtitle="Clear this device and retake the setup quiz" onPress={reset} last />
      </GlassCard>

      <GlassCard>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <Trophy color={colors.amber} size={54} />
          <View>
            <Text style={{ color: colors.muted, fontSize: 16 }}>Momentum</Text>
            <Text style={{ color: colors.amberDeep, fontSize: 38, fontWeight: "900" }}>{workoutsCompleted}</Text>
            <Text style={{ color: colors.muted }}>
              {workoutsCompleted > 0 ? "Your progress is based on finished sessions only." : "No workouts saved yet. Finish one session to start your history."}
            </Text>
          </View>
        </View>
      </GlassCard>

      <GlowButton variant="energy" onPress={() => router.push(`/session/${session?.workoutId ?? recommended.id}`)}>
        {session ? "Resume workout" : "Start workout"}
      </GlowButton>
    </Screen>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <GlassCard style={{ flex: 1 }}>
      <View style={{ alignItems: "center", gap: 6 }}>
        <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "800" }}>{label}</Text>
        <Text style={{ color: colors.ink, textAlign: "center", fontWeight: "900", fontSize: 28 }}>{value}</Text>
      </View>
    </GlassCard>
  );
}

function Pill({ title }: { title: string }) {
  return (
    <View
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: "rgba(255,255,255,0.76)"
      }}
    >
      <Text style={{ color: colors.ink, fontSize: 13, fontWeight: "800", textTransform: "capitalize" }}>{title.replace(/-/g, " ")}</Text>
    </View>
  );
}

function AchievementCard({
  icon,
  title,
  text,
  unlocked
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  unlocked: boolean;
}) {
  return (
    <GlassCard style={{ borderColor: unlocked ? colors.lineStrong : "rgba(255,255,255,0.92)" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: radii.md,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: unlocked ? "rgba(109,69,255,0.12)" : "rgba(111,127,168,0.10)"
          }}
        >
          {icon}
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ color: colors.ink, fontWeight: "900", fontSize: 17 }}>{title}</Text>
          <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 20 }}>{text}</Text>
        </View>
      </View>
    </GlassCard>
  );
}

function ProfileRow({ icon, title, subtitle, onPress, last }: { icon: React.ReactNode; title: string; subtitle: string; onPress?: () => void; last?: boolean }) {
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={{ flexDirection: "row", gap: 14, alignItems: "center", paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: "rgba(102,112,149,0.15)" }}>
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.ink, fontSize: 19, fontWeight: "900" }}>{title}</Text>
        <Text style={{ color: colors.muted, fontSize: 15 }}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}
