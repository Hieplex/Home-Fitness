import type { UserProfile, Workout } from "@/data/workouts";

export type PlannedWorkout = {
  day: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
  workout: Workout;
  time: string;
};

const weekDays: PlannedWorkout["day"][] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function buildWeeklyPlan(profile: UserProfile | null | undefined, workouts: Workout[]) {
  if (workouts.length === 0) return [];

  const preferred = workouts.filter((workout) => !profile || workout.place === profile.place);
  const pool = preferred.length ? preferred : workouts;
  const daysPerWeek = Math.max(2, Math.min(profile?.daysPerWeek ?? 4, 5));
  const indexes = daysPerWeek === 2 ? [1, 4] : daysPerWeek === 3 ? [0, 2, 4] : daysPerWeek === 4 ? [0, 2, 4, 6] : [0, 1, 3, 4, 6];

  return indexes.map((dayIndex, index) => ({
    day: weekDays[dayIndex],
    workout: pool[index % pool.length],
    time: profile?.place === "gym" ? "6:30 PM" : "7:00 PM"
  }));
}

export function getNextPlannedWorkout(plan: PlannedWorkout[], today = new Date()) {
  if (plan.length === 0) return null;
  const currentIndex = (today.getDay() + 6) % 7;
  return (
    plan.find((item) => weekDays.indexOf(item.day) >= currentIndex) ??
    plan[0]
  );
}
