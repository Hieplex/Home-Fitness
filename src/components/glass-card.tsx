import { LinearGradient } from "expo-linear-gradient";
import type { PropsWithChildren } from "react";
import { View, type ViewStyle } from "react-native";
import { colors, gradients, radii, shadow } from "@/theme/theme";

type GlassCardProps = PropsWithChildren<{
  style?: ViewStyle | ViewStyle[];
  padded?: boolean;
  selected?: boolean;
}>;

export function GlassCard({ children, style, padded = true, selected = false }: GlassCardProps) {
  return (
    <View
      style={[
        {
          borderRadius: radii.lg,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: selected ? colors.lineStrong : "rgba(8,17,48,0.06)",
          overflow: "hidden",
          backgroundColor: colors.panel,
          ...shadow
        },
        style
      ]}
    >
      <LinearGradient
        colors={selected ? gradients.cardSelected : gradients.card}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          padding: padded ? 18 : 0,
          borderRadius: radii.lg,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: selected ? "rgba(112,91,255,0.20)" : "rgba(255,255,255,0.75)"
        }}
      >
        <LinearGradient
          pointerEvents="none"
          colors={selected ? gradients.auroraWash : gradients.violetWash}
          style={{
            position: "absolute",
            top: -46,
            right: -40,
            width: 170,
            height: 126,
            borderRadius: radii.pill,
            opacity: selected ? 0.86 : 0.48
          }}
        />
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(255,184,77,0.10)", "rgba(32,201,151,0.08)", "rgba(255,255,255,0)"]}
          style={{
            position: "absolute",
            left: -54,
            bottom: -56,
            width: 174,
            height: 128,
            borderRadius: radii.pill,
            opacity: selected ? 0.48 : 0.28
          }}
        />
        {children}
      </LinearGradient>
    </View>
  );
}
