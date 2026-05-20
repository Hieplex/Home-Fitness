const SAFE_RETURN_PATTERNS = [
  /^\/\(tabs\)\/coach$/,
  /^\/\(tabs\)\/progress$/,
  /^\/\(tabs\)\/profile$/,
  /^\/\(tabs\)\/schedule$/,
  /^\/\(tabs\)\/workouts$/,
  /^\/history\/[^/]+$/,
  /^\/workout\/[^/]+$/
];

export function resolveSafePaywallReturnPath(value?: string | string[]) {
  if (typeof value !== "string") return null;
  return SAFE_RETURN_PATTERNS.some((pattern) => pattern.test(value)) ? value : null;
}
