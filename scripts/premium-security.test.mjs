import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import vm from "node:vm";

const root = process.cwd();
const require = createRequire(import.meta.url);

function loadModule(relativePath, globals = {}) {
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
    console,
    globalThis: globals,
    ...globals
  };

  vm.runInNewContext(compiled, sandbox, { filename: sourcePath });
  return sandbox.exports;
}

const premium = loadModule(path.join("src", "state", "premium.ts"));
const paywall = loadModule(path.join("src", "utils", "paywall.ts"));
const premiumDev = loadModule(path.join("src", "state", "premium.ts"), { __DEV__: true });

const testPremiumState = {
  planType: "monthly",
  status: "test",
  source: "test",
  activatedAt: "2026-05-20T00:00:00.000Z",
  expiresAt: "2026-06-20T00:00:00.000Z",
  lastPurchasedPlanType: "monthly"
};

assert.equal(premium.isTestPremiumEnabled(), false);
assert.equal(premium.hasPremiumAccess(testPremiumState), false);
assert.deepEqual(premium.sanitizePremiumStateForRuntime(testPremiumState), premium.DEFAULT_PREMIUM_STATE);
assert.equal(
  premium.hasPremiumAccess({
    ...testPremiumState,
    status: "active",
    source: "play_store"
  }),
  true
);

assert.equal(premiumDev.isTestPremiumEnabled(), true);
assert.equal(premiumDev.hasPremiumAccess(testPremiumState), true);

assert.equal(paywall.resolveSafePaywallReturnPath("/(tabs)/progress"), "/(tabs)/progress");
assert.equal(paywall.resolveSafePaywallReturnPath("/workout/home-full-body-starter"), "/workout/home-full-body-starter");
assert.equal(paywall.resolveSafePaywallReturnPath("https://example.com"), null);
assert.equal(paywall.resolveSafePaywallReturnPath("/../../secrets"), null);
assert.equal(paywall.resolveSafePaywallReturnPath(["/(tabs)/progress"]), null);
