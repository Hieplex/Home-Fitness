import { Redirect } from "expo-router";
import { useAppStore } from "@/state/app-store";

export default function Index() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const onboardingComplete = useAppStore((state) => state.onboardingComplete);
  if (!hasHydrated) return null;
  return <Redirect href={onboardingComplete ? "/(tabs)/home" : "/onboarding"} />;
}
