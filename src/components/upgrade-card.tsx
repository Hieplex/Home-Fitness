import { Crown, Sparkles } from "lucide-react-native";
import { Text, View } from "react-native";
import { GlowButton } from "@/components/glow-button";
import { GlassCard } from "@/components/glass-card";
import { accents, colors, radii } from "@/theme/theme";

type UpgradeCardProps = {
  title: string;
  text: string;
  bullets?: string[];
  cta?: string;
  onPress?: () => void;
};

export function UpgradeCard({
  title,
  text,
  bullets = ["Smarter plans", "Better recovery guidance", "Deeper progress insights"],
  cta = "See premium",
  onPress
}: UpgradeCardProps) {
  return (
    <GlassCard selected>
      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: radii.pill,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: accents.achievement.base
            }}
          >
            <Crown color="white" size={24} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: colors.ink, fontSize: 22, lineHeight: 27, fontWeight: "900" }}>{title}</Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22 }}>{text}</Text>
          </View>
        </View>
        <View style={{ gap: 9 }}>
          {bullets.map((bullet) => (
            <View key={bullet} style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
              <Sparkles color={accents.focus.base} size={16} />
              <Text style={{ color: colors.ink, fontSize: 15, fontWeight: "700" }}>{bullet}</Text>
            </View>
          ))}
        </View>
        <GlowButton variant="brand" onPress={onPress}>
          {cta}
        </GlowButton>
      </View>
    </GlassCard>
  );
}
