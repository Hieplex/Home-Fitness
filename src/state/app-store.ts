import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  CURRENT_STORAGE_SCHEMA_VERSION,
  createLocalUser,
  ensureLocalUser,
  normalizeProfile,
  normalizeWorkoutLog,
  type LocalUser,
  type StoredUserProfile
} from "@/data/user";
import { exercises, workoutById } from "@/data/workouts";
import type { FitnessGoal, Level, TrainingPlace, UserProfile, WorkoutLog } from "@/data/workouts";
import {
  calculateSessionSummary,
  createSessionDraft,
  updateSessionExercise,
  updateSessionSet,
  type ExerciseSetLog,
  type SessionDraft,
  type SessionExerciseLog
} from "@/state/session-utils";
import { sanitizeSessionDraft } from "@/state/session-guards";
import {
  DEFAULT_PREMIUM_STATE,
  isTestPremiumEnabled,
  sanitizePremiumStateForRuntime,
  type PremiumPlanType,
  type PremiumState
} from "@/state/premium";
import { addDaysToDateKey, getLocalDateKey } from "@/utils/date";

type AppState = {
  user: LocalUser;
  hasHydrated: boolean;
  onboardingComplete: boolean;
  profile: StoredUserProfile | null;
  activePlanId: string | null;
  logs: WorkoutLog[];
  session: SessionDraft | null;
  premium: PremiumState;
  completeOnboarding: (profile: UserProfile, planId: string) => void;
  setPlace: (place: TrainingPlace) => void;
  setGoal: (goal: FitnessGoal) => void;
  setLevel: (level: Level) => void;
  startSession: (workoutId: string) => void;
  toggleExercise: (exerciseId: string) => void;
  updateSet: (
    exerciseId: string,
    setId: string,
    patch: Partial<Pick<ExerciseSetLog, "reps" | "seconds" | "weight" | "completed">>
  ) => void;
  updateExerciseMeta: (
    exerciseId: string,
    patch: Partial<Pick<SessionExerciseLog, "notes" | "rpe">>
  ) => void;
  finishSession: (minutes: number) => void;
  activateTestPremium: (planType: Exclude<PremiumPlanType, "free">) => void;
  restoreTestPremium: () => boolean;
  resetPremium: () => void;
  resetOnboarding: () => void;
};

type PersistedAppState = Partial<
  Pick<AppState, "user" | "onboardingComplete" | "profile" | "activePlanId" | "logs" | "session" | "premium">
>;

type RehydratedAppState = Pick<
  AppState,
  "user" | "hasHydrated" | "onboardingComplete" | "profile" | "activePlanId" | "logs" | "session" | "premium"
>;

const defaultProfile: UserProfile = {
  name: "Alex",
  place: "home",
  goal: "stay-fit",
  level: "beginner",
  daysPerWeek: 4,
  minutes: 25
};

function createInitialState(): Pick<
  AppState,
  "user" | "hasHydrated" | "onboardingComplete" | "profile" | "activePlanId" | "logs" | "session" | "premium"
> {
  return {
    user: createLocalUser(),
    hasHydrated: false,
    onboardingComplete: false,
    profile: null,
    activePlanId: null,
    logs: [],
    session: null,
    premium: DEFAULT_PREMIUM_STATE
  };
}

