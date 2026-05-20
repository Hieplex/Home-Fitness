export type TrainingPlace = "home" | "gym";
export type FitnessGoal = "lose-weight" | "build-muscle" | "stay-fit";
export type Level = "beginner" | "intermediate" | "advanced";

export type UserProfile = {
  name: string;
  place: TrainingPlace;
  goal: FitnessGoal;
  level: Level;
  daysPerWeek: number;
  minutes: number;
};

export type Exercise = {
  id: string;
  name: string;
  emoji: string;
  image: number;
  frames?: ExerciseTutorialFrame[];
  equipment: string;
  muscles: string[];
  difficulty: Level;
  durationSec?: number;
  reps?: number;
  sets: number;
  cues: string[];
};

export type TutorialAccent = "energy" | "recovery" | "achievement";

export type ExerciseTutorialFrame = {
  id: "setup" | "action" | "reset";
  title: string;
  cue: string;
  image: number;
  accent: TutorialAccent;
};

export type Workout = {
  id: string;
  title: string;
  subtitle: string;
  place: TrainingPlace;
  goal: FitnessGoal;
  level: Level;
  minutes: number;
  image: number;
  accent: string;
  exercises: string[];
};

export type WorkoutLog = {
  id: string;
  userId?: string;
  workoutId: string;
  date: string;
  minutes: number;
  exercisesCompleted: number;
  totalSets?: number;
  completedSets?: number;
  totalVolume?: number;
  averageRpe?: number;
  exerciseLogs?: import("@/state/session-utils").SessionExerciseLog[];
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  syncStatus?: "local-only" | "pending-sync" | "synced";
  schemaVersion?: number;
};

export const referenceImages = {
  goal: require("../../assets/references/reference-01.png"),
  today: require("../../assets/references/reference-02.png"),
  explore: require("../../assets/references/reference-03.png"),
  detail: require("../../assets/references/reference-04.png"),
  tutorial: require("../../assets/references/reference-05.png"),
  coach: require("../../assets/references/reference-06.png"),
  profile: require("../../assets/references/reference-07.png"),
  rest: require("../../assets/references/reference-08.png"),
  progress: require("../../assets/references/reference-09.png"),
  schedule: require("../../assets/references/reference-10.png"),
  avatar: require("../../assets/crops/avatar.png"),
  homePlan: require("../../assets/crops/home-plan.png"),
  gymPlan: require("../../assets/crops/gym-plan.png"),
  workoutHomeFullBody: require("../../assets/crops/workout-home-full-body.png"),
  workoutCoreBlast: require("../../assets/crops/workout-core-blast.png"),
  workoutGymUpper: require("../../assets/crops/workout-gym-upper.png"),
  workoutGymFoundation: require("../../assets/crops/workout-gym-foundation.png"),
  squat: require("../../assets/crops/exercise-squat.png"),
  inclinePushup: require("../../assets/crops/exercise-incline-pushup.png"),
  plank: require("../../assets/crops/exercise-plank.png"),
  reverseLunge: require("../../assets/crops/exercise-reverse-lunge.png"),
  dumbbellRow: require("../../assets/crops/exercise-dumbbell-row.png"),
  dumbbellPress: require("../../assets/crops/exercise-dumbbell-press.png"),
  deadBug: require("../../assets/crops/exercise-dead-bug.png"),
  gluteBridge: require("../../assets/crops/exercise-glute-bridge.png"),
  squatSetup: require("../../assets/crops/frames/bodyweight-squat-setup.png"),
  squatAction: require("../../assets/crops/frames/bodyweight-squat-action.png"),
  squatReset: require("../../assets/crops/frames/bodyweight-squat-reset.png"),
  inclinePushupSetup: require("../../assets/crops/frames/incline-pushup-setup.png"),
  inclinePushupAction: require("../../assets/crops/frames/incline-pushup-action.png"),
  inclinePushupReset: require("../../assets/crops/frames/incline-pushup-reset.png"),
  plankSetup: require("../../assets/crops/frames/plank-setup.png"),
  plankAction: require("../../assets/crops/frames/plank-action.png"),
  plankReset: require("../../assets/crops/frames/plank-reset.png"),
  reverseLungeSetup: require("../../assets/crops/frames/reverse-lunge-setup.png"),
  reverseLungeAction: require("../../assets/crops/frames/reverse-lunge-action.png"),
  reverseLungeReset: require("../../assets/crops/frames/reverse-lunge-reset.png"),
  dumbbellRowSetup: require("../../assets/crops/frames/dumbbell-row-setup.png"),
  dumbbellRowAction: require("../../assets/crops/frames/dumbbell-row-action.png"),
  dumbbellRowReset: require("../../assets/crops/frames/dumbbell-row-reset.png"),
  dumbbellPressSetup: require("../../assets/crops/frames/dumbbell-press-setup.png"),
  dumbbellPressAction: require("../../assets/crops/frames/dumbbell-press-action.png"),
  dumbbellPressReset: require("../../assets/crops/frames/dumbbell-press-reset.png"),
  deadBugSetup: require("../../assets/crops/frames/dead-bug-setup.png"),
  deadBugAction: require("../../assets/crops/frames/dead-bug-action.png"),
  deadBugReset: require("../../assets/crops/frames/dead-bug-reset.png"),
  gluteBridgeSetup: require("../../assets/crops/frames/glute-bridge-setup.png"),
  gluteBridgeAction: require("../../assets/crops/frames/glute-bridge-action.png"),
  gluteBridgeReset: require("../../assets/crops/frames/glute-bridge-reset.png"),
  detailHero: require("../../assets/crops/detail-hero.png"),
  tutorialHero: require("../../assets/crops/squat-tutorial.png"),
  coachHero: require("../../assets/crops/coach-hero.png"),
  restHero: require("../../assets/crops/pushup-rest.png"),
  progressHero: require("../../assets/crops/progress-hero.png")
};

