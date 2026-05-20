import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Maximize2, Pause, Play, RotateCcw, Volume2 } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { GlassCard } from "@/components/glass-card";
import { GlowButton } from "@/components/glow-button";
import { Screen } from "@/components/screen";
import { exerciseById, exercises, getExerciseFrames, type ExerciseTutorialFrame } from "@/data/workouts";
import { accents, colors, radii } from "@/theme/theme";

export default function ExerciseTutorialScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = exerciseById(id ?? "") ?? exercises[0];
  const initialSeconds = useMemo(() => exercise.durationSec ?? 40, [exercise.durationSec]);
  const frames = useMemo(() => getExerciseFrames(exercise), [exercise]);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [playing, setPlaying] = useState(false);
  const [currentSet, setCurrentSet] = useState(1);
  const [selectedFrameIndex, setSelectedFrameIndex] = useState(0);
  const activeFrame = frames[selectedFrameIndex] ?? frames[0];

  useEffect(() => {
    setSecondsLeft(initialSeconds);
    setPlaying(false);
    setCurrentSet(1);
    setSelectedFrameIndex(0);
  }, [initialSeconds, exercise.id]);

  useEffect(() => {
    if (!playing || secondsLeft <= 0) return;
    const handle = setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(handle);
  }, [playing, secondsLeft]);

  useEffect(() => {
    if (secondsLeft === 0) setPlaying(false);
  }, [secondsLeft]);

  useEffect(() => {
    if (!playing) return;
    const handle = setInterval(() => {
      setSelectedFrameIndex((value) => (value + 1) % frames.length);
    }, 2400);
    return () => clearInterval(handle);
  }, [frames.length, playing]);

  const progress = 1 - secondsLeft / initialSeconds;

  return (
    <Screen footerBottomOffset={24}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable
          onPress={() => router.back()}
          style={{
            width: 56,
            height: 56,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.78)"
          }}
        >
          <ArrowLeft color={colors.violet} size={26} />
        </Pressable>
        <Text style={{ color: colors.ink, fontSize: 22, fontWeight: "900" }}>Exercise tutorial</Text>
        <View style={{ width: 56 }} />
      </View>
      <GlassCard padded={false}>
        <View style={{ height: 540, borderRadius: radii.lg, overflow: "hidden", backgroundColor: "rgba(111,69,255,0.05)" }}>
          <Image
            source={activeFrame.image}
            style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
            contentFit="contain"
          />
          <View
            style={{
              position: "absolute",
              left: 18,
              right: 18,
              bottom: 18,
              padding: 16,
              borderRadius: radii.lg,
              backgroundColor: "rgba(255,255,255,0.9)",
              borderWidth: 1,
              borderColor: accents[activeFrame.accent].line
            }}
          >
            <Text style={{ color: accents[activeFrame.accent].deep, fontSize: 17, fontWeight: "900" }}>
              {selectedFrameIndex + 1}. {activeFrame.title}
            </Text>
            <Text style={{ color: colors.ink, fontSize: 18, lineHeight: 24, fontWeight: "800", marginTop: 4 }}>
              {activeFrame.cue}
            </Text>
          </View>
        </View>
      </GlassCard>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {frames.map((frame, index) => (
          <FrameSelector
            key={frame.id}
            frame={frame}
            index={index}
            selected={index === selectedFrameIndex}
            onPress={() => {
              setSelectedFrameIndex(index);
              setPlaying(false);
            }}
          />
        ))}
      </View>
      <GlassCard>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View
            style={{
              flex: 1,
              paddingHorizontal: 14,
              paddingVertical: 12,
              borderRadius: radii.pill,
              backgroundColor: accents.focus.soft
            }}
          >
            <Text style={{ color: accents.focus.deep, fontSize: 16, fontWeight: "900", textAlign: "center" }}>
              Set {currentSet} of {exercise.sets}
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              paddingHorizontal: 14,
              paddingVertical: 12,
              borderRadius: radii.pill,
              backgroundColor: "rgba(255,255,255,0.82)",
              borderWidth: 1,
              borderColor: colors.line
            }}
          >
            <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900", textAlign: "center", fontVariant: ["tabular-nums"] }}>
              {formatClock(secondsLeft)}
            </Text>
          </View>
          <View
            style={{
              flex: 1.1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              paddingHorizontal: 12,
              paddingVertical: 12,
              borderRadius: radii.pill,
              backgroundColor: "rgba(255,255,255,0.82)",
              borderWidth: 1,
              borderColor: colors.line
            }}
          >
            <Volume2 color={colors.mint} size={18} />
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.78} style={{ color: colors.mint, fontWeight: "900" }}>
              Voice guide
            </Text>
          </View>
        </View>
      </GlassCard>
      <GlowButton
        variant={currentSet >= exercise.sets ? "recovery" : "energy"}
        icon={currentSet >= exercise.sets ? Play : RotateCcw}
        onPress={() => {
          if (currentSet >= exercise.sets) {
            router.back();
            return;
          }
          setCurrentSet((value) => value + 1);
          setSecondsLeft(initialSeconds);
          setPlaying(true);
        }}
      >
        {currentSet >= exercise.sets ? "Back to workout" : "Next set"}
      </GlowButton>
      <GlassCard>
        <Text style={{ color: colors.ink, fontSize: 28, fontWeight: "900", marginBottom: 6 }}>{exercise.name}</Text>
        <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 23, marginBottom: 10 }}>
          Target: {exercise.reps ? `${exercise.reps} reps` : `${exercise.durationSec} seconds`} • {exercise.equipment}
        </Text>
        {exercise.cues.map((cue, index) => (
          <View key={cue} style={{ flexDirection: "row", gap: 14, alignItems: "center", paddingVertical: 10 }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: radii.pill,
                backgroundColor: [colors.coral, colors.mint, colors.amber][index % 3],
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Text style={{ color: "white", fontWeight: "900" }}>{index + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900" }}>
                {cue.split(" ")[0]} {cue.split(" ")[1] ?? ""}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 15 }}>{cue}</Text>
            </View>
          </View>
        ))}
      </GlassCard>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <Pressable
          onPress={() => setPlaying((value) => !value)}
          style={{
            width: 54,
            height: 54,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.82)"
          }}
        >
          {playing ? <Pause color={colors.coral} size={24} /> : <Play color={colors.mint} size={24} />}
        </Pressable>
        <Text style={{ color: colors.ink, fontVariant: ["tabular-nums"], fontSize: 16 }}>
          {formatClock(initialSeconds - secondsLeft)}
        </Text>
        <View style={{ flex: 1, height: 9, borderRadius: radii.pill, backgroundColor: accents.energy.soft }}>
          <View
            style={{
              width: `${Math.max(0, Math.min(1, progress)) * 100}%`,
              height: 9,
              borderRadius: radii.pill,
              backgroundColor: colors.coral
            }}
          />
        </View>
        <Text style={{ color: colors.ink, fontVariant: ["tabular-nums"], fontSize: 16 }}>{formatClock(initialSeconds)}</Text>
        <Pressable
          onPress={() => {
            setSecondsLeft(initialSeconds);
            setPlaying(false);
          }}
          style={{
            width: 54,
            height: 54,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.82)"
          }}
        >
          <Maximize2 color={colors.violet} size={23} />
        </Pressable>
      </View>
    </Screen>
  );
}

