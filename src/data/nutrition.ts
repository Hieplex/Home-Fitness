import { exerciseById, type FitnessGoal, type Level, type UserProfile, type Workout } from "@/data/workouts";

export type NutritionFocus = "leg-day" | "upper-body" | "core-conditioning" | "full-body" | "recovery";

export type NutritionMeal = {
  slot: string;
  title: string;
  calories: number;
  foods: string[];
  reason: string;
};

export type NutritionMicronutrient = {
  name: string;
  why: string;
  foods: string[];
};

export type NutritionGuide = {
  title: string;
  subtitle: string;
  focus: NutritionFocus;
  focusLabel: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  hydrationLiters: number;
  recoveryNote: string;
  micronutrients: NutritionMicronutrient[];
  meals: NutritionMeal[];
  disclaimer: string;
};

const macroTargets: Record<
  FitnessGoal,
  {
    training: { calories: number; protein: number; carbs: number; fats: number };
    recovery: { calories: number; protein: number; carbs: number; fats: number };
  }
> = {
  "build-muscle": {
    training: { calories: 2550, protein: 170, carbs: 300, fats: 75 },
    recovery: { calories: 2250, protein: 160, carbs: 220, fats: 80 }
  },
  "stay-fit": {
    training: { calories: 2200, protein: 145, carbs: 240, fats: 70 },
    recovery: { calories: 2000, protein: 135, carbs: 185, fats: 72 }
  },
  "lose-weight": {
    training: { calories: 1900, protein: 150, carbs: 180, fats: 60 },
    recovery: { calories: 1750, protein: 145, carbs: 150, fats: 58 }
  }
};

const levelAdjustments: Record<Level, { calories: number; protein: number; carbs: number; hydration: number }> = {
  beginner: { calories: 0, protein: 0, carbs: 0, hydration: 0 },
  intermediate: { calories: 90, protein: 6, carbs: 16, hydration: 0.2 },
  advanced: { calories: 170, protein: 12, carbs: 28, hydration: 0.35 }
};

const mealRatios = [0.25, 0.33, 0.15, 0.27] as const;

type FocusBlueprint = {
  focusLabel: string;
  title: string;
  subtitle: string;
  recoveryNote: string;
  meals: { slot: string; title: string; foods: string[]; reason: string }[];
  micronutrients: NutritionMicronutrient[];
};

