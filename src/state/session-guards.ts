import type { ExerciseSetLog, SessionDraft, SessionExerciseLog } from "@/state/session-utils";

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function sanitizeSet(value: unknown): ExerciseSetLog | null {
  if (!value || typeof value !== "object") return null;

  const set = value as Partial<ExerciseSetLog>;
  if (!isString(set.id) || !isNumber(set.setNumber) || typeof set.completed !== "boolean") return null;

  return {
    id: set.id,
    setNumber: set.setNumber,
    targetReps: isNumber(set.targetReps) ? set.targetReps : undefined,
    targetSeconds: isNumber(set.targetSeconds) ? set.targetSeconds : undefined,
    reps: isNumber(set.reps) ? set.reps : undefined,
    seconds: isNumber(set.seconds) ? set.seconds : undefined,
    weight: isNumber(set.weight) ? set.weight : 0,
    completed: set.completed,
    completedAt: isString(set.completedAt) ? set.completedAt : undefined
  };
}

function sanitizeExercise(value: unknown): SessionExerciseLog | null {
  if (!value || typeof value !== "object") return null;

  const exercise = value as Partial<SessionExerciseLog>;
  if (!isString(exercise.exerciseId) || !Array.isArray(exercise.sets)) return null;

  const sets = exercise.sets.map(sanitizeSet).filter(Boolean) as ExerciseSetLog[];
  if (sets.length === 0) return null;

  return {
    exerciseId: exercise.exerciseId,
    sets,
    notes: isString(exercise.notes) ? exercise.notes : "",
    rpe: isNumber(exercise.rpe) ? exercise.rpe : undefined
  };
}

export function sanitizeSessionDraft(value: unknown): SessionDraft | null {
  if (!value || typeof value !== "object") return null;

  const session = value as Partial<SessionDraft>;
  if (!isString(session.workoutId) || !isNumber(session.startedAt) || !Array.isArray(session.exercises)) {
    return null;
  }

  const exercises = session.exercises.map(sanitizeExercise).filter(Boolean) as SessionExerciseLog[];
  if (exercises.length === 0) return null;

  return {
    workoutId: session.workoutId,
    startedAt: session.startedAt,
    exercises
  };
}
