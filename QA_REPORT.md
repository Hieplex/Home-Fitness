# QA Report - Android Smoke Pass

Date: 2026-05-20  
App: `com.sir.homefitness`  
Device: `emulator-5554`  
Build: debug APK from `android/app/build/outputs/apk/debug/app-debug.apk`

## Summary

The app now compiles, installs, and launches under the new `Home Fitness` identity. On-device onboarding works, the app reaches the main tabs, and the workouts premium teaser is visible on emulator. Static verification also passed across type, lint, and app-specific test scripts.

## Verification Run

- `npm run typecheck` - passed
- `npm run lint` - passed
- `npm run test:dates` - passed
- `npm run test:nutrition` - passed
- `npm run test:session` - passed
- `npm run test:storage` - passed
- `npm run test:plans` - passed
- `npm run test:tutorial` - passed
- `adb install -r -t ...app-debug.apk` - passed
- `adb shell am start -n com.sir.homefitness/.MainActivity` - passed
- `dumpsys activity` confirmed `topResumedActivity=com.sir.homefitness/.MainActivity`

## Manual Flow Checked

1. Launch app on emulator.
2. Confirm onboarding screen: `Where do you want to workout?`
3. Select `Workout at Home`.
4. Confirm goal screen: `Set your goal`.
5. Continue through onboarding.
6. Confirm app reaches the tab shell.
7. Confirm `Progress` tab renders.
8. Confirm `Profile` tab renders.
9. Confirm `Workouts` tab renders.
10. Confirm premium teaser copy is visible in Workouts:
   - `Your starter path is free`
   - `Premium unlocks every program beyond your recommended starter workout`

## Findings

### Resolved - wrong Metro server caused false redbox

Observed:
- The emulator initially connected to an older Expo process from `C:\Users\Admin\habit-kit-clone-app` that was already using port `8081`.
- That caused Home Fitness to render a redbox for a missing `ExpoSharing` native module that does not belong to this app.

Resolution:
- Stopped the stray Metro process.
- Started Metro from `C:\Users\Admin\Develops Apps\Home Fitness`.
- Relaunched app.
- Onboarding and tab shell then rendered correctly.

### Remaining product gap - billing is test-only

Observed:
- Premium screen/state is implemented for testing and gating.
- No real App Store / Play Billing SDK is wired yet.

Impact:
- Launch-ready UI and entitlement flow exist.
- Real purchase execution still needs production billing integration before store release.

## Artifacts

- `qa/emulator-homefitness.png`
- `qa/window_dump.xml`
- `qa/metro-homefitness.log`
