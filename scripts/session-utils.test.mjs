import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import vm from "node:vm";

const root = process.cwd();
const require = createRequire(import.meta.url);
const sourcePath = path.join(root, "src", "state", "session-utils.ts");
const source = fs.readFileSync(sourcePath, "utf8");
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
const sessionUtils = sandbox.exports;

const workout = {
  id: "home-full-body-starter",
  exercises: ["squat", "plank"]
};

const exercises = [
  { id: "squat", reps: 12, sets: 3 },
  { id: "plank", durationSec: 30, sets: 2 }
];

const draft = sessionUtils.createSessionDraft(workout, exercises, 1000);

assert.equal(draft.workoutId, "home-full-body-starter");
assert.equal(draft.exercises.length, 2);
assert.equal(draft.exercises[0].sets.length, 3);
assert.equal(draft.exercises[0].sets[0].targetReps, 12);
assert.equal(draft.exercises[1].sets[0].targetSeconds, 30);

const adjusted = sessionUtils.updateSessionSet(draft, "squat", "squat-set-1", {
  reps: 15,
  weight: 20,
  completed: true
});

assert.equal(adjusted.exercises[0].sets[0].reps, 15);
assert.equal(adjusted.exercises[0].sets[0].weight, 20);
assert.equal(adjusted.exercises[0].sets[0].completed, true);
assert.equal(draft.exercises[0].sets[0].completed, false, "updates must be immutable");

const summary = sessionUtils.calculateSessionSummary(adjusted);

assert.equal(summary.completedSets, 1);
assert.equal(summary.totalSets, 5);
assert.equal(summary.totalVolume, 300);
assert.equal(summary.exercisesCompleted, 0);

const complete = adjusted.exercises.reduce((state, exercise) => {
  return exercise.sets.reduce(
    (next, set) =>
      sessionUtils.updateSessionSet(next, exercise.exerciseId, set.id, {
        completed: true
      }),
    state
  );
}, adjusted);

assert.equal(sessionUtils.calculateSessionSummary(complete).exercisesCompleted, 2);

const firstTarget = sessionUtils.getNextSessionSet(draft);

assert.equal(firstTarget.exerciseId, "squat");
assert.equal(firstTarget.setId, "squat-set-1");
assert.equal(firstTarget.exerciseIndex, 0);
assert.equal(firstTarget.setIndex, 0);
assert.equal(firstTarget.setNumber, 1);
assert.equal(firstTarget.remainingSets, 5);
assert.equal(firstTarget.totalSets, 5);

const afterOneSet = sessionUtils.completeSessionSet(draft, firstTarget.exerciseId, firstTarget.setId);
const secondTarget = sessionUtils.getNextSessionSet(afterOneSet);

assert.equal(afterOneSet.exercises[0].sets[0].completed, true);
assert.equal(draft.exercises[0].sets[0].completed, false, "completeSessionSet must be immutable");
assert.equal(secondTarget.exerciseId, "squat");
assert.equal(secondTarget.setId, "squat-set-2");
assert.equal(secondTarget.remainingSets, 4);

const finishedTarget = sessionUtils.getNextSessionSet(complete);

assert.equal(finishedTarget, null);
assert.equal(sessionUtils.isSessionComplete(complete), true);
assert.equal(sessionUtils.isSessionComplete(afterOneSet), false);
