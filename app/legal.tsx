import { router } from "expo-router";
import { ChevronLeft, CircleHelp, FileText, Shield } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { GlassCard } from "@/components/glass-card";
import { Screen } from "@/components/screen";
import { colors, radii } from "@/theme/theme";

export default function LegalScreen() {
  return (
    <Screen>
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
        <Text style={{ color: colors.ink, fontSize: 22, fontWeight: "900" }}>Legal & support</Text>
        <View style={{ width: 52 }} />
      </View>

      <GlassCard>
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Shield color={colors.violetDeep} size={22} />
            <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Privacy</Text>
          </View>
          <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>
            Home Fitness stores workout progress and plan state locally on this device. There is no live account system or cloud sync connected in this build, and Android device backup is disabled for the app data in this native build.
          </Text>
        </View>
      </GlassCard>

      <GlassCard>
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <FileText color={colors.coralDeep} size={22} />
            <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Wellness disclaimer</Text>
          </View>
          <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>
            Workout and nutrition guidance in this app is general wellness information. It is not medical advice, diagnosis, or personalized treatment.
          </Text>
        </View>
      </GlassCard>

      <GlassCard>
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <CircleHelp color={colors.mint} size={22} />
            <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Support</Text>
          </View>
          <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>
            Replace this screen with your real support email, privacy-policy URL, terms URL, and live billing terms before App Store or Google Play submission.
          </Text>
        </View>
      </GlassCard>
    </Screen>
  );
}
