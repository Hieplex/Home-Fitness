export type PremiumPlanType = "free" | "monthly" | "yearly" | "lifetime";
export type PremiumStatus = "inactive" | "active" | "test" | "expired" | "revoked";
export type PremiumSource = "none" | "test" | "app_store" | "play_store";
export type PremiumFeature =
  | "full_workout_library"
  | "advanced_schedule"
  | "nutrition_guidance"
  | "advanced_progress"
  | "unlimited_history"
  | "full_exercise_tutorials";

export type PremiumState = {
  planType: PremiumPlanType;
  status: PremiumStatus;
  source: PremiumSource;
  activatedAt: string | null;
  expiresAt: string | null;
  lastPurchasedPlanType: Exclude<PremiumPlanType, "free"> | null;
};

export const DEFAULT_PREMIUM_STATE: PremiumState = {
  planType: "free",
  status: "inactive",
  source: "none",
  activatedAt: null,
  expiresAt: null,
  lastPurchasedPlanType: null
};

export const PREMIUM_PLAN_OPTIONS = [
  {
    id: "yearly" as const,
    title: "Yearly",
    price: "$59.99",
    cadence: "/year",
    badge: "Best value",
    highlight: true
  },
  {
    id: "monthly" as const,
    title: "Monthly",
    price: "$12.99",
    cadence: "/month",
    badge: "Flexible",
    highlight: false
  },
  {
    id: "lifetime" as const,
    title: "Lifetime",
    price: "$99.99",
    cadence: " once",
    badge: "Founder pass",
    highlight: false
  }
];

export function isTestPremiumEnabled() {
  return (globalThis as { __DEV__?: boolean }).__DEV__ === true;
}

export function sanitizePremiumStateForRuntime(premium: PremiumState): PremiumState {
  if (isTestPremiumEnabled()) return premium;
  if (premium.status === "test" || premium.source === "test") return DEFAULT_PREMIUM_STATE;
  return premium;
}

export function hasPremiumAccess(premium: PremiumState) {
  return premium.planType !== "free" && (premium.status === "active" || (isTestPremiumEnabled() && premium.status === "test"));
}

export function canAccessWorkout(premium: PremiumState, workoutId: string, freeWorkoutId: string) {
  return hasPremiumAccess(premium) || workoutId === freeWorkoutId;
}

export function getFeatureTitle(feature?: string) {
  switch (feature) {
    case "full_workout_library":
      return "Unlock the full workout library";
    case "advanced_schedule":
      return "Unlock your full weekly plan";
    case "nutrition_guidance":
      return "Unlock daily nutrition guidance";
    case "advanced_progress":
      return "Unlock advanced progress insights";
    case "unlimited_history":
      return "Unlock full workout history";
    case "full_exercise_tutorials":
      return "Unlock full exercise tutorials";
    default:
      return "Unlock Home Fitness Premium";
  }
}

export function getFeaturePitch(feature?: string) {
  switch (feature) {
    case "full_workout_library":
      return "Access the full workout catalog beyond your free starter path.";
    case "advanced_schedule":
      return "See the full recurring plan and start any scheduled workout with premium.";
    case "nutrition_guidance":
      return "Get meal guidance, macros, hydration targets, and recovery nutrition built from your plan.";
    case "advanced_progress":
      return "See volume, deeper history, and richer progress signals from your training logs.";
    case "unlimited_history":
      return "Review every saved session with exercise-level details, notes, and volume.";
    case "full_exercise_tutorials":
      return "Unlock richer movement guidance and tutorial depth across the library.";
    default:
      return "Train smarter with premium planning, recovery, and progress tools.";
  }
}
