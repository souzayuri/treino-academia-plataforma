import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Linking, Pressable, TextInput, View } from "react-native";

import { SetDots } from "@/components/set-dots";
import { Press } from "@/components/ui/press";
import { MANROPE, Txt } from "@/components/ui/txt";
import { isPerSide, LOAD_LABEL, restLabel, type Exercise } from "@/data/program";
import type { SetLog } from "@/lib/summary";

interface NumericFieldProps {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  filled?: boolean;
}

function NumericField({ value, onChangeText, placeholder, filled }: NumericFieldProps) {
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
    <TextInput
      value={value}
      onChangeText={(t) => onChangeText(t.replace(/[^\d.,]/g, ""))}
      placeholder={placeholder}
      placeholderTextColor="#A9ADA6"
      keyboardType="decimal-pad"
      returnKeyType="done"
      style={{
        width: "100%",
        height: 46,
        borderRadius: 14,
        backgroundColor: filled ? "#E9F0EA" : "#E3DACB",
        textAlign: "center",
        fontSize: 18,
        fontFamily: MANROPE.bold,
        color: "#1E2622",
      }}
    />
    </View>
  );
}

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
  sets: SetLog[];
  note: string;
  expanded: boolean;
  previous?: string;
  mobility?: boolean;
  onExpand: () => void;
  onSetChange: (setIndex: number, patch: Partial<SetLog>) => void;
  onToggleSet: (setIndex: number) => void;
  onNote: (note: string) => void;
  onStartRest: () => void;
}

export function ExerciseCard({
  exercise,
  index,
  sets,
  note,
  expanded,
  previous,
  mobility,
  onExpand,
  onSetChange,
  onToggleSet,
  onNote,
  onStartRest,
}: ExerciseCardProps) {
  const doneCount = sets.filter((s) => s.done).length;
  const complete = doneCount >= exercise.sets;
  const side = isPerSide(exercise.reps);
  const timed = exercise.load === "tempo";
  const showKg = exercise.load === "barra" || exercise.load === "halteres" || exercise.load === "maquina";
  const repsPlaceholder = timed ? (exercise.reps.includes("min") ? "min" : "seg") : side ? "lado" : "reps";

  return (
    <View
      className="bg-surface rounded-[26px] border overflow-hidden"
      style={{ borderColor: complete ? "#315C4C" : "#DCD3C3", borderWidth: complete ? 1.5 : 1 }}
    >
      <Pressable onPress={onExpand} style={{ padding: 16, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: complete ? "#315C4C" : "#E3DACB",
            }}
          >
            {complete ? (
              <MaterialCommunityIcons name="check" size={18} color="#EFE9DF" />
            ) : (
              <Txt w="extrabold" className="text-sm text-foreground" tabular>
                {String(index + 1).padStart(2, "0")}
              </Txt>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Txt w="bold" className="text-base text-foreground leading-snug">
              {exercise.name}
            </Txt>
            <Txt className="text-xs text-muted" style={{ marginTop: 2 }}>
              {exercise.sets} × {exercise.reps}
              {exercise.rest > 0 ? ` • pausa ${restLabel(exercise.rest)}` : ""}
              {showKg ? ` • ${LOAD_LABEL[exercise.load]}` : ""}
            </Txt>
          </View>
          <MaterialCommunityIcons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={22}
            color="#6D736D"
          />
        </View>
        <SetDots total={exercise.sets} done={doneCount} />
      </Pressable>

      {expanded ? (
        <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 14 }}>
          <View style={{ height: 1, backgroundColor: "#DCD3C3" }} />

          <Txt className="text-[13px] text-muted leading-relaxed">{exercise.tip}</Txt>

          <View style={{ flexDirection: "row", gap: 8 }}>
            <Press
              onPress={() => Linking.openURL(exercise.video).catch(() => {})}
              haptic={false}
              style={{
                flex: 1,
                height: 40,
                borderRadius: 999,
                backgroundColor: "#E3DACB",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <MaterialCommunityIcons name="play-circle-outline" size={18} color="#1E2622" />
              <Txt w="semibold" className="text-sm text-foreground">
                Ver vídeo
              </Txt>
            </Press>
            {exercise.rest > 0 && !mobility ? (
              <Press
                onPress={onStartRest}
                style={{
                  flex: 1,
                  height: 40,
                  borderRadius: 999,
                  backgroundColor: "#F3E4DA",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <MaterialCommunityIcons name="timer-outline" size={18} color="#C2653F" />
                <Txt w="semibold" className="text-sm" style={{ color: "#C2653F" }}>
                  Pausa {restLabel(exercise.rest)}
                </Txt>
              </Press>
            ) : null}
          </View>

          {/* Cabeçalho das colunas */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 4 }}>
            <View style={{ width: 34 }} />
            {showKg ? (
              <Txt w="bold" className="text-[11px] text-muted uppercase flex-1 text-center" style={{ letterSpacing: 1.5 }}>
                kg
              </Txt>
            ) : null}
            <Txt w="bold" className="text-[11px] text-muted uppercase flex-1 text-center" style={{ letterSpacing: 1.5 }}>
              {timed ? "tempo" : side ? "reps/lado" : "reps"}
            </Txt>
            <View style={{ width: 46 }} />
          </View>

          {sets.map((set, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={{ width: 34 }}>
                <Txt w="extrabold" className="text-sm" style={{ color: set.done ? "#315C4C" : "#6D736D" }} tabular>
                  S{i + 1}
                </Txt>
              </View>
              {showKg ? (
                <NumericField
                  value={set.kg}
                  onChangeText={(kg) => onSetChange(i, { kg })}
                  placeholder="kg"
                  filled={set.done}
                />
              ) : null}
              <NumericField
                value={set.reps}
                onChangeText={(reps) => onSetChange(i, { reps })}
                placeholder={repsPlaceholder}
                filled={set.done}
              />
              <Press
                onPress={() => onToggleSet(i)}
                haptic={false}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 15,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: set.done ? "#315C4C" : "transparent",
                  borderWidth: set.done ? 0 : 1.5,
                  borderColor: "#C9BFAD",
                }}
              >
                <MaterialCommunityIcons name="check" size={22} color={set.done ? "#EFE9DF" : "#A9ADA6"} />
              </Press>
            </View>
          ))}

          {previous ? (
            <Txt className="text-xs text-muted">
              <Txt w="semibold" className="text-xs text-muted">
                Último registro:{" "}
              </Txt>
              {previous}
            </Txt>
          ) : null}

          <TextInput
            value={note}
            onChangeText={onNote}
            placeholder="Anotar execução, dor, ajuste…"
            placeholderTextColor="#A9ADA6"
            multiline
            style={{
              minHeight: 44,
              borderRadius: 14,
              paddingHorizontal: 14,
              paddingVertical: 12,
              backgroundColor: "#F2EDE4",
              fontFamily: MANROPE.medium,
              fontSize: 14,
              color: "#1E2622",
            }}
          />
        </View>
      ) : null}
    </View>
  );
}

export function tickHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}
