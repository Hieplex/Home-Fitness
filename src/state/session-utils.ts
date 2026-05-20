type WorkoutLike = {
  id: string;
  exercises: string[];
};

type ExerciseLike = {
  id: string;
  reps?: number;
  durationSec?: number;
  sets: number;
};

export type ExerciseSetLog = {
  id: string;
  setNumber: number;
  targetReps?: number;
  targetSeconds?: number;
  reps?: number;
  seconds?: number;
  weight: number;
  completed: boolean;
  completedAt?: string;
};

export type SessionExerciseLog = {
  exerciseId: string;
  sets: ExerciseSetLog[];
  notes: string;
  rpe?: number;
};

export type SessionDraft = {
  workoutId: string;
  exercises: SessionExerciseLog[];
  startedAt: number;
};

export type SessionSummary = {
  totalSets: number;
  completedSets: number;
  exercisesCompleted: number;
  totalVolume: number;
  averageRpe?: number;
};

export type SessionSetTarget = {
  exerciseId: string;
  setId: string;
  exerciseIndex: number;
  setIndex: number;
  setNumber: number;
  remainingSets: number;
  totalSets: number;
};

export function createSessionDraft(
  workout: WorkoutLike,
  availableExercises: ExerciseLike[],
  startedAt = Date.now()
): SessionDraft {
  const exerciseMap = new Map(availableExercises.map((exercise) => [exercise.id, exercise]));

  return {
    workoutId: workout.id,
    startedAt,
    exercises: workout.exercises.flatMap((exerciseId) => {
      const exercise = exerciseMap.get(exerciseId);
      if (!exercise) return [];

      return [
        {
          exerciseId,
          notes: "",
          sets: Array.from({ length: exercise.sets }, (_, index) => {
            const setNumber = index + 1;
            return {
              id: `${exerciseId}-set-${setNumber}`,
              setNumber,
              targetReps: exercise.reps,
              targetSeconds: exercise.durationSec,
              reps: exercise.reps,
              seconds: exercise.durationSec,
              weight: 0,
              completed: false
            };
          })
        }
      ];
    })
  };
}

export function updateSessionSet(
  session: SessionDraft,
  exerciseId: string,
  setId: string,
  patch: Partial<Pick<ExerciseSetLog, "reps" | "seconds" | "weight" | "completed">>
): SessionDraft {
  const completedAt =
    patch.completed === true ? new Date().toISOString() : patch.completed === false ? undefined : undefined;

  return {
    ...session,
    exercises: session.exercises.map((exercise) =>
      exercise.exerciseId === exerciseId
        ? {
            ...exercise,
            sets: exercise.sets.map((set) =>
              set.id === setId
                ? {
                    ...set,
                    ...patch,
                    completedAt: patch.completed === undefined ? set.completedAt : completedAt
                  }
                : set
            )
          }
        : exercise
    )
  };
}

export function updateSessionExercise(
  session: SessionDraft,
  exerciseId: string,
  patch: Partial<Pick<SessionExerciseLog, "notes" | "rpe">>
): SessionDraft {
  return {
    ...session,
    exercises: session.exercises.map((exercise) =>
      exercise.exerciseId === exerciseId ? { ...exercise, ...patch } : exercise
    )
  };
}

export function calculateSessionSummary(session: SessionDraft): SessionSummary {
  const totalSets = session.exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0);
  const completedSets = session.exercises.reduce(
    (sum, exercise) => sum + exercise.sets.filter((set) => set.completed).length,
    0
  );
  const exercisesCompleted = session.exercises.filter(
    (exercise) => exercise.sets.length > 0 && exercise.sets.every((set) => set.completed)
  ).length;
  const totalVolume = session.exercises.reduce(
    (sum, exercise) =>
      sum +
      exercise.sets.reduce((setSum, set) => {
        if (!set.completed) return setSum;
        return setSum + Math.max(0, set.weight) * Math.max(0, set.reps ?? 0);
      }, 0),
    0
  );
  const rpes = session.exercises
    .map((exercise) => exercise.rpe)
    .filter((value): value is number => typeof value === "number");

  return {
    totalSets,
    completedSets,
    exercisesCompleted,
    totalVolume,
    averageRpe: rpes.length
      ? Math.round((rpes.reduce((sum, value) => sum + value, 0) / rpes.length) * 10) / 10
      : undefined
  };
}

export function getNextSessionSet(session: SessionDraft): SessionSetTarget | null {
  const totalSets = session.exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0);
  let seenIncomplete = 0;

  for (let exerciseIndex = 0; exerciseIndex < session.exercises.length; exerciseIndex += 1) {
    const exercise = session.exercises[exerciseIndex];

    for (let setIndex = 0; setIndex < exercise.sets.length; setIndex += 1) {
      const set = exercise.sets[setIndex];
      if (set.completed) continue;

      seenIncomplete += 1;

      return {
        exerciseId: exercise.exerciseId,
        setId: set.id,
        exerciseIndex,
        setIndex,
        setNumber: set.setNumber,
        remainingSets:
          seenIncomplete +
          session.exercises
            .slice(exerciseIndex)
            .reduce((sum, item, index) => {
              const start = index === 0 ? setIndex + 1 : 0;
              return sum + item.sets.slice(start).filter((sessionSet) => !sessionSet.completed).length;
            }, 0),
        totalSets
      };
    }
  }

  return null;
}

export function completeSessionSet(session: SessionDraft, exerciseId: string, setId: string): SessionDraft {
  return updateSessionSet(session, exerciseId, setId, { completed: true });
}

export function isSessionComplete(session: SessionDraft): boolean {
  const summary = calculateSessionSummary(session);
  return summary.totalSets > 0 && summary.completedSets === summary.totalSets;
}
