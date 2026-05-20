import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import vm from "node:vm";

const root = process.cwd();
const require = createRequire(import.meta.url);
const sourcePath = path.join(root, "src", "data", "plan-utils.ts");
const source = fs.readFileSync(sourcePath, "utf8").replace(/import type[^;]+;\n/g, "");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020
  }
}).outputText;

const sandbox = {
  exports: {},
  module: { exports: {} },
  require,
  console
};

vm.runInNewContext(compiled, sandbox, { filename: sourcePath });
const planUtils = sandbox.exports;

const workouts = [
  { id: "home-a", place: "home" },
  { id: "home-b", place: "home" },
  { id: "gym-a", place: "gym" }
];

const beginnerHome = {
  place: "home",
  daysPerWeek: 4
};

const plan = planUtils.buildWeeklyPlan(beginnerHome, workouts);

assert.equal(plan.length, 4);
assert.equal(plan.map((item) => item.day).join(","), "Mon,Wed,Fri,Sun");
assert.ok(plan.every((item) => item.workout.place === "home"));
assert.equal(planUtils.getNextPlannedWorkout(plan, new Date("2026-05-16T12:00:00")).day, "Sun");

const gymPlan = planUtils.buildWeeklyPlan({ place: "gym", daysPerWeek: 3 }, workouts);
assert.equal(gymPlan.length, 3);
assert.ok(gymPlan.every((item) => item.workout.place === "gym"));
assert.equal(gymPlan[0].time, "6:30 PM");
