import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Clock, Dumbbell, Home, Signal, Star } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { GlassCard } from "@/components/glass-card";
import { accents, colors, glowShadow, radii } from "@/theme/theme";
import type { Workout } from "@/data/workouts";

type WorkoutCardProps = {
  workout: Workout;
  index?: number;
  onPress?: () => void;
  featured?: boolean;
};

export function WorkoutCard({ workout, index = 0, onPress, featured }: WorkoutCardProps) {
  const minHeight = featured ? 292 : 218;
  const imageSize = featured ? 204 : 168;
  const accent = [accents.energy, accents.recovery, accents.achievement, accents.focus][index % 4];

  return (
    <View style={{ opacity: 1 }}>
      <Pressable onPress={onPress} accessibilityRole="button">
        <GlassCard padded={false} style={{ minHeight }}>
          <View style={{ overflow: "hidden", borderRadius: radii.lg, borderCurve: "continuous", minHeight }}>
            <LinearGradient
              colors={accent.gradient}
              style={{
                position: "absolute",
                right: featured ? 12 : 4,
                bottom: featured ? 10 : 2,
                width: imageSize + 28,
                height: imageSize + 28,
                borderRadius: radii.pill
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: 8,
                backgroundColor: accent.base,
                opacity: featured ? 1 : 0.78
              }}
            />
            <Image
              source={workout.image}
              style={{
                position: "absolute",
                right: featured ? 10 : 6,
                bottom: featured ? 14 : 10,
                width: imageSize,
                height: imageSize
              }}
              contentFit="contain"
            />
            <View style={{ padding: featured ? 22 : 18, minHeight, justifyContent: "space-between", maxWidth: featured ? "56%" : "58%" }}>
              <View style={{ gap: 9 }}>
                {featured ? (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 7,
                      alignSelf: "flex-start",
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: radii.pill,
                      backgroundColor: "rgba(255,255,255,0.82)",
                      borderWidth: 1,
                      borderColor: "rgba(255,255,255,0.92)",
                      ...glowShadow
                    }}
                  >
                    <Star size={15} color={accent.deep} />
                    <Text style={{ color: accent.deep, fontWeight: "900", fontSize: 13 }}>Recommended</Text>
                  </View>
                ) : null}
                <Text
                  adjustsFontSizeToFit
                  minimumFontScale={0.84}
                  numberOfLines={2}
                  style={{ color: colors.ink, fontSize: featured ? 33 : 26, lineHeight: featured ? 37 : 30, fontWeight: "900", letterSpacing: -0.6 }}
                >
                  {workout.title}
                </Text>
                <Text numberOfLines={2} style={{ color: colors.muted, fontSize: 15, lineHeight: 21, fontWeight: "600" }}>{workout.subtitle}</Text>
              </View>
              <View style={{ gap: 8 }}>
                <Pill icon={Clock} label={`${workout.minutes} min`} color={accent.base} />
                <Pill icon={Signal} label={workout.level} color={colors.mint} />
                <Pill icon={workout.place === "home" ? Home : Dumbbell} label={workout.place} color={colors.amber} />
              </View>
            </View>
          </View>
        </GlassCard>
      </Pressable>
    </View>
  );
}

function Pill({ icon: Icon, label, color }: { icon: typeof Clock; label: string; color: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
        alignSelf: "flex-start",
        paddingHorizontal: 11,
        paddingVertical: 7,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.88)",
        backgroundColor: "rgba(255,255,255,0.82)"
      }}
    >
      <Icon size={15} color={color} strokeWidth={2.4} />
      <Text style={{ color: colors.ink, fontSize: 14, fontWeight: "700", textTransform: "capitalize" }}>{label}</Text>
    </View>
  );
}
