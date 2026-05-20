import type { UserProfile, WorkoutLog } from "@/data/workouts";
import type { ExerciseSetLog, SessionExerciseLog } from "@/state/session-utils";

export const CURRENT_STORAGE_SCHEMA_VERSION = 2;

export type LocalUser = {
  id: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: "local-only" | "pending-sync" | "synced";
};

export type StoredUserProfile = UserProfile & {
  userId: string;
  createdAt: string;
  updatedAt: string;
  schemaVersion: number;
};

export function createLocalUser(now = new Date()): LocalUser {
  const timestamp = now.toISOString();

  return {
    id: createLocalUserId(now),
    createdAt: timestamp,
    updatedAt: timestamp,
    syncStatus: "local-only"
  };
}

export function createLocalUserId(now = new Date()) {
  const random = Math.random().toString(36).slice(2, 12);
  return `local_${now.getTime().toString(36)}_${random}`;
}

export function ensureLocalUser(value: unknown, now = new Date(), fallbackId?: string): LocalUser {
  if (isLocalUser(value)) {
    return {
      id: value.id,
      createdAt: value.createdAt,
      updatedAt: value.updatedAt,
      syncStatus: value.syncStatus
    };
  }

  const user = createLocalUser(now);
  return fallbackId ? { ...user, id: fallbackId } : user;
}

export function normalizeProfile(
  profile: UserProfile | StoredUserProfile | null | undefined,
  user: LocalUser,
  now = new Date()
): StoredUserProfile | null {
  if (!profile) return null;

  const existing = profile as Partial<StoredUserProfile>;
  const timestamp = now.toISOString();

  return {
    ...profile,
    userId: existing.userId ?? user.id,
    createdAt: existing.createdAt ?? timestamp,
    updatedAt: timestamp,
    schemaVersion: CURRENT_STORAGE_SCHEMA_VERSION
  };
}

export function normalizeWorkoutLog(
  log: WorkoutLog,
  user: LocalUser,
  now = new Date()
): WorkoutLog {
  const timestamp = now.toISOString();
  const exerciseLogs = sanitizeExerciseLogs(log.exerciseLogs);

  return {
    ...log,
    userId: log.userId ?? user.id,
    exerciseLogs,
    totalSets: log.totalSets ?? exerciseLogs?.reduce((sum, exercise) => sum + exercise.sets.length, 0),
    completedSets:
      log.completedSets ??
      exerciseLogs?.reduce(
        (sum, exercise) => sum + exercise.sets.filter((sessionSet) => sessionSet.completed).length,
        0
      ),
    totalVolume:
      log.totalVolume ??
      exerciseLogs?.reduce(
        (sum, exercise) =>
          sum +
          exercise.sets.reduce(
            (setSum, sessionSet) =>
              sessionSet.completed
                ? setSum + Math.max(0, sessionSet.weight) * Math.max(0, sessionSet.reps ?? 0)
                : setSum,
            0
          ),
        0
      ),
    completedAt: log.completedAt ?? log.date,
    createdAt: log.createdAt ?? timestamp,
    updatedAt: log.updatedAt ?? timestamp,
    syncStatus: log.syncStatus ?? "local-only",
    schemaVersion: CURRENT_STORAGE_SCHEMA_VERSION
  };
}

function isLocalUser(value: unknown): value is LocalUser {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Partial<LocalUser>;

  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.updatedAt === "string" &&
    (candidate.syncStatus === "local-only" ||
      candidate.syncStatus === "pending-sync" ||
      candidate.syncStatus === "synced")
  );
}

function sanitizeExerciseLogs(value: WorkoutLog["exerciseLogs"]): SessionExerciseLog[] | undefined {
  if (!Array.isArray(value)) return undefined;

  const exerciseLogs = value
    .map((exercise) => sanitizeExerciseLog(exercise))
    .filter(Boolean) as SessionExerciseLog[];

  return exerciseLogs.length > 0 ? exerciseLogs : undefined;
}

function sanitizeExerciseLog(value: unknown): SessionExerciseLog | null {
  if (!value || typeof value !== "object") return null;

  const exercise = value as Partial<SessionExerciseLog>;
  if (typeof exercise.exerciseId !== "string" || !Array.isArray(exercise.sets)) return null;

  const sets = exercise.sets.map(sanitizeSet).filter(Boolean) as ExerciseSetLog[];
  if (sets.length === 0) return null;

  return {
    exerciseId: exercise.exerciseId,
    sets,
    notes: typeof exercise.notes === "string" ? exercise.notes : "",
    rpe: typeof exercise.rpe === "number" && Number.isFinite(exercise.rpe) ? exercise.rpe : undefined
  };
}

function sanitizeSet(value: unknown): ExerciseSetLog | null {
  if (!value || typeof value !== "object") return null;

  const set = value as Partial<ExerciseSetLog>;
  if (
    typeof set.id !== "string" ||
    typeof set.setNumber !== "number" ||
    !Number.isFinite(set.setNumber) ||
    typeof set.completed !== "boolean"
  ) {
    return null;
  }

  return {
    id: set.id,
    setNumber: set.setNumber,
    targetReps: typeof set.targetReps === "number" && Number.isFinite(set.targetReps) ? set.targetReps : undefined,
    targetSeconds:
      typeof set.targetSeconds === "number" && Number.isFinite(set.targetSeconds)
        ? set.targetSeconds
        : undefined,
    reps: typeof set.reps === "number" && Number.isFinite(set.reps) ? set.reps : undefined,
    seconds: typeof set.seconds === "number" && Number.isFinite(set.seconds) ? set.seconds : undefined,
    weight: typeof set.weight === "number" && Number.isFinite(set.weight) ? set.weight : 0,
    completed: set.completed,
    completedAt: typeof set.completedAt === "string" ? set.completedAt : undefined
  };
}
