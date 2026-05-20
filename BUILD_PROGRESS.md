# Home Fitness Build Progress

Updated: 2026-05-20 02:30 Asia/Saigon

## Current Status

- Project folder and app identity were renamed from `glow-workout` to `Home Fitness`.
- Android native package now builds and launches as `com.sir.homefitness`.
- Test premium/paywall flow exists with three options: monthly, yearly, and lifetime.
- Premium gating is wired into workouts, progress, nutrition extras, history detail, and profile upgrade entry points.
- Shared UI surfaces were simplified to reduce heavy glow/shadow noise and improve hierarchy.
- Android emulator smoke pass completed on `emulator-5554`.
- Static checks pass: `typecheck`, `lint`, `test:dates`, `test:nutrition`, `test:session`, `test:storage`, `test:plans`, `test:tutorial`.

## Product Changes Completed

- Added test premium state and restore/reset helpers in `src/state/app-store.ts` and `src/state/premium.ts`.
- Added dedicated paywall screen in `app/paywall.tsx`.
- Added reusable premium CTA surface in `src/components/upgrade-card.tsx`.
- Added premium gating to:
  - `app/(tabs)/workouts.tsx`
  - `app/workout/[id].tsx`
  - `app/session/[id].tsx`
  - `app/(tabs)/progress.tsx`
  - `app/history/[id].tsx`
  - `app/(tabs)/coach.tsx`
  - `app/(tabs)/profile.tsx`
- Added legal/support screen in `app/legal.tsx`.
- Added `eas.json` for release workflow setup.
- Added direct `expo-image` dependency.
- Updated app config to:
  - `name: Home Fitness`
  - `slug: home-fitness`
  - `scheme: homefitness`
  - `ios.bundleIdentifier: com.sir.homefitness`
  - `android.package: com.sir.homefitness`

## Native Android Fixes

- Moved Android source files to the correct package path:
  - `android/app/src/main/java/com/sir/homefitness/MainActivity.kt`
  - `android/app/src/main/java/com/sir/homefitness/MainApplication.kt`
- Updated Gradle namespace/application ID to `com.sir.homefitness`.
- Verified generated React Native entry point now references `com.sir.homefitness.BuildConfig`.
- Installed debug APK successfully on emulator after removing the stale `com.sir.glowworkout` package.

## QA Notes

- Real device issue found during smoke pass:
  - Home Fitness initially launched against the wrong Metro server because `habit-kit-clone-app` was already holding port `8081`.
  - Result was a false redbox for missing `ExpoSharing` from the other app's bundle.
  - Fix was operational, not code: stop the stray Metro process and start Metro from Home Fitness.
- After reconnecting to the correct Metro instance, onboarding rendered correctly and the app reached the main tab shell.
- Workouts tab shows the premium teaser copy and the premium-gated library state on device.

## Remaining Launch Tasks

- Replace test premium state with real StoreKit / Google Play Billing integration.
- Add final production icon, splash, privacy policy URL, and support URL assets/config.
- Run a longer regression pass across completed workout save flow after premium gating changes.
- Prepare release builds and real store metadata/screenshots.
