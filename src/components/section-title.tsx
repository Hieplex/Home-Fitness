import { Text, useWindowDimensions, View } from "react-native";
import { colors } from "@/theme/theme";

export function SectionTitle({
  eyebrow,
  title,
  accent
}: {
  eyebrow?: string;
  title: string;
  accent?: string;
}) {
  const { width } = useWindowDimensions();
  const compact = width < 380;
  const titleSize = compact ? 30 : 34;

  return (
    <View style={{ gap: 5, paddingTop: 2 }}>
      {eyebrow ? <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "700" }}>{eyebrow}</Text> : null}
      <Text
        adjustsFontSizeToFit
        minimumFontScale={0.86}
        style={{
          color: colors.ink,
          fontSize: titleSize,
          lineHeight: titleSize + 4,
          fontWeight: "900",
          letterSpacing: -0.7
        }}
      >
        {title}
        {accent ? <Text style={{ color: colors.violetDeep }}> {accent}</Text> : null}
      </Text>
    </View>
  );
}
