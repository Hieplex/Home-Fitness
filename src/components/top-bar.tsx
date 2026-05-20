import { Image } from "expo-image";
import { ChevronLeft, Menu } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { colors, radii } from "@/theme/theme";
import { referenceImages } from "@/data/workouts";

type TopBarProps = {
  back?: boolean;
  onLeftPress?: () => void;
};

export function TopBar({ back, onLeftPress }: TopBarProps) {
  const Icon = back ? ChevronLeft : Menu;
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <Pressable
        accessibilityRole="button"
        onPress={onLeftPress}
        style={{
          width: 58,
          height: 58,
          borderRadius: radii.pill,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(255,255,255,0.92)",
          borderWidth: 1,
          borderColor: "rgba(8,17,48,0.08)",
          boxShadow: "0 10px 24px rgba(35, 51, 103, 0.10)"
        }}
      >
        <Icon color={colors.indigo} size={24} strokeWidth={2.4} />
      </Pressable>
      <View style={{ borderRadius: radii.pill, boxShadow: "0 10px 22px rgba(35, 51, 103, 0.10)" }}>
        <Image
          source={referenceImages.avatar}
          style={{
            width: 58,
            height: 58,
            borderRadius: radii.pill,
            borderWidth: 3,
            borderColor: "rgba(255,255,255,0.95)"
          }}
          contentFit="cover"
        />
      </View>
    </View>
  );
}
