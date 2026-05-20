import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import vm from "node:vm";

const root = process.cwd();
const require = createRequire(import.meta.url);
const sourcePath = path.join(root, "src", "utils", "date.ts");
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
const dateUtils = sandbox.exports;

assert.equal(
  dateUtils.getLocalDateKey("2026-05-17T17:30:00.000Z", -420),
  "2026-05-18",
  "date keys should respect local timezone offsets instead of raw UTC"
);

assert.equal(
  dateUtils.getLocalDateKey("2026-05-18T00:30:00.000Z", 240),
  "2026-05-17",
  "positive timezone offsets should also map to the correct local day"
);

assert.equal(
  dateUtils.getStartOfWeekDateKey("2026-05-18T04:00:00.000Z", -420),
  "2026-05-18",
  "Monday should remain the start of the local week"
);

assert.equal(
  dateUtils.getStartOfWeekDateKey("2026-05-24T14:00:00.000Z", -420),
  "2026-05-18",
  "Sunday night should still belong to the same Monday-start week"
);

const week = dateUtils.buildCurrentWeekCalendar("2026-05-21T09:00:00.000Z", ["Mon", "Wed", "Fri"], -420);

assert.equal(week.length, 7);
assert.equal(week[0].label, "Mon");
assert.equal(week[0].dateKey, "2026-05-18");
assert.equal(week[2].isPlanned, true);
assert.equal(week[3].isToday, true);
assert.equal(week[6].label, "Sun");