const focusBlueprints: Record<NutritionFocus, FocusBlueprint> = {
  "leg-day": {
    focusLabel: "Leg day",
    title: "Refill and rebuild",
    subtitle: "Higher-carb meals help restore glycogen after squats, lunges, and glute work while keeping protein high for muscle repair.",
    recoveryNote: "Aim to eat your biggest carb serving within two hours after training to support recovery and leg power.",
    meals: [
      {
        slot: "Breakfast",
        title: "Greek yogurt oats bowl",
        foods: ["Greek yogurt", "rolled oats", "banana", "berries", "chia seeds"],
        reason: "Fast carbs plus leucine-rich dairy give you early recovery fuel."
      },
      {
        slot: "Lunch",
        title: "Chicken rice recovery plate",
        foods: ["grilled chicken", "jasmine rice", "spinach", "roasted carrots", "olive oil"],
        reason: "Lean protein and easy-digesting carbs help refill what hard lower-body sessions burn."
      },
      {
        slot: "Snack",
        title: "Shake and fruit",
        foods: ["whey shake", "milk", "banana", "peanut butter"],
        reason: "Convenient protein and potassium support muscle repair and cramp prevention."
      },
      {
        slot: "Dinner",
        title: "Salmon sweet potato bowl",
        foods: ["salmon", "sweet potato", "broccoli", "avocado", "pumpkin seeds"],
        reason: "Omega-3 fats and colorful produce round out recovery and reduce stiffness."
      }
    ],
    micronutrients: [
      { name: "Vitamin C", why: "Supports tissue repair and helps iron absorption.", foods: ["berries", "broccoli", "citrus"] },
      { name: "Magnesium", why: "Helps muscle relaxation and energy production.", foods: ["pumpkin seeds", "oats", "spinach"] },
      { name: "Potassium", why: "Supports fluid balance and muscle contraction.", foods: ["banana", "sweet potato", "yogurt"] }
    ]
  },
  "upper-body": {
    focusLabel: "Upper body",
    title: "Press, pull, recover",
    subtitle: "This menu leans into steady protein intake to support chest, shoulder, back, and arm recovery without overloading the day.",
    recoveryNote: "Split protein across the day instead of chasing one massive dinner. That pattern is easier on recovery and appetite.",
    meals: [
      {
        slot: "Breakfast",
        title: "Egg and avocado toast",
        foods: ["eggs", "sourdough toast", "avocado", "orange"],
        reason: "Protein, healthy fats, and vitamin C start the day strong."
      },
      {
        slot: "Lunch",
        title: "Turkey quinoa bowl",
        foods: ["turkey", "quinoa", "mixed greens", "bell peppers", "olive oil"],
        reason: "Balanced protein and grains help shoulder and upper-back sessions bounce back."
      },
      {
        slot: "Snack",
        title: "Cottage cheese and pineapple",
        foods: ["cottage cheese", "pineapple", "almonds"],
        reason: "A compact protein hit keeps recovery moving between meals."
      },
      {
        slot: "Dinner",
        title: "Beef stir-fry",
        foods: ["lean beef", "rice", "bok choy", "mushrooms", "sesame"],
        reason: "Iron, zinc, and protein support the heavier pushing and pulling work."
      }
    ],
    micronutrients: [
      { name: "Omega-3", why: "Helps manage soreness from repeated upper-body volume.", foods: ["salmon", "chia", "walnuts"] },
      { name: "Vitamin B6", why: "Supports protein metabolism and energy use.", foods: ["turkey", "banana", "potatoes"] },
      { name: "Zinc", why: "Supports recovery and immune resilience during hard training weeks.", foods: ["beef", "pumpkin seeds", "yogurt"] }
    ]
  },
  "core-conditioning": {
    focusLabel: "Core and conditioning",
    title: "Stay light, stay sharp",
    subtitle: "The menu keeps digestion calm and energy steady so you can train hard without feeling weighed down.",
    recoveryNote: "For lighter conditioning days, prioritize hydration and protein first, then match carbs to session length and sweat loss.",
    meals: [
      {
        slot: "Breakfast",
        title: "Protein overnight oats",
        foods: ["oats", "protein powder", "berries", "flax", "milk"],
        reason: "Steady-release carbs support energy without a heavy start."
      },
      {
        slot: "Lunch",
        title: "Tuna wrap combo",
        foods: ["tuna", "whole-grain wrap", "lettuce", "tomato", "yogurt dip"],
        reason: "Lean protein and moderate carbs fit mobility and core-focused work well."
      },
      {
        slot: "Snack",
        title: "Kefir and kiwi",
        foods: ["kefir", "kiwi", "mixed nuts"],
        reason: "Easy digestion and a small protein bump help keep the day smooth."
      },
      {
        slot: "Dinner",
        title: "Chicken grain bowl",
        foods: ["chicken thigh", "farro", "cucumber", "greens", "feta"],
        reason: "Enough carbs to recover, enough protein to keep progress moving."
      }
    ],
    micronutrients: [
      { name: "Magnesium", why: "Supports trunk stability work and recovery.", foods: ["nuts", "seeds", "greens"] },
      { name: "Vitamin D", why: "Supports muscle function and general resilience.", foods: ["eggs", "salmon", "fortified dairy"] },
      { name: "Calcium", why: "Supports contractions and bone health when training volume builds up.", foods: ["kefir", "yogurt", "greens"] }
    ]
  },
  "full-body": {
    focusLabel: "Full body",
    title: "Cover the whole session",
    subtitle: "Balanced carbs and protein work best when the workout spreads effort across legs, push, pull, and core patterns.",
    recoveryNote: "Use a mixed plate at most meals: protein first, colorful plants second, then enough carbs to match your session load.",
    meals: [
      {
        slot: "Breakfast",
        title: "Egg scramble and oats",
        foods: ["eggs", "spinach", "oats", "berries", "peanut butter"],
        reason: "Balanced macros suit a mixed training day."
      },
      {
        slot: "Lunch",
        title: "Lean beef rice bowl",
        foods: ["lean beef", "rice", "green beans", "pepper mix", "olive oil"],
        reason: "Protein and carbs refill energy after compound work."
      },
      {
        slot: "Snack",
        title: "Yogurt parfait",
        foods: ["Greek yogurt", "granola", "banana", "walnuts"],
        reason: "An easy way to stack more protein without a full meal."
      },
      {
        slot: "Dinner",
        title: "Salmon potato plate",
        foods: ["salmon", "baby potatoes", "asparagus", "cottage cheese"],
        reason: "Rounds out the day with recovery fats, carbs, and more protein."
      }
    ],
    micronutrients: [
      { name: "Iron", why: "Helps oxygen delivery when total workload climbs.", foods: ["beef", "spinach", "beans"] },
      { name: "Vitamin C", why: "Pairs well with iron-rich meals and tissue recovery.", foods: ["berries", "citrus", "peppers"] },
      { name: "Omega-3", why: "Supports joint comfort and recovery from mixed training volume.", foods: ["salmon", "chia", "walnuts"] }
    ]
  },
  recovery: {
    focusLabel: "Recovery day",
    title: "Heal and reset",
    subtitle: "Today leans toward steady protein, micronutrients, and enough carbs to restore energy without pretending it is a heavy training day.",
    recoveryNote: "Keep portions calm, stay hydrated, and use this day to clear soreness before the next session.",
    meals: [
      {
        slot: "Breakfast",
        title: "Veggie omelet and toast",
        foods: ["eggs", "spinach", "mushrooms", "toast", "fruit"],
        reason: "Easy protein and produce give you a clean recovery start."
      },
      {
        slot: "Lunch",
        title: "Chicken lentil soup",
        foods: ["chicken", "lentils", "carrots", "celery", "whole-grain bread"],
        reason: "Protein, fiber, and minerals keep recovery moving without a heavy meal."
      },
      {
        slot: "Snack",
        title: "Greek yogurt and walnuts",
        foods: ["Greek yogurt", "walnuts", "honey", "berries"],
        reason: "Useful protein and fats for a lower-intensity day."
      },
      {
        slot: "Dinner",
        title: "Baked cod rice plate",
        foods: ["cod", "rice", "broccoli", "olive oil", "lemon"],
        reason: "A lighter dinner still covers protein, carbs, and anti-inflammatory support."
      }
    ],
    micronutrients: [
      { name: "Omega-3", why: "Supports recovery when you are not chasing workout intensity.", foods: ["fish", "chia", "walnuts"] },
      { name: "Magnesium", why: "Supports sleep quality and muscle relaxation.", foods: ["greens", "nuts", "beans"] },
      { name: "Vitamin C", why: "Supports general recovery and immune resilience.", foods: ["berries", "citrus", "broccoli"] }
    ]
  }
};