export const exercises: Exercise[] = [
  {
    id: "bodyweight-squat",
    name: "Bodyweight Squat",
    emoji: "SQ",
    image: referenceImages.squat,
    equipment: "No equipment",
    muscles: ["Quads", "Glutes", "Core"],
    difficulty: "beginner",
    reps: 12,
    sets: 3,
    frames: [
      { id: "setup", title: "Set up", cue: "Stand tall with feet under shoulders", image: referenceImages.squatSetup, accent: "energy" },
      { id: "action", title: "Sit low", cue: "Push hips back and keep chest proud", image: referenceImages.squatAction, accent: "recovery" },
      { id: "reset", title: "Stand tall", cue: "Drive through heels and reset posture", image: referenceImages.squatReset, accent: "achievement" }
    ],
    cues: ["Chest proud and back straight", "Knees follow your toes", "Move slow and controlled"]
  },
  {
    id: "incline-pushup",
    name: "Incline Push-up",
    emoji: "PU",
    image: referenceImages.inclinePushup,
    equipment: "Chair or bench",
    muscles: ["Chest", "Shoulders", "Triceps"],
    difficulty: "beginner",
    reps: 10,
    sets: 3,
    frames: [
      { id: "setup", title: "Set up", cue: "Hands on bench with body in one line", image: referenceImages.inclinePushupSetup, accent: "energy" },
      { id: "action", title: "Lower", cue: "Bring chest toward the bench with control", image: referenceImages.inclinePushupAction, accent: "recovery" },
      { id: "reset", title: "Press up", cue: "Push back to a strong straight line", image: referenceImages.inclinePushupReset, accent: "achievement" }
    ],
    cues: ["Brace your core", "Lower under control", "Keep elbows at a soft angle"]
  },
  {
    id: "plank",
    name: "Forearm Plank",
    emoji: "PL",
    image: referenceImages.plank,
    equipment: "Mat",
    muscles: ["Core", "Shoulders"],
    difficulty: "beginner",
    durationSec: 30,
    sets: 3,
    frames: [
      { id: "setup", title: "Set up", cue: "Elbows under shoulders and ribs tucked", image: referenceImages.plankSetup, accent: "energy" },
      { id: "action", title: "Hold", cue: "Keep a long line from head to heels", image: referenceImages.plankAction, accent: "recovery" },
      { id: "reset", title: "Rest", cue: "Drop knees softly and breathe", image: referenceImages.plankReset, accent: "achievement" }
    ],
    cues: ["Ribs down", "Squeeze glutes", "Breathe steady"]
  },
  {
    id: "reverse-lunge",
    name: "Reverse Lunge",
    emoji: "RL",
    image: referenceImages.reverseLunge,
    equipment: "No equipment",
    muscles: ["Legs", "Glutes", "Balance"],
    difficulty: "beginner",
    reps: 12,
    sets: 3,
    frames: [
      { id: "setup", title: "Set up", cue: "Stand tall and brace before stepping", image: referenceImages.reverseLungeSetup, accent: "energy" },
      { id: "action", title: "Step back", cue: "Lower until both knees bend with control", image: referenceImages.reverseLungeAction, accent: "recovery" },
      { id: "reset", title: "Return", cue: "Drive through the front heel to stand", image: referenceImages.reverseLungeReset, accent: "achievement" }
    ],
    cues: ["Step back softly", "Front heel stays planted", "Stand tall at the top"]
  },
  {
    id: "dumbbell-row",
    name: "Dumbbell Row",
    emoji: "DR",
    image: referenceImages.dumbbellRow,
    equipment: "Dumbbells",
    muscles: ["Back", "Biceps"],
    difficulty: "intermediate",
    reps: 12,
    sets: 3,
    frames: [
      { id: "setup", title: "Set up", cue: "Hinge with a flat back and weight hanging", image: referenceImages.dumbbellRowSetup, accent: "energy" },
      { id: "action", title: "Pull", cue: "Drive elbow toward ribs without twisting", image: referenceImages.dumbbellRowAction, accent: "recovery" },
      { id: "reset", title: "Lower", cue: "Control the dumbbell back under shoulder", image: referenceImages.dumbbellRowReset, accent: "achievement" }
    ],
    cues: ["Hinge at hips", "Pull elbow toward pocket", "Pause at the top"]
  },
  {
    id: "dumbbell-press",
    name: "Dumbbell Press",
    emoji: "DP",
    image: referenceImages.dumbbellPress,
    equipment: "Dumbbells and bench",
    muscles: ["Chest", "Shoulders", "Triceps"],
    difficulty: "intermediate",
    reps: 10,
    sets: 4,
    frames: [
      { id: "setup", title: "Set up", cue: "Dumbbells start at chest with wrists stacked", image: referenceImages.dumbbellPressSetup, accent: "energy" },
      { id: "action", title: "Press", cue: "Press straight up over the chest", image: referenceImages.dumbbellPressAction, accent: "recovery" },
      { id: "reset", title: "Lower", cue: "Bring weights down slowly to reset", image: referenceImages.dumbbellPressReset, accent: "achievement" }
    ],
    cues: ["Wrists stacked", "Control the lower", "Press smooth, not rushed"]
  },
  {
    id: "dead-bug",
    name: "Dead Bug",
    emoji: "DB",
    image: referenceImages.deadBug,
    equipment: "Mat",
    muscles: ["Core"],
    difficulty: "beginner",
    reps: 10,
    sets: 3,
    frames: [
      { id: "setup", title: "Set up", cue: "Arms up and knees stacked over hips", image: referenceImages.deadBugSetup, accent: "energy" },
      { id: "action", title: "Extend", cue: "Reach opposite arm and leg while back stays down", image: referenceImages.deadBugAction, accent: "recovery" },
      { id: "reset", title: "Return", cue: "Come back to tabletop before switching sides", image: referenceImages.deadBugReset, accent: "achievement" }
    ],
    cues: ["Lower back stays heavy", "Move opposite arm and leg", "Exhale as you extend"]
  },
  {
    id: "glute-bridge",
    name: "Glute Bridge",
    emoji: "GB",
    image: referenceImages.gluteBridge,
    equipment: "Mat",
    muscles: ["Glutes", "Hamstrings"],
    difficulty: "beginner",
    reps: 15,
    sets: 3,
    frames: [
      { id: "setup", title: "Set up", cue: "Feet planted and ribs down on the mat", image: referenceImages.gluteBridgeSetup, accent: "energy" },
      { id: "action", title: "Lift", cue: "Squeeze glutes and lift hips into a bridge", image: referenceImages.gluteBridgeAction, accent: "recovery" },
      { id: "reset", title: "Lower", cue: "Lower hips with control and keep knees steady", image: referenceImages.gluteBridgeReset, accent: "achievement" }
    ],
    cues: ["Drive through heels", "Pause and squeeze", "Do not overarch your back"]
  }
];

