import { router, useLocalSearchParams } from "expo-router";
import { Check, ChevronLeft, Crown, ShieldCheck } from "lucide-react-native";
import { Alert, Pressable, Text, View } from "react-native";
import { GlowButton } from "@/components/glow-button";
import { GlassCard } from "@/components/glass-card";
import { Screen } from "@/components/screen";
import { useAppStore } from "@/state/app-store";
import { getFeaturePitch, getFeatureTitle, isTestPremiumEnabled, PREMIUM_PLAN_OPTIONS, type PremiumPlanType } from "@/state/premium";
import { accents, colors, radii } from "@/theme/theme";
import { resolveSafePaywallReturnPath } from "@/utils/paywall";

const comparisonRows = [
  { label: "Starter workout path", free: true, premium: true },
  { label: "Full workout library", free: false, premium: true },
  { label: "Advanced progress + history", free: false, premium: true },
  { label: "Schedule + nutrition guidance", free: false, premium: true }
];

export default function PaywallScreen() {
  const { feature, source, returnTo } = useLocalSearchParams<{
    feature?: string;
    source?: string;
    returnTo?: string;
  }>();
  const premium = useAppStore((state) => state.premium);
  const activateTestPremium = useAppStore((state) => state.activateTestPremium);
  const restoreTestPremium = useAppStore((state) => state.restoreTestPremium);
  const safeReturnTo = resolveSafePaywallReturnPath(returnTo);

  function leavePaywall() {
    if (safeReturnTo) {
      router.replace(safeReturnTo as never);
      return;
    }
    router.back();
  }

  function completeUpgrade(planType: PremiumPlanType) {
    if (planType === "free") return;
    if (!isTestPremiumEnabled()) {
      Alert.alert("Billing not connected yet", "This build is ready for store wiring, but real Apple and Google billing are not connected yet.");
      return;
    }
    activateTestPremium(planType);
    leavePaywall();
  }

  function handleRestore() {
    if (!isTestPremiumEnabled()) {
      Alert.alert("Restore unavailable", "Real store purchases are not connected in this build yet.");
      return;
    }
    const restored = restoreTestPremium();
    if (restored) {
      leavePaywall();
      return;
    }
    Alert.alert("No test purchase found", "Activate a test plan once, then Restore will work from local state.");
  }

  return (
    <Screen footerBottomOffset={24}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable
          onPress={() => router.back()}
          style={{
            width: 52,
            height: 52,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.92)",
            borderWidth: 1,
            borderColor: "rgba(8,17,48,0.08)"
          }}
        >
          <ChevronLeft color={colors.indigo} size={24} />
        </Pressable>
        <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "800", letterSpacing: 0.8 }}>
          {source ? source.replace(/-/g, " ").toUpperCase() : "PREMIUM"}
        </Text>
      </View>

      <GlassCard selected>
        <View style={{ gap: 16 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: radii.pill,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: accents.achievement.base
            }}
          >
            <Crown color="white" size={29} />
          </View>
          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.ink, fontSize: 30, lineHeight: 35, fontWeight: "900" }}>
              {getFeatureTitle(feature)}
            </Text>
            <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 24 }}>{getFeaturePitch(feature)}</Text>
          </View>
          <View style={{ gap: 10 }}>
            {[
              "Full workout library",
              "Weekly plan and premium schedule access",
              "Daily nutrition guidance with meal support",
              "Advanced progress and detailed workout history"
            ].map((item) => (
              <View key={item} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Check color={accents.recovery.deep} size={18} />
                <Text style={{ color: colors.ink, fontSize: 15, fontWeight: "700" }}>{item}</Text>
              </View>
            ))}
          </View>
        </View>
      </GlassCard>

      <View style={{ gap: 12 }}>
        {PREMIUM_PLAN_OPTIONS.map((plan) => (
          <Pressable key={plan.id} onPress={() => completeUpgrade(plan.id)}>
            <GlassCard style={{ borderColor: plan.highlight ? accents.focus.line : "rgba(8,17,48,0.08)" }} selected={plan.highlight}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                <View style={{ flex: 1, gap: 5 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Text style={{ color: colors.ink, fontSize: 22, fontWeight: "900" }}>{plan.title}</Text>
                    <View
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: radii.pill,
                        backgroundColor: plan.highlight ? accents.focus.soft : "rgba(8,17,48,0.06)"
                      }}
                    >
                      <Text style={{ color: plan.highlight ? accents.focus.deep : colors.muted, fontSize: 12, fontWeight: "900" }}>
                        {plan.badge}
                      </Text>
                    </View>
                  </View>
                  <Text style={{ color: colors.muted, fontSize: 15 }}>
                    {plan.id === "yearly"
                      ? "Best for consistent training and lower yearly cost."
                      : plan.id === "monthly"
                        ? "Short-term flexibility while you test the habit."
                        : "One-time access for early supporters."}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end", gap: 4 }}>
                  <Text style={{ color: colors.ink, fontSize: 28, fontWeight: "900" }}>{plan.price}</Text>
                  <Text style={{ color: colors.muted, fontSize: 14, fontWeight: "700" }}>{plan.cadence}</Text>
                </View>
              </View>
            </GlassCard>
          </Pressable>
        ))}
      </View>

      <GlassCard>
        <View style={{ gap: 12 }}>
          <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Free vs Premium</Text>
          {comparisonRows.map((row) => (
            <View key={row.label} style={{ flexDirection: "row", alignItems: "center", paddingTop: 10, borderTopWidth: 1, borderTopColor: "rgba(8,17,48,0.08)" }}>
              <Text style={{ flex: 1, color: colors.ink, fontSize: 15, fontWeight: "700" }}>{row.label}</Text>
              <Text style={{ width: 70, textAlign: "center", color: row.free ? accents.recovery.deep : colors.muted, fontWeight: "900" }}>
                {row.free ? "Yes" : "No"}
              </Text>
              <Text style={{ width: 90, textAlign: "center", color: accents.focus.deep, fontWeight: "900" }}>
                {row.premium ? "Yes" : "No"}
              </Text>
            </View>
          ))}
        </View>
      </GlassCard>

      <GlowButton variant="achievement" onPress={() => completeUpgrade("yearly")}>
        Start premium
      </GlowButton>

      <View style={{ gap: 12 }}>
        <GlowButton variant="ghost" onPress={() => router.back()}>
          Continue with free
        </GlowButton>
        <GlowButton variant="ghost" onPress={handleRestore}>
          Restore
        </GlowButton>
      </View>

      <GlassCard>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <ShieldCheck color={accents.focus.deep} size={22} />
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={{ color: colors.ink, fontSize: 15, fontWeight: "900" }}>
              {isTestPremiumEnabled() ? "Test mode only" : "Billing integration pending"}
            </Text>
            <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21 }}>
              {isTestPremiumEnabled()
                ? "This screen is wired for local test entitlements in development. No real payment API is connected yet."
                : "This screen is ready for store billing wiring, but Apple and Google purchase APIs are not connected in this build yet."}
            </Text>
            {isTestPremiumEnabled() && premium.planType !== "free" ? (
              <Text style={{ color: accents.recovery.deep, fontSize: 13, fontWeight: "900" }}>
                Active test plan: {premium.planType}
              </Text>
            ) : null}
          </View>
        </View>
      </GlassCard>
    </Screen>
  );
}
