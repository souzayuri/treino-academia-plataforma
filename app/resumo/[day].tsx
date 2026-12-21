import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { Press } from "@/components/ui/press";
import { Txt } from "@/components/ui/txt";
import { PROGRAM_DAYS, sessionForDay, weekOfDay } from "@/data/program";
import { formatDuration, formatKg, setText, summarizeDay } from "@/lib/summary";
import { useWorkout } from "@/lib/workout-store";

export default function ResumoScreen() {
  const { day: dayParam } = useLocalSearchParams<{ day: string }>();
  const router = useRouter();
  const day = Math.min(30, Math.max(1, parseInt(String(dayParam ?? "1"), 10) || 1));
  const session = sessionForDay(day);
  const { ready, days, getDayLog, finishDay, reopenDay } = useWorkout();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!ready) return <ScreenContainer className="p-6" />;

  const log = getDayLog(day);
  const summary = summarizeDay(session, log, now);
  const finished = Boolean(log.finishedAt);
  const cardio = parseInt(log.cardioMin, 10) || 0;

  const onDone = () => {
    if (!finished) finishDay(day);
    router.dismissAll?.();
    router.replace("/");
  };

  const onReopen = () => {
    reopenDay(day);
    router.replace(`/treino/${day}`);
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48, gap: 16 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Press
            onPress={() => router.back()}
            style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: "#E3DACB", alignItems: "center", justifyContent: "center" }}
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color="#1E2622" />
          </Press>
          <Txt w="bold" className="text-xs text-muted uppercase" style={{ letterSpacing: 2 }}>
            Resumo da sessão
          </Txt>
          <View style={{ width: 44 }} />
        </View>

        {/* Cartão de encerramento */}
        <View className="rounded-[32px] overflow-hidden" style={{ backgroundColor: "#315C4C" }}>
          <View style={{ position: "absolute", right: -80, bottom: -80, width: 260, height: 260, borderRadius: 130, borderWidth: 1, borderColor: "rgba(239,233,223,0.16)" }} />
          <View style={{ position: "absolute", right: -40, bottom: -40, width: 180, height: 180, borderRadius: 90, borderWidth: 1, borderColor: "rgba(239,233,223,0.12)" }} />
          <View style={{ padding: 22, gap: 18 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <MaterialCommunityIcons name="check-decagram" size={20} color="#E08A62" />
              <Txt w="bold" className="text-xs uppercase" style={{ color: "#E08A62", letterSpacing: 2 }}>
                {finished ? "Treino concluído" : "Treino em andamento"}
              </Txt>
            </View>
            <View>
              <Txt w="extrabold" style={{ color: "#EFE9DF", fontSize: 64, lineHeight: 70, letterSpacing: -2 }} tabular>
                {String(day).padStart(2, "0")}
                <Txt w="bold" className="text-lg" style={{ color: "rgba(239,233,223,0.5)" }}>
                  {` / ${PROGRAM_DAYS}`}
                </Txt>
              </Txt>
              <Txt w="bold" className="text-lg" style={{ color: "#EFE9DF" }}>
                {session.title}
              </Txt>
              <Txt className="text-xs" style={{ color: "rgba(239,233,223,0.7)" }}>
                {session.weekdayLabel} • Semana {weekOfDay(day)}
              </Txt>
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              <Stat label="Tempo" value={formatDuration(summary.durationMs)} />
              <Stat label="Volume" value={`${formatKg(summary.volumeKg)} kg`} />
              <Stat label="Séries" value={`${summary.setsDone}/${summary.setsTotal}`} />
              <Stat label="Exercícios" value={`${summary.exercisesDone}/${summary.exercisesTotal}`} />
              {cardio > 0 ? <Stat label="Cardio" value={`${cardio} min`} /> : null}
            </View>
          </View>
        </View>

        {/* Detalhe por exercício */}
        {session.exercises.length > 0 ? (
          <View className="bg-surface rounded-[26px] border border-border p-4" style={{ gap: 14 }}>
            <Txt w="bold" className="text-xs text-muted uppercase" style={{ letterSpacing: 1.5 }}>
              Cargas registradas
            </Txt>
            {session.exercises.map((exercise, i) => {
              const entry = log.exercises[exercise.id];
              const sets = (entry?.sets ?? []).slice(0, exercise.sets);
              return (
                <View key={exercise.id} style={{ gap: 4 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Txt w="extrabold" className="text-xs text-muted" tabular>
                      {String(i + 1).padStart(2, "0")}
                    </Txt>
                    <Txt w="bold" className="text-sm text-foreground" style={{ flex: 1 }}>
                      {exercise.name}
                    </Txt>
                    <MaterialCommunityIcons
                      name={sets.every((s) => s.done) && sets.length > 0 ? "check-circle" : "circle-outline"}
                      size={16}
                      color="#315C4C"
                    />
                  </View>
                  <Txt className="text-[13px] text-muted" style={{ marginLeft: 22 }}>
                    {sets.map((s) => setText(s.kg, s.reps)).join("  •  ")}
                  </Txt>
                  {entry?.note ? (
                    <Txt className="text-xs text-muted" style={{ marginLeft: 22, fontStyle: "italic" }}>
                      “{entry.note}”
                    </Txt>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null}

        {log.notes ? (
          <View className="bg-stone rounded-[22px] p-4">
            <Txt w="bold" className="text-xs text-muted uppercase" style={{ letterSpacing: 1.5 }}>
              Observações
            </Txt>
            <Txt className="text-sm text-foreground leading-relaxed" style={{ marginTop: 4 }}>
              {log.notes}
            </Txt>
          </View>
        ) : null}

        <View style={{ gap: 10, marginTop: 4 }}>
          <Press
            onPress={onDone}
            style={{ height: 56, borderRadius: 99, backgroundColor: "#315C4C", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}
          >
            <Txt w="bold" className="text-base" style={{ color: "#EFE9DF" }}>
              {finished ? "Voltar para o início" : day < PROGRAM_DAYS ? "Concluir e ir para o próximo dia" : "Concluir programa"}
            </Txt>
            <MaterialCommunityIcons name="arrow-right" size={18} color="#EFE9DF" />
          </Press>
          {finished ? (
            <Press
              onPress={onReopen}
              style={{ height: 52, borderRadius: 99, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#DCD3C3" }}
            >
              <Txt w="semibold" className="text-sm text-foreground">
                Reabrir treino e editar
              </Txt>
            </Press>
          ) : (
            <Press
              onPress={() => router.replace(`/treino/${day}`)}
              style={{ height: 52, borderRadius: 99, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#DCD3C3" }}
            >
              <Txt w="semibold" className="text-sm text-foreground">
                Voltar ao treino
              </Txt>
            </Press>
          )}
        </View>

        {finished && days[day]?.finishedAt ? (
          <Txt className="text-center text-xs text-muted">
            Encerrado em {new Date(days[day].finishedAt as number).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
          </Txt>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        width: "47%",
        flexGrow: 1,
        borderRadius: 20,
        paddingVertical: 14,
        paddingHorizontal: 14,
        backgroundColor: "rgba(239,233,223,0.1)",
        gap: 2,
      }}
    >
      <Txt w="extrabold" className="text-2xl" style={{ color: "#EFE9DF" }} tabular>
        {value}
      </Txt>
      <Txt w="semibold" className="text-[10px] uppercase" style={{ color: "rgba(239,233,223,0.6)", letterSpacing: 1.5 }}>
        {label}
      </Txt>
    </View>
  );
}
