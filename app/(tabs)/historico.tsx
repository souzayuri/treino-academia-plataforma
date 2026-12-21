import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Press } from "@/components/ui/press";
import { Txt } from "@/components/ui/txt";
import { Wordmark } from "@/components/wordmark";
import { sessionForDay } from "@/data/program";
import { formatDate, formatDuration, formatKg, summarizeDay } from "@/lib/summary";
import { useWorkout } from "@/lib/workout-store";
import { ScreenContainer } from "@/components/screen-container";

export default function HistoricoScreen() {
  const router = useRouter();
  const { ready, days, resetAll } = useWorkout();
  const [confirmReset, setConfirmReset] = useState(false);
  if (!ready) return <ScreenContainer className="p-6" />;

  const entries = Object.entries(days)
    .map(([d, log]) => ({ day: Number(d), log }))
    .filter((e) => e.log.finishedAt || e.log.startedAt)
    .sort((a, b) => (b.log.finishedAt ?? b.log.startedAt ?? 0) - (a.log.finishedAt ?? a.log.startedAt ?? 0));

  const totalVolume = entries
    .filter((e) => e.log.finishedAt)
    .reduce((sum, e) => sum + summarizeDay(sessionForDay(e.day), e.log).volumeKg, 0);

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Wordmark />
          <Press
            onPress={() => setConfirmReset(true)}
            style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: "#E3DACB", alignItems: "center", justifyContent: "center" }}
          >
            <MaterialCommunityIcons name="delete-outline" size={20} color="#1E2622" />
          </Press>
        </View>

        <View style={{ gap: 4 }}>
          <Txt w="extrabold" className="text-[28px] text-foreground">
            Histórico
          </Txt>
          <Txt className="text-sm text-muted">Sessões abertas e concluídas, com as cargas registradas.</Txt>
        </View>

        {entries.length === 0 ? (
          <View className="bg-surface rounded-[26px] border border-border p-6 items-center" style={{ gap: 10 }}>
            <MaterialCommunityIcons name="notebook-outline" size={32} color="#6D736D" />
            <Txt w="bold" className="text-base text-foreground text-center">
              Nenhum treino registrado ainda
            </Txt>
            <Txt className="text-sm text-muted text-center leading-relaxed">
              Ao iniciar o primeiro treino, ele aparece aqui com cargas, duração e volume.
            </Txt>
          </View>
        ) : (
          <View className="bg-primary rounded-[26px] p-5" style={{ flexDirection: "row", gap: 16 }}>
            <View style={{ flex: 1 }}>
              <Txt w="extrabold" className="text-2xl" style={{ color: "#EFE9DF" }} tabular>
                {entries.filter((e) => e.log.finishedAt).length}
              </Txt>
              <Txt w="semibold" className="text-[10px] uppercase" style={{ color: "rgba(239,233,223,0.6)", letterSpacing: 1.5 }}>
                treinos concluídos
              </Txt>
            </View>
            <View style={{ flex: 1 }}>
              <Txt w="extrabold" className="text-2xl" style={{ color: "#EFE9DF" }} tabular>
                {formatKg(totalVolume)}
              </Txt>
              <Txt w="semibold" className="text-[10px] uppercase" style={{ color: "rgba(239,233,223,0.6)", letterSpacing: 1.5 }}>
                kg de volume total
              </Txt>
            </View>
          </View>
        )}

        {entries.map(({ day, log }) => {
          const session = sessionForDay(day);
          const summary = summarizeDay(session, log);
          const finished = Boolean(log.finishedAt);
          return (
            <Press
              key={day}
              haptic={false}
              onPress={() => router.push(finished ? `/resumo/${day}` : `/treino/${day}`)}
              style={{
                backgroundColor: "#F9F6F0",
                borderRadius: 24,
                borderWidth: 1,
                borderColor: "#DCD3C3",
                padding: 16,
                gap: 10,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Txt w="extrabold" className="text-2xl text-foreground" tabular>
                  {String(day).padStart(2, "0")}
                </Txt>
                <View style={{ flex: 1 }}>
                  <Txt w="bold" className="text-base text-foreground">
                    {session.title}
                  </Txt>
                  <Txt className="text-xs text-muted">
                    {session.weekdayLabel}
                    {log.finishedAt ? ` • ${formatDate(log.finishedAt)}` : " • em andamento"}
                  </Txt>
                </View>
                <View
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 99,
                    backgroundColor: finished ? "#E9F0EA" : "#F3E4DA",
                  }}
                >
                  <Txt w="bold" className="text-[10px] uppercase" style={{ color: finished ? "#315C4C" : "#C2653F", letterSpacing: 1 }}>
                    {finished ? "concluído" : "aberto"}
                  </Txt>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: 16 }}>
                <Metric label="tempo" value={formatDuration(summary.durationMs)} />
                <Metric label="volume" value={`${formatKg(summary.volumeKg)} kg`} />
                <Metric label="séries" value={`${summary.setsDone}/${summary.setsTotal}`} />
                {log.cardioMin ? <Metric label="cardio" value={`${log.cardioMin} min`} /> : null}
              </View>
            </Press>
          );
        })}
      </ScrollView>

      <ConfirmModal
        visible={confirmReset}
        destructive
        title="Zerar todos os dados?"
        message="Cargas, registros e o dia atual do programa serão apagados deste aparelho. Não é possível desfazer."
        confirmLabel="Apagar tudo"
        onConfirm={() => {
          resetAll();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </ScreenContainer>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Txt w="bold" className="text-sm text-foreground" tabular>
        {value}
      </Txt>
      <Txt className="text-[10px] text-muted uppercase" style={{ letterSpacing: 1 }}>
        {label}
      </Txt>
    </View>
  );
}
