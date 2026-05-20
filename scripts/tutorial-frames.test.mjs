import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import vm from "node:vm";

const root = process.cwd();
const nodeRequire = createRequire(import.meta.url);
const sourcePath = path.join(root, "src", "data", "workouts.ts");
const source = fs.readFileSync(sourcePath, "utf8").replace(/import\("[^"]+"\)[^;]+;/g, "unknown;");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020
  }
}).outputText;

function localRequire(request) {
  if (request.endsWith(".png")) return request;
  return nodeRequire(request);
}

const sandbox = {
  exports: {},
  module: { exports: {} },
  require: localRequire,
  console
};

vm.runInNewContext(compiled, sandbox, { filename: sourcePath });
const { exercises, getExerciseFrames } = sandbox.exports;

assert.ok(exercises.length >= 8);

for (const exercise of exercises) {
  const frames = getExerciseFrames(exercise);
  assert.equal(frames.length, 3, `${exercise.id} should have exactly 3 tutorial frames`);
  assert.equal(frames.map((frame) => frame.id).join(","), "setup,action,reset");
  assert.ok(frames.every((frame) => frame.image), `${exercise.id} frames should all include images`);
  assert.equal(new Set(frames.map((frame) => frame.image)).size, 3, `${exercise.id} should use distinct frame images`);
  assert.ok(frames.every((frame) => frame.title.length > 0), `${exercise.id} frames should all include titles`);
  assert.ok(frames.every((frame) => frame.cue.length > 0), `${exercise.id} frames should all include cues`);
}
