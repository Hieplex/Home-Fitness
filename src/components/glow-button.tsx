import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import type { LucideIcon } from "lucide-react-native";
import { ArrowRight } from "lucide-react-native";
import type { PropsWithChildren } from "react";
import { Text, View } from "react-native";
import { PressableScale } from "@/components/motion";
import { colors, gradients, radii } from "@/theme/theme";

type GlowButtonProps = PropsWithChildren<{
  onPress?: () => void;
  icon?: LucideIcon;
  variant?: "brand" | "energy" | "recovery" | "achievement" | "ghost";
}>;

export function GlowButton({ children, onPress, icon: Icon = ArrowRight, variant = "brand" }: GlowButtonProps) {
  const gradient =
    variant === "energy"
      ? gradients.energy
      : variant === "recovery"
        ? gradients.recovery
        : variant === "achievement"
          ? gradients.achievement
          : gradients.brand;
  const shadowColor =
    variant === "energy"
      ? "rgba(255,107,107,0.34)"
      : variant === "recovery"
        ? "rgba(32,201,151,0.28)"
        : variant === "achievement"
          ? "rgba(255,184,77,0.34)"
          : "rgba(102, 74, 255, 0.38)";

  return (
    <PressableScale
      accessibilityRole="button"
      onPressIn={() => {
        Haptics.selectionAsync().catch(() => undefined);
      }}
      onPress={onPress}
      pressedScale={0.965}
    >
      {variant !== "ghost" ? (
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            minHeight: 60,
            borderRadius: radii.pill,
            borderCurve: "continuous",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 10,
            boxShadow: `0 12px 28px ${shadowColor}`
          }}
        >
          <Text style={{ color: "white", fontSize: 18, fontWeight: "800" }}>{children}</Text>
          <Icon color="white" size={21} strokeWidth={2.4} />
        </LinearGradient>
      ) : (
        <View
          style={{
            minHeight: 54,
            borderRadius: radii.pill,
            borderCurve: "continuous",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 10,
            borderWidth: 1,
            borderColor: colors.line,
            backgroundColor: "rgba(255,255,255,0.92)"
          }}
        >
          <Text style={{ color: colors.muted, fontSize: 16, fontWeight: "800" }}>{children}</Text>
          <Icon color={colors.violet} size={20} strokeWidth={2.4} />
        </View>
      )}
    </PressableScale>
  );
}