export const workouts: Workout[] = [
  {
    id: "home-full-body-starter",
    title: "Full Body Starter",
    subtitle: "Build strength at home",
    place: "home",
    goal: "stay-fit",
    level: "beginner",
    minutes: 25,
    image: referenceImages.workoutHomeFullBody,
    accent: "HM",
    exercises: ["bodyweight-squat", "incline-pushup", "plank", "reverse-lunge"]
  },
  {
    id: "home-core-blast",
    title: "Core Blast",
    subtitle: "Stronger core, better you",
    place: "home",
    goal: "lose-weight",
    level: "beginner",
    minutes: 18,
    image: referenceImages.workoutCoreBlast,
    accent: "CR",
    exercises: ["dead-bug", "plank", "glute-bridge", "bodyweight-squat"]
  },
  {
    id: "gym-upper-body",
    title: "Gym Upper Body",
    subtitle: "Build strength up top",
    place: "gym",
    goal: "build-muscle",
    level: "intermediate",
    minutes: 45,
    image: referenceImages.workoutGymUpper,
    accent: "UP",
    exercises: ["dumbbell-press", "dumbbell-row", "incline-pushup", "plank"]
  },
  {
    id: "gym-foundation",
    title: "Gym Foundation",
    subtitle: "Simple strength routine",
    place: "gym",
    goal: "stay-fit",
    level: "beginner",
    minutes: 35,
    image: referenceImages.workoutGymFoundation,
    accent: "GF",
    exercises: ["bodyweight-squat", "dumbbell-row", "dumbbell-press", "glute-bridge"]
  }
];

