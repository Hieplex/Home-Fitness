import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import vm from "node:vm";

const root = process.cwd();
const require = createRequire(import.meta.url);

function loadModule(relativePath) {
  const sourcePath = path.join(root, relativePath);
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
  return sandbox.exports;
}

const userData = loadModule(path.join("src", "data", "user.ts"));
const sessionGuards = loadModule(path.join("src", "state", "session-guards.ts"));

const safeLog = userData.normalizeWorkoutLog(
  {
    id: "log-1",
    workoutId: "home-full-body-starter",
    date: "2026-05-18T10:00:00.000Z",
    minutes: 20,
    exercisesCompleted: 1,
    exerciseLogs: [
      null,
      {
        exerciseId: "bodyweight-squat",
        notes: 7,
        sets: [
          { id: "set-1", setNumber: 1, reps: 12, weight: 0, completed: true },
          { broken: true }
        ]
      }
    ]
  },
  { id: "user-1", createdAt: "2026-05-18T00:00:00.000Z", updatedAt: "2026-05-18T00:00:00.000Z", syncStatus: "local-only" },
  new Date("2026-05-18T12:00:00.000Z")
);

assert.equal(safeLog.exerciseLogs.length, 1);
assert.equal(safeLog.exerciseLogs[0].sets.length, 1);
assert.equal(safeLog.exerciseLogs[0].notes, "");
assert.equal(safeLog.completedSets, 1);
assert.equal(safeLog.totalSets, 1);

const badDraft = sessionGuards.sanitizeSessionDraft({
  workoutId: "home-full-body-starter",
  startedAt: 1000,
  exercises: [
    null,
    {
      exerciseId: "bodyweight-squat",
      notes: 99,
      sets: [
        { id: "set-1", setNumber: 1, reps: 12, weight: 0, completed: true },
        { id: 7, setNumber: 2, completed: false }
      ]
    }
  ]
});

assert.equal(badDraft.workoutId, "home-full-body-starter");
assert.equal(badDraft.exercises.length, 1);
assert.equal(badDraft.exercises[0].notes, "");
assert.equal(badDraft.exercises[0].sets.length, 1);
assert.equal(badDraft.exercises[0].sets[0].id, "set-1");

assert.equal(
  sessionGuards.sanitizeSessionDraft({
    workoutId: "home-full-body-starter",
    startedAt: 1000,
    exercises: [{ exerciseId: "bodyweight-squat", sets: [null] }]
  }),
  null
);
