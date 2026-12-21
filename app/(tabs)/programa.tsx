import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { Press } from "@/components/ui/press";
import { Txt } from "@/components/ui/txt";
import { Wordmark } from "@/components/wordmark";
import { PROGRAM_DAYS, sessionForDay, WEEK_NOTES } from "@/data/program";
import { useWorkout } from "@/lib/workout-store";

export default function ProgramaScreen() {
  const router = useRouter();
  const { ready, cursor, days, setCursor, finishDay } = useWorkout();
  if (!ready) return <ScreenContainer className="p-6" />;

  const weeks = [1, 2, 3, 4, 5];

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 20 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Wordmark />
          <Txt w="bold" className="text-xs text-muted uppercase" style={{ letterSpacing: 1.5 }}>
            {PROGRAM_DAYS} dias
          </Txt>
        </View>

        <View style={{ gap: 4 }}>
          <Txt w="extrabold" className="text-[28px] text-foreground">
            Programa completo
          </Txt>
          <Txt className="text-sm text-muted leading-relaxed">
            Cinco dias de força, um de mobilidade e um de descanso, repetidos por 4 semanas e mais 2 dias.
            Toque em um dia para abrir o treino.
          </Txt>
        </View>

        {weeks.map((week) => {
          const list: number[] = [];
          for (let d = (week - 1) * 7 + 1; d <= Math.min(PROGRAM_DAYS, week * 7); d++) list.push(d);
          if (!list.length) return null;
          return (
            <View key={week} style={{ gap: 10 }}>
              <Txt w="bold" className="text-xs text-muted uppercase" style={{ letterSpacing: 1.5 }}>
                Semana {week}
              </Txt>
              <View className="bg-surface rounded-[26px] border border-border overflow-hidden">
                {list.map((d, i) => {
                  const s = sessionForDay(d);
                  const done = Boolean(days[d]?.finishedAt);
                  const started = Boolean(days[d]?.startedAt);
                  const isCursor = d === cursor;
                  return (
                    <Press
                      key={d}
                      haptic={false}
                      onPress={() => (s.kind === "rest" ? setCursor(d) : router.push(`/treino/${d}`))}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                        paddingVertical: 12,
                        paddingHorizontal: 14,
                        borderTopWidth: i === 0 ? 0 : 1,
                        borderTopColor: "#DCD3C3",
                        backgroundColor: isCursor ? "#E9F0EA" : "transparent",
                      }}
                    >
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 14,
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: done ? "#315C4C" : s.kind === "rest" ? "transparent" : "#E3DACB",
                          borderWidth: done || s.kind !== "rest" ? 0 : 1,
                          borderColor: "#DCD3C3",
                        }}
                      >
                        {done ? (
                          <MaterialCommunityIcons name="check" size={18} color="#EFE9DF" />
                        ) : s.kind === "mobility" ? (
                          <MaterialCommunityIcons name="yoga" size={18} color="#6D736D" />
                        ) : s.kind === "rest" ? (
                          <MaterialCommunityIcons name="weather-night" size={18} color="#6D736D" />
                        ) : (
                          <Txt w="extrabold" className="text-sm text-foreground" tabular>
                            {d}
                          </Txt>
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Txt w="semibold" className="text-xs text-muted uppercase" style={{ letterSpacing: 1 }}>
                          {s.weekdayLabel}
                          {isCursor ? " • hoje" : started && !done ? " • em andamento" : ""}
                        </Txt>
                        <Txt w="bold" className="text-sm text-foreground" numberOfLines={1}>
                          {s.title}
                        </Txt>
                      </View>
                      {s.kind === "rest" && !isCursor ? (
                        <Press
                          haptic={false}
                          onPress={() => {
                            finishDay(d);
                            setCursor(Math.min(PROGRAM_DAYS, d + 1));
                          }}
                          style={{ paddingHorizontal: 12, height: 34, borderRadius: 99, backgroundColor: "#E3DACB", alignItems: "center", justifyContent: "center" }}
                        >
                          <Txt w="semibold" className="text-xs text-foreground">
                            Marcar descanso
                          </Txt>
                        </Press>
                      ) : (
                        <MaterialCommunityIcons name="chevron-right" size={20} color="#A9ADA6" />
                      )}
                    </Press>
                  );
                })}
              </View>
              <View className="bg-stone rounded-2xl p-3">
                <Txt className="text-[13px] text-foreground leading-relaxed">{WEEK_NOTES[week]}</Txt>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </ScreenContainer>
  );
}
