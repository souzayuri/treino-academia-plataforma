import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { SetDots } from "@/components/set-dots";
import { Press } from "@/components/ui/press";
import { Txt } from "@/components/ui/txt";
import { Wordmark } from "@/components/wordmark";
import { PROGRAM_DAYS, sessionForDay, WEEK_NOTES, weekOfDay } from "@/data/program";
import { formatDuration, summarizeDay } from "@/lib/summary";
import { useWorkout } from "@/lib/workout-store";

const WEEKDAY_SHORT = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"];

export default function HojeScreen() {
  const router = useRouter();
  const { ready, cursor, days, getDayLog, finishDay } = useWorkout();

  if (!ready) return <ScreenContainer className="p-6" />;

  const session = sessionForDay(cursor);
  const log = getDayLog(cursor);
  const summary = summarizeDay(session, log);
  const finished = Boolean(log.finishedAt);
  const inProgress = Boolean(log.startedAt) && !finished;
  const week = weekOfDay(cursor);

  const finishedDays = Object.entries(days).filter(([, d]) => d.finishedAt).length;
  let streak = 0;
  for (let d = finished ? cursor : cursor - 1; d >= 1; d--) {
    if (days[d]?.finishedAt) streak += 1;
    else break;
  }

  const weekDays: number[] = [];
  for (let i = 0; i < 7; i++) {
    const d = (week - 1) * 7 + 1 + i;
    if (d <= PROGRAM_DAYS) weekDays.push(d);
  }

  const ctaLabel =
    session.kind === "rest"
      ? "Marcar descanso"
      : finished
        ? "Ver resumo"
        : inProgress
          ? "Continuar treino"
          : session.kind === "mobility"
            ? "Iniciar mobilidade"
            : "Começar treino";

  const onCta = () => {
    if (session.kind === "rest") {
      finishDay(cursor);
      return;
    }
    if (finished) router.push(`/resumo/${cursor}`);
    else router.push(`/treino/${cursor}`);
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 18 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Wordmark />
          <View style={{ alignItems: "flex-end" }}>
            <Txt w="extrabold" className="text-2xl text-foreground" tabular>
              {finishedDays}
              <Txt w="semibold" className="text-base text-muted">
                {" / "}
                {PROGRAM_DAYS}
              </Txt>
            </Txt>
            <Txt className="text-[11px] text-muted uppercase" style={{ letterSpacing: 1.5 }}>
              dias feitos
            </Txt>
          </View>
        </View>

        {/* Cartão principal */}
        <View className="rounded-[32px] overflow-hidden" style={{ backgroundColor: "#315C4C" }}>
          <View style={{ position: "absolute", right: -90, top: -90, width: 300, height: 300, borderRadius: 150, borderWidth: 1, borderColor: "rgba(239,233,223,0.16)" }} />
          <View style={{ position: "absolute", right: -50, top: -50, width: 220, height: 220, borderRadius: 110, borderWidth: 1, borderColor: "rgba(239,233,223,0.14)" }} />
          <View style={{ position: "absolute", right: -20, top: -20, width: 160, height: 160, borderRadius: 80, borderWidth: 1, borderColor: "rgba(239,233,223,0.1)" }} />

          <View style={{ padding: 22, gap: 16 }}>
            <Txt w="bold" className="text-xs uppercase" style={{ color: "#E08A62", letterSpacing: 2 }}>
              {session.weekdayLabel} • Semana {week}
            </Txt>

            <View>
              <Txt w="extrabold" style={{ color: "#EFE9DF", fontSize: 76, lineHeight: 82, letterSpacing: -3 }} tabular>
                {String(cursor).padStart(2, "0")}
              </Txt>
              <Txt w="semibold" className="text-xs uppercase" style={{ color: "rgba(239,233,223,0.6)", letterSpacing: 3, marginTop: -6 }}>
                dia do programa
              </Txt>
            </View>

            <Txt w="bold" style={{ color: "#EFE9DF", fontSize: 22, lineHeight: 28 }}>
              {session.title}
            </Txt>
            <View style={{ alignSelf: "flex-start", backgroundColor: "rgba(239,233,223,0.14)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 }}>
              <Txt w="semibold" className="text-[11px]" style={{ color: "#EFE9DF" }}>
                {session.focus}
              </Txt>
            </View>
            <Txt style={{ color: "rgba(239,233,223,0.72)", fontSize: 13 }}>{session.duration}</Txt>

            {session.exercises.length > 0 ? (
              <View style={{ gap: 8 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Txt w="semibold" style={{ color: "rgba(239,233,223,0.8)", fontSize: 12 }}>
                    Séries concluídas
                  </Txt>
                  <Txt w="bold" style={{ color: "#EFE9DF", fontSize: 12 }} tabular>
                    {summary.setsDone}/{summary.setsTotal}
                  </Txt>
                </View>
                <SetDots total={summary.setsTotal} done={summary.setsDone} tone="light" size="lg" />
              </View>
            ) : (
              <Txt style={{ color: "rgba(239,233,223,0.8)", fontSize: 13, lineHeight: 20 }}>
                Dia sem treino. Descanse, hidrate-se e durma bem. A força se constrói na recuperação.
              </Txt>
            )}

            {inProgress && session.exercises.length > 0 ? (
              <Txt className="text-xs" style={{ color: "rgba(239,233,223,0.7)" }}>
                Em andamento há {formatDuration(summary.durationMs)}
              </Txt>
            ) : null}

            <Press
              onPress={onCta}
              style={{
                height: 56,
                borderRadius: 99,
                backgroundColor: "#EFE9DF",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                marginTop: 4,
              }}
            >
              <Txt w="bold" className="text-base" style={{ color: "#1E2622" }}>
                {ctaLabel}
              </Txt>
              <MaterialCommunityIcons name={session.kind === "rest" ? "moon-waning-crescent" : "arrow-right"} size={18} color="#1E2622" />
            </Press>
          </View>
        </View>

        {/* Semana */}
        <View className="bg-surface rounded-[26px] border border-border p-4" style={{ gap: 12 }}>
          <Txt w="bold" className="text-xs text-muted uppercase" style={{ letterSpacing: 1.5 }}>
            Semana {week}
          </Txt>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {weekDays.map((d) => {
              const s = sessionForDay(d);
              const done = Boolean(days[d]?.finishedAt);
              const isCursor = d === cursor;
              return (
                <Pressable
                  key={d}
                  onPress={() => router.push(s.kind === "rest" ? "/programa" : `/treino/${d}`)}
                  style={{ flex: 1, alignItems: "center", gap: 6 }}
                >
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 14,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: done ? "#315C4C" : s.kind === "rest" ? "transparent" : "#E3DACB",
                      borderWidth: isCursor ? 2 : s.kind === "rest" ? 1 : 0,
                      borderColor: isCursor ? "#C2653F" : "#DCD3C3",
                    }}
                  >
                    {done ? (
                      <MaterialCommunityIcons name="check" size={18} color="#EFE9DF" />
                    ) : s.kind === "mobility" ? (
                      <MaterialCommunityIcons name="yoga" size={18} color="#6D736D" />
                    ) : (
                      <Txt w="bold" className="text-sm text-foreground" tabular>
                        {d}
                      </Txt>
                    )}
                  </View>
                  <Txt w="semibold" className="text-[10px] text-muted">
                    {WEEKDAY_SHORT[(d - 1) % 7]}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
          <View className="bg-stone rounded-2xl p-3">
            <Txt className="text-[13px] text-foreground leading-relaxed">{WEEK_NOTES[week]}</Txt>
          </View>
        </View>

        {/* Cardio */}
        {session.cardio ? (
          <View className="bg-surface rounded-[26px] border border-border p-4" style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "#C2653F", alignItems: "center", justifyContent: "center" }}>
              <MaterialCommunityIcons name="run-fast" size={24} color="#F9F6F0" />
            </View>
            <View style={{ flex: 1 }}>
              <Txt w="bold" className="text-base text-foreground">
                Cardio após o treino
              </Txt>
              <Txt className="text-sm text-muted">{session.cardio}</Txt>
            </View>
          </View>
        ) : null}

        {streak >= 2 ? (
          <View className="bg-surface rounded-[26px] border border-border p-4" style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "#315C4C", alignItems: "center", justifyContent: "center" }}>
              <MaterialCommunityIcons name="fire" size={22} color="#EFE9DF" />
            </View>
            <Txt className="text-sm text-foreground" style={{ flex: 1 }}>
              <Txt w="bold">{streak} dias em sequência. </Txt>
              Constância vence intensidade.
            </Txt>
          </View>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}
