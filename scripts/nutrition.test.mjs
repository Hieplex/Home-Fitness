import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import vm from "node:vm";

const root = process.cwd();
const require = createRequire(import.meta.url);
const sourcePath = path.join(root, "src", "data", "nutrition.ts");
const source = fs
  .readFileSync(sourcePath, "utf8")
  .replace(/import[^;]+;\n/g, "");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020
  }
}).outputText;

const exerciseMap = {
  squat: { muscles: ["Quads", "Glutes", "Core"] },
  lunge: { muscles: ["Legs", "Glutes", "Balance"] },
  press: { muscles: ["Chest", "Shoulders", "Triceps"] },
  plank: { muscles: ["Core", "Shoulders"] }
};

const sandbox = {
  exports: {},
  module: { exports: {} },
  require,
  console,
  exerciseById: (id) => exerciseMap[id]
};

vm.runInNewContext(compiled, sandbox, { filename: sourcePath });
const nutrition = sandbox.exports;

const guide = nutrition.buildNutritionGuide(
  {
    goal: "build-muscle",
    level: "intermediate",
    place: "gym"
  },
  {
    exercises: ["squat", "lunge", "plank"],
    title: "Leg Builder"
  },
  { trainingDay: true }
);

assert.equal(nutrition.inferNutritionFocus({ exercises: ["squat", "lunge", "plank"] }), "leg-day");
assert.equal(guide.focus, "leg-day");
assert.equal(guide.focusLabel, "Leg day");
assert.equal(guide.meals.length, 4);
assert.ok(guide.calories > 2700);
assert.ok(guide.proteinGrams >= 180);
assert.ok(guide.hydrationLiters >= 3);
assert.ok(guide.micronutrients.some((item) => item.name === "Magnesium"));

const recoveryGuide = nutrition.buildNutritionGuide(
  {
    goal: "stay-fit",
    level: "beginner",
    place: "home"
  },
  {
    exercises: ["press", "plank"],
    title: "Light Day"
  },
  { trainingDay: false }
);

assert.equal(recoveryGuide.focus, "recovery");
assert.ok(recoveryGuide.calories < guide.calories);
assert.ok(recoveryGuide.meals.every((meal) => meal.calories > 0));