export function exerciseById(id: string) {
  return exercises.find((exercise) => exercise.id === id);
}

export function buildFallbackFrames(exercise: Exercise): ExerciseTutorialFrame[] {
  const setupCue = exercise.cues[0] ?? "Find a strong starting position";
  const actionCue = exercise.cues[1] ?? exercise.cues[0] ?? "Move with control through the main effort";
  const resetCue = exercise.cues[2] ?? exercise.cues[exercise.cues.length - 1] ?? "Return smoothly and breathe";

  return [
    {
      id: "setup",
      title: "Set up",
      cue: setupCue,
      image: exercise.image,
      accent: "energy"
    },
    {
      id: "action",
      title: exercise.reps ? "Move" : "Hold",
      cue: actionCue,
      image: exercise.image,
      accent: "recovery"
    },
    {
      id: "reset",
      title: "Reset",
      cue: resetCue,
      image: exercise.image,
      accent: "achievement"
    }
  ];
}

export function getExerciseFrames(exercise: Exercise): ExerciseTutorialFrame[] {
  return exercise.frames?.length ? exercise.frames : buildFallbackFrames(exercise);
}

export function workoutById(id: string) {
  return workouts.find((workout) => workout.id === id);
}

export function recommendWorkout(profile?: UserProfile | null) {
  if (!profile) return workouts[0];

  return (
    workouts
      .map((workout) => ({
        workout,
        score:
          (workout.place === profile.place ? 4 : 0) +
          (workout.goal === profile.goal ? 3 : 0) +
          (workout.level === profile.level ? 2 : 0)
      }))
      .sort((left, right) => right.score - left.score)[0]?.workout ?? workouts[0]
  );
}