function normalizePersistedState(value: unknown): RehydratedAppState {
  if (!value || typeof value !== "object") {
    return {
      ...createInitialState(),
      hasHydrated: true
    };
  }

  const persisted = value as PersistedAppState;
  const now = new Date();
  const legacyUserId =
    persisted.profile && typeof persisted.profile === "object"
      ? (persisted.profile as Partial<StoredUserProfile>).userId
      : undefined;
  const user = ensureLocalUser(persisted.user, now, legacyUserId);
  const profile = normalizeProfile(persisted.profile, user, now);
  const logs = Array.isArray(persisted.logs)
    ? persisted.logs
        .filter(isWorkoutLog)
        .map((log) => normalizeWorkoutLog(log, user, now))
    : [];

  return {
    ...createInitialState(),
    user,
    hasHydrated: true,
    onboardingComplete: Boolean(persisted.onboardingComplete),
    profile,
    activePlanId:
      typeof persisted.activePlanId === "string" && workoutById(persisted.activePlanId)
        ? persisted.activePlanId
        : null,
    logs,
    session: sanitizeSessionDraft(persisted.session),
    premium: normalizePremiumState(persisted.premium)
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...createInitialState(),
      completeOnboarding: (profile, planId) =>
        set((state) => {
          const now = new Date();
          const user = { ...state.user, updatedAt: now.toISOString() };

          return {
            user,
            onboardingComplete: true,
            profile: normalizeProfile(profile, user, now),
            activePlanId: planId,
            session: null
          };
        }),
      setPlace: (place) =>
        set((state) => ({
          profile: normalizeProfile({ ...(state.profile ?? defaultProfile), place }, state.user)
        })),
      setGoal: (goal) =>
        set((state) => ({
          profile: normalizeProfile({ ...(state.profile ?? defaultProfile), goal }, state.user)
        })),
      setLevel: (level) =>
        set((state) => ({
          profile: normalizeProfile({ ...(state.profile ?? defaultProfile), level }, state.user)
        })),
      startSession: (workoutId) => {
        const workout = workoutById(workoutId);
        if (!workout) return;
        set({ session: createSessionDraft(workout, exercises) });
      },
      toggleExercise: (exerciseId) => {
        const current = get().session;
        if (!current) return;
        const target = current.exercises.find((exercise) => exercise.exerciseId === exerciseId);
        if (!target) return;
        const shouldComplete = target.sets.some((sessionSet) => !sessionSet.completed);
        const next = target.sets.reduce(
          (draft, sessionSet) =>
            updateSessionSet(draft, exerciseId, sessionSet.id, { completed: shouldComplete }),
          current
        );
        set({ session: next });
      },
      updateSet: (exerciseId, setId, patch) => {
        const current = get().session;
        if (!current) return;
        set({ session: updateSessionSet(current, exerciseId, setId, patch) });
      },
      updateExerciseMeta: (exerciseId, patch) => {
        const current = get().session;
        if (!current) return;
        set({ session: updateSessionExercise(current, exerciseId, patch) });
      },
      finishSession: (minutes) => {
        const current = get().session;
        if (!current) return;
        const now = new Date();
        const summary = calculateSessionSummary(current);
        const log: WorkoutLog = {
          id: `${current.workoutId}-${Date.now()}`,
          userId: get().user.id,
          workoutId: current.workoutId,
          date: now.toISOString(),
          minutes,
          exercisesCompleted: summary.exercisesCompleted,
          totalSets: summary.totalSets,
          completedSets: summary.completedSets,
          totalVolume: summary.totalVolume,
          averageRpe: summary.averageRpe,
          exerciseLogs: current.exercises,
          completedAt: now.toISOString(),
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
          syncStatus: "local-only",
          schemaVersion: CURRENT_STORAGE_SCHEMA_VERSION
        };
        set({ logs: [log, ...get().logs], session: null });
      },
      activateTestPremium: (planType) =>
        set(() => {
          if (!isTestPremiumEnabled()) {
            return { premium: DEFAULT_PREMIUM_STATE };
          }
          const now = new Date();
          const expiresAt =
            planType === "lifetime"
              ? null
              : new Date(now.getTime() + (planType === "monthly" ? 30 : 365) * 24 * 60 * 60 * 1000).toISOString();
          return {
            premium: {
              planType,
              status: "test",
              source: "test",
              activatedAt: now.toISOString(),
              expiresAt,
              lastPurchasedPlanType: planType
            }
          };
        }),
      restoreTestPremium: () => {
        if (!isTestPremiumEnabled()) return false;
        const lastPlanType = get().premium.lastPurchasedPlanType;
        if (!lastPlanType) return false;
        get().activateTestPremium(lastPlanType);
        return true;
      },
      resetPremium: () => set({ premium: DEFAULT_PREMIUM_STATE }),
      resetOnboarding: () =>
        set(() => {
          const next = createInitialState();
          return {
            user: next.user,
            onboardingComplete: next.onboardingComplete,
            profile: next.profile,
            activePlanId: next.activePlanId,
            logs: next.logs,
            session: next.session,
            premium: get().premium
          };
        })
    }),
    {
      name: "home-fitness-store",
      version: CURRENT_STORAGE_SCHEMA_VERSION,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        onboardingComplete: state.onboardingComplete,
        profile: state.profile,
        activePlanId: state.activePlanId,
        logs: state.logs,
        session: state.session,
        premium: state.premium
      }),
      migrate: (persistedState) => normalizePersistedState(persistedState),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...normalizePersistedState(persistedState)
      })
    }
  )
);

export function getStreak(logs: WorkoutLog[]) {
  if (logs.length === 0) return 0;
  const days = new Set(logs.map((log) => getLocalDateKey(log.date)));
  let cursor = getLocalDateKey(new Date());
  let streak = 0;

  if (!days.has(cursor)) {
    cursor = addDaysToDateKey(cursor, -1);
  }

  while (days.has(cursor)) {
    streak += 1;
    cursor = addDaysToDateKey(cursor, -1);
  }

  return streak;
}

function isWorkoutLog(value: unknown): value is WorkoutLog {
  if (!value || typeof value !== "object") return false;

  const log = value as Partial<WorkoutLog>;

  return (
    typeof log.id === "string" &&
    typeof log.workoutId === "string" &&
    typeof log.date === "string" &&
    typeof log.minutes === "number" &&
    typeof log.exercisesCompleted === "number"
  );
}

function normalizePremiumState(value: unknown): PremiumState {
  if (!value || typeof value !== "object") return DEFAULT_PREMIUM_STATE;

  const premium = value as Partial<PremiumState>;
  const planType =
    premium.planType === "monthly" ||
    premium.planType === "yearly" ||
    premium.planType === "lifetime" ||
    premium.planType === "free"
      ? premium.planType
      : "free";
  const status =
    premium.status === "active" ||
    premium.status === "test" ||
    premium.status === "expired" ||
    premium.status === "revoked" ||
    premium.status === "inactive"
      ? premium.status
      : planType === "free"
        ? "inactive"
        : "test";
  const source =
    premium.source === "test" || premium.source === "app_store" || premium.source === "play_store" || premium.source === "none"
      ? premium.source
      : planType === "free"
        ? "none"
        : "test";
  const lastPurchasedPlanType =
    premium.lastPurchasedPlanType === "monthly" ||
    premium.lastPurchasedPlanType === "yearly" ||
    premium.lastPurchasedPlanType === "lifetime"
      ? premium.lastPurchasedPlanType
      : planType === "free"
        ? null
        : planType;

  return sanitizePremiumStateForRuntime({
    planType,
    status,
    source,
    activatedAt: typeof premium.activatedAt === "string" ? premium.activatedAt : null,
    expiresAt: typeof premium.expiresAt === "string" ? premium.expiresAt : null,
    lastPurchasedPlanType
  });
}
