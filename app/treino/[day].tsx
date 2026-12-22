import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from "react-native";

import { ExerciseCard, tickHaptic } from "@/components/exercise-card";
import { RestTimer, type TimerRequest } from "@/components/rest-timer";
import { ScreenContainer } from "@/components/screen-container";
import { Press } from "@/components/ui/press";
import { MANROPE, Txt } from "@/components/ui/txt";
import { sessionForDay, WEEK_NOTES, weekOfDay, GENERAL_NOTES } from "@/data/program";
import { formatClock, previousRecord, summarizeDay } from "@/lib/summary";
import { useWorkout } from "@/lib/workout-store";

export default function TreinoScreen() {
  const { day: dayParam } = useLocalSearchParams<{ day: string }>();
  const router = useRouter();
  const day = Math.min(30, Math.max(1, parseInt(String(dayParam ?? "1"), 10) || 1));
  const session = sessionForDay(day);
  const {
    ready,
    days,
    getDayLog,
    startDay,
    updateSet,
    toggleSetDone,
    setExerciseNote,
    setCardio,
    setNotes,
    finishDay,
    resetDayTimer,
  } = useWorkout();

  useKeepAwake();

  const log = getDayLog(day);
  const [now, setNow] = useState(Date.now());
  const [timer, setTimer] = useState<TimerRequest | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showNotes, setShowNotes] = useState(false);

  // Marca o início da sessão ao entrar na tela.
  useEffect(() => {
    if (ready) startDay(day);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, day]);

  // Primeiro exercício incompleto já aberto.
  useEffect(() => {
    if (expandedId) return;
    const firstOpen = session.exercises.find((e) => {
      const sets = log.exercises[e.id]?.sets ?? [];
      return sets.filter((s) => s.done).length < e.sets;
    });
    setExpandedId(firstOpen?.id ?? session.exercises[0]?.id ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.key]);

  useEffect(() => {
    if (session.kind !== "rest") {
      const id = setInterval(() => setNow(Date.now()), 1000);
      return () => clearInterval(id);
    }
  }, [session.kind]);

  const summary = useMemo(() => summarizeDay(session, log, now), [session, log, now]);
  const elapsed = log.startedAt
    ? Math.max(0, Math.floor(((log.finishedAt ?? now) - log.startedAt) / 1000))
    : 0;
  const mobility = session.kind === "mobility";

  const onToggle = (exerciseId: string, rest: number, index: number) => {
    const nowDone = toggleSetDone(day, exerciseId, index);
    if (nowDone) {
      tickHaptic();
      if (rest > 0 && !mobility) setTimer({ total: rest, key: Date.now() });
    }
  };

  const onFinish = () => {
    finishDay(day);
    router.replace(`/resumo/${day}`);
  };

  if (session.kind === "rest") {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, padding: 20, gap: 16 }}>
          <Header day={day} label={session.weekdayLabel} elapsed={0} onBack={() => router.back()} showClock={false} />
          <View className="bg-primary rounded-[28px] p-6" style={{ gap: 10 }}>
            <MaterialCommunityIcons name="moon-waning-crescent" size={32} color="#EFE9DF" />
            <Txt w="extrabold" className="text-3xl" style={{ color: "#EFE9DF" }}>
              Descanso
            </Txt>
            <Txt style={{ color: "rgba(239,233,223,0.8)" }} className="text-sm leading-relaxed">
              Sem treino programado. Caminhe, alongue se quiser, hidrate-se e priorize o sono.
            </Txt>
          </View>
          <Press onPress={onFinish} style={{ height: 56, borderRadius: 99, backgroundColor: "#315C4C", alignItems: "center", justifyContent: "center" }}>
            <Txt w="bold" className="text-base" style={{ color: "#EFE9DF" }}>
              Marcar descanso e avançar
            </Txt>
          </Press>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 150, gap: 14 }}
          keyboardShouldPersistTaps="handled"
        >
          <Header day={day} label={session.weekdayLabel} elapsed={elapsed} onBack={() => router.back()} onResetTimer={() => resetDayTimer(day)} />

          <View style={{ gap: 6 }}>
            <Txt w="extrabold" className="text-[28px] text-foreground leading-tight">
              {session.title}
            </Txt>
            <Txt className="text-sm text-muted">{session.duration}</Txt>
          </View>

          <View className="bg-stone rounded-2xl p-3">
            <Txt className="text-[13px] text-foreground leading-relaxed">{WEEK_NOTES[weekOfDay(day)]}</Txt>
          </View>

          {session.exercises.map((exercise, index) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              index={index}
              sets={log.exercises[exercise.id]?.sets ?? []}
              note={log.exercises[exercise.id]?.note ?? ""}
              expanded={expandedId === exercise.id}
              previous={mobility ? undefined : (previousRecord(days, day, exercise.id) ?? undefined)}
              mobility={mobility}
              onExpand={() => setExpandedId(expandedId === exercise.id ? null : exercise.id)}
              onSetChange={(i, patch) => updateSet(day, exercise.id, i, patch)}
              onToggleSet={(i) => onToggle(exercise.id, exercise.rest, i)}
              onNote={(note) => setExerciseNote(day, exercise.id, note)}
              onStartRest={() => setTimer({ total: exercise.rest, key: Date.now() })}
            />
          ))}

          {session.cardio ? (
            <View className="bg-surface rounded-[26px] border border-border p-4" style={{ gap: 12 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: "#C2653F", alignItems: "center", justifyContent: "center" }}>
                  <MaterialCommunityIcons name="run-fast" size={22} color="#F9F6F0" />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt w="bold" className="text-base text-foreground">
                    Cardio após a força
                  </Txt>
                  <Txt className="text-xs text-muted">{session.cardio}</Txt>
                </View>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Txt w="semibold" className="text-sm text-foreground">
                  Minutos feitos
                </Txt>
                <TextInput
                  value={log.cardioMin}
                  onChangeText={(t) => setCardio(day, t.replace(/[^\d]/g, "").slice(0, 3))}
                  placeholder="0"
                  placeholderTextColor="#A9ADA6"
                  keyboardType="number-pad"
                  style={{
                    width: 90,
                    height: 46,
                    borderRadius: 14,
                    backgroundColor: "#E3DACB",
                    textAlign: "center",
                    fontFamily: MANROPE.bold,
                    fontSize: 18,
                    color: "#1E2622",
                  }}
                />
              </View>
            </View>
          ) : null}

          <Press
            onPress={() => setShowNotes((v) => !v)}
            style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 }}
            haptic={false}
          >
            <MaterialCommunityIcons name={showNotes ? "chevron-down" : "chevron-right"} size={18} color="#6D736D" />
            <Txt w="semibold" className="text-sm text-muted">
              Observações do treino e orientações
            </Txt>
          </Press>
          {showNotes ? (
            <View className="bg-surface rounded-[26px] border border-border p-4" style={{ gap: 12 }}>
              <TextInput
                value={log.notes}
                onChangeText={(t) => setNotes(day, t)}
                placeholder="Sono, energia, dores, hidratação…"
                placeholderTextColor="#A9ADA6"
                multiline
                style={{
                  minHeight: 70,
                  borderRadius: 14,
                  padding: 12,
                  backgroundColor: "#F2EDE4",
                  fontFamily: MANROPE.medium,
                  fontSize: 14,
                  color: "#1E2622",
                }}
              />
              {GENERAL_NOTES.map((n) => (
                <Txt key={n} className="text-xs text-muted leading-relaxed">
                  • {n}
                </Txt>
              ))}
            </View>
          ) : null}
        </ScrollView>

        {/* Barra inferior fixa */}
        <View
          pointerEvents="box-none"
          style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingBottom: 16, gap: 10 }}
        >
          {timer ? <RestTimer request={timer} onDismiss={() => setTimer(null)} /> : null}
          <View
            className="bg-surface rounded-[26px] border border-border"
            style={{ padding: 10, flexDirection: "row", alignItems: "center", gap: 12, shadowColor: "#1E2622", shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}
          >
            <View style={{ paddingLeft: 6 }}>
              <Txt w="extrabold" className="text-lg text-foreground" tabular>
                {summary.exercisesDone}/{summary.exercisesTotal}
              </Txt>
              <Txt className="text-[10px] text-muted uppercase" style={{ letterSpacing: 1 }}>
                exercícios
              </Txt>
            </View>
            <Press
              onPress={onFinish}
              style={{ flex: 1, height: 54, borderRadius: 99, backgroundColor: "#315C4C", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}
            >
              <Txt w="bold" className="text-base" style={{ color: "#EFE9DF" }}>
                Finalizar treino
              </Txt>
              <MaterialCommunityIcons name="flag-checkered" size={18} color="#EFE9DF" />
            </Press>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

interface HeaderProps {
  day: number;
  label: string;
  elapsed: number;
  onBack: () => void;
  onResetTimer?: () => void;
  showClock?: boolean;
}

function Header({ day, label, elapsed, onBack, onResetTimer, showClock = true }: HeaderProps) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <Press
        onPress={onBack}
        style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: "#E3DACB", alignItems: "center", justifyContent: "center" }}
      >
        <MaterialCommunityIcons name="arrow-left" size={20} color="#1E2622" />
      </Press>
      <View style={{ flex: 1 }}>
        <Txt w="extrabold" className="text-xl text-foreground" tabular>
          DIA {String(day).padStart(2, "0")}
        </Txt>
        <Txt w="semibold" className="text-xs text-muted uppercase" style={{ letterSpacing: 1.5 }}>
          {label} • Semana {weekOfDay(day)}
        </Txt>
      </View>
      {showClock ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ alignItems: "flex-end" }}>
            <Txt w="extrabold" className="text-xl text-accent" tabular>
              {formatClock(elapsed)}
            </Txt>
            <Txt className="text-[10px] text-muted uppercase" style={{ letterSpacing: 1 }}>
              tempo
            </Txt>
          </View>
          <Press
            onPress={onResetTimer}
            haptic={false}
            accessibilityLabel="Reiniciar tempo do treino"
            style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: "#E3DACB", alignItems: "center", justifyContent: "center" }}
          >
            <MaterialCommunityIcons name="timer-refresh-outline" size={19} color="#315C4C" />
          </Press>
        </View>
      ) : null}
    </View>
  );
}