function FrameSelector({
  frame,
  index,
  selected,
  onPress
}: {
  frame: ExerciseTutorialFrame;
  index: number;
  selected: boolean;
  onPress: () => void;
}) {
  const tone = accents[frame.accent];

  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: 138,
        padding: 10,
        borderRadius: radii.lg,
        backgroundColor: selected ? tone.soft : "rgba(255,255,255,0.78)",
        borderWidth: 1,
        borderColor: selected ? tone.line : "rgba(255,255,255,0.92)",
        justifyContent: "space-between"
      }}
    >
      <View style={{ height: 54, borderRadius: radii.md, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.72)" }}>
        <Image source={frame.image} style={{ width: "100%", height: "100%" }} contentFit="cover" />
        <View
          style={{
            position: "absolute",
            left: 6,
            top: 6,
            width: 24,
            height: 24,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: selected ? tone.base : "rgba(255,255,255,0.92)"
          }}
        >
          <Text style={{ color: selected ? "white" : tone.deep, fontWeight: "900", fontSize: 12 }}>{index + 1}</Text>
        </View>
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.78} style={{ color: colors.ink, fontSize: 15, fontWeight: "900" }}>
        {frame.title}
      </Text>
      <Text numberOfLines={2} style={{ color: colors.muted, fontSize: 12, lineHeight: 16 }}>
        {frame.cue}
      </Text>
    </Pressable>
  );
}

function formatClock(value: number) {
  const minutes = Math.floor(value / 60);
  const seconds = value % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