export function inferNutritionFocus(workout: Workout | null | undefined): NutritionFocus {
  if (!workout) return "recovery";

  let lower = 0;
  let upper = 0;
  let core = 0;

  workout.exercises.forEach((exerciseId) => {
    const exercise = exerciseById(exerciseId);
    if (!exercise) return;

    exercise.muscles.forEach((muscle) => {
      const normalized = muscle.toLowerCase();

      if (normalized.includes("quad") || normalized.includes("glute") || normalized.includes("hamstring") || normalized.includes("leg")) {
        lower += 1;
        return;
      }

      if (
        normalized.includes("chest") ||
        normalized.includes("shoulder") ||
        normalized.includes("tricep") ||
        normalized.includes("back") ||
        normalized.includes("bicep")
      ) {
        upper += 1;
        return;
      }

      if (normalized.includes("core") || normalized.includes("balance")) {
        core += 1;
      }
    });
  });

  if (lower >= upper && lower >= core && lower >= 2) return "leg-day";
  if (upper > lower && upper >= core && upper >= 2) return "upper-body";
  if (core > lower && core > upper) return "core-conditioning";
  return "full-body";
}

export function buildNutritionGuide(
  profile: UserProfile,
  workout: Workout | null | undefined,
  options?: { trainingDay?: boolean }
): NutritionGuide {
  const trainingDay = Boolean(options?.trainingDay);
  const focus = trainingDay ? inferNutritionFocus(workout) : "recovery";
  const blueprint = focusBlueprints[focus];
  const target = macroTargets[profile.goal][trainingDay ? "training" : "recovery"];
  const levelAdjustment = levelAdjustments[profile.level];
  const focusAdjustment = getFocusMacroAdjustment(focus);

  const calories = target.calories + levelAdjustment.calories + focusAdjustment.calories;
  const proteinGrams = target.protein + levelAdjustment.protein + focusAdjustment.protein;
  const carbsGrams = target.carbs + levelAdjustment.carbs + focusAdjustment.carbs;
  const fatsGrams = target.fats + focusAdjustment.fats;
  const hydrationLiters = roundToOneDecimal(2.4 + (trainingDay ? 0.4 : 0) + levelAdjustment.hydration + (profile.place === "gym" ? 0.2 : 0));

  return {
    title: blueprint.title,
    subtitle: blueprint.subtitle,
    focus,
    focusLabel: blueprint.focusLabel,
    calories,
    proteinGrams,
    carbsGrams,
    fatsGrams,
    hydrationLiters,
    recoveryNote: blueprint.recoveryNote,
    micronutrients: blueprint.micronutrients,
    meals: blueprint.meals.map((meal, index) => ({
      ...meal,
      calories: roundToNearestFive(calories * mealRatios[index])
    })),
    disclaimer:
      "Guide only. Calories and macros here are broad training estimates based on your goal, level, place, and workout context. Adjust for allergies, medical needs, body size, and advice from a qualified clinician or dietitian."
  };
}

function getFocusMacroAdjustment(focus: NutritionFocus) {
  switch (focus) {
    case "leg-day":
      return { calories: 140, protein: 8, carbs: 34, fats: 2 };
    case "upper-body":
      return { calories: 80, protein: 10, carbs: 12, fats: 0 };
    case "core-conditioning":
      return { calories: 25, protein: 0, carbs: 10, fats: 0 };
    case "full-body":
      return { calories: 60, protein: 6, carbs: 18, fats: 2 };
    case "recovery":
    default:
      return { calories: 0, protein: 0, carbs: 0, fats: 0 };
  }
}

function roundToNearestFive(value: number) {
  return Math.round(value / 5) * 5;
}

function roundToOneDecimal(value: number) {
  return Math.round(value * 10) / 10;
}
