import { LinearGradient } from "expo-linear-gradient";
import type { PropsWithChildren } from "react";
import { useState } from "react";
import { ScrollView, type ScrollViewProps, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { gradients } from "@/theme/theme";

type ScreenProps = PropsWithChildren<
  ScrollViewProps & {
    footer?: React.ReactNode;
    footerBottomOffset?: number;
  }
>;

export function Screen({ children, footer, footerBottomOffset = 96, contentContainerStyle, ...props }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = useState(0);
  const bottomInset = insets.bottom + 32;
  const reservedFooterSpace = footer ? footerHeight + footerBottomOffset + bottomInset : bottomInset;

  return (
    <LinearGradient colors={gradients.calm} style={{ flex: 1 }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          {
            paddingTop: insets.top + 18,
            paddingHorizontal: 20,
            paddingBottom: reservedFooterSpace,
            gap: 20
          },
          contentContainerStyle
        ]}
        {...props}
      >
        {children}
      </ScrollView>
      {footer ? (
        <View
          style={{
            position: "absolute",
            left: 20,
            right: 20,
            bottom: insets.bottom + footerBottomOffset
          }}
          onLayout={(event) => {
            const nextHeight = Math.ceil(event.nativeEvent.layout.height);
            if (nextHeight !== footerHeight) setFooterHeight(nextHeight);
          }}
        >
          {footer}
        </View>
      ) : null}
    </LinearGradient>
  );
}
