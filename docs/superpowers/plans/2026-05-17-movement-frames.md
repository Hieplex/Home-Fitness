# Movement Frames Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace one-image exercise teaching with a multi-frame movement tutorial model used across workout detail, exercise tutorial, and live session screens.

**Architecture:** Add a focused tutorial-frame data helper beside the workout data, so screens can request `getExerciseFrames(exercise)` and always receive setup, action, and reset frames. The first version reuses existing artwork as a fallback while adding distinct instructional labels, cues, and accent colors; the UI is then ready for unique generated start/mid/end assets per exercise.

**Tech Stack:** Expo SDK 55, React Native, TypeScript, expo-image, lucide-react-native, existing local test scripts.

---

### Task 1: Data Model And Helper

**Files:**
- Modify: `src/data/workouts.ts`
- Create: `scripts/tutorial-frames.test.mjs`
- Modify: `package.json`

- [ ] Add `ExerciseTutorialFrame` type with `id`, `title`, `cue`, `image`, and `accent`.
- [ ] Add optional `frames?: ExerciseTutorialFrame[]` to `Exercise`.
- [ ] Add `buildFallbackFrames(exercise)` and `getExerciseFrames(exercise)` exports.
- [ ] Add a Node test that confirms every exercise returns three frames with stable ids.

### Task 2: Tutorial UI

**Files:**
- Modify: `app/exercise/[id].tsx`

- [ ] Replace single hero image with a selected tutorial frame.
- [ ] Add three frame selector cards under the hero.
- [ ] Make the play timer advance selected frames while preserving the existing set timer behavior.

### Task 3: Session And Detail Previews

**Files:**
- Modify: `app/session/[id].tsx`
- Modify: `app/workout/[id].tsx`

- [ ] Show movement frame chips in the live session card so users can visualize the sequence during a set.
- [ ] Show a compact three-step preview inside each workout detail exercise row.

### Task 4: Verification

**Files:**
- Modify: `BUILD_PROGRESS.md`

- [ ] Run `npm.cmd run typecheck`.
- [ ] Run `npm.cmd run lint`.
- [ ] Run `npm.cmd run test:session`.
- [ ] Run `npm.cmd run test:plans`.
- [ ] Run `npm.cmd run test:tutorial`.
- [ ] Build/install Android and capture tutorial/detail screenshots.
- [ ] Update `BUILD_PROGRESS.md` with implementation and QA notes.
