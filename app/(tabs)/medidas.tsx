import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Press } from "@/components/ui/press";
import { MANROPE, Txt } from "@/components/ui/txt";
import {
  completionCount,
  deltaLabel,
  emptyMeasurement,
  hasMeasurement,
  MEASUREMENT_FIELDS,
  measurementDelta,
  monthKey,
  monthLabel,
  monthsOfYear,
  type BodyMeasurement,
} from "@/lib/body-measurements";
import { useWorkout } from "@/lib/workout-store";
import { Wordmark } from "@/components/wordmark";

const CURRENT_DATE = new Date();
const INITIAL_YEAR = CURRENT_DATE.getFullYear();
const INITIAL_MONTH = CURRENT_DATE.getMonth();

function sanitize(value: string): string {
  return value.replace(/[^\d.,]/g, "").slice(0, 7);
}

function fieldValue(measurement: BodyMeasurement, key: keyof BodyMeasurement): string {
  return typeof measurement[key] === "string" ? (measurement[key] as string) : "";
}

export default function MedidasScreen() {
  const { ready, measurements, getMeasurement, saveMeasurement, deleteMeasurement } = useWorkout();
  const [year, setYear] = useState(INITIAL_YEAR);
  const [monthIndex, setMonthIndex] = useState(INITIAL_MONTH);
  const [draft, setDraft] = useState<BodyMeasurement>(() => emptyMeasurement());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const selectedKey = monthKey(year, monthIndex);
  const yearMonths = useMemo(() => monthsOfYear(year), [year]);

  useEffect(() => {
    if (ready) setDraft(getMeasurement(selectedKey));
  }, [ready, selectedKey, getMeasurement]);

  const currentSaved = measurements[selectedKey];
  const currentIndex = yearMonths.indexOf(selectedKey);
  const previousKey = [...yearMonths]
    .slice(0, currentIndex)
    .reverse()
    .find((key) => hasMeasurement(measurements[key]));
  const previous = previousKey ? measurements[previousKey] : undefined;
  const recordedMonths = yearMonths.filter((key) => hasMeasurement(measurements[key])).length;

  const updateDraft = (key: keyof BodyMeasurement, value: string) => {
    setDraft((current) => ({ ...current, [key]: sanitize(value) }));
  };

  const selectMonth = (nextYear: number, nextMonth: number) => {
    const normalizedMonth = Math.max(0, Math.min(11, nextMonth));
    setYear(nextYear);
    setMonthIndex(normalizedMonth);
    setDraft(getMeasurement(monthKey(nextYear, normalizedMonth)));
  };

  const save = () => {
    saveMeasurement(selectedKey, draft);
  };

  const remove = () => {
    deleteMeasurement(selectedKey);
    setDraft(emptyMeasurement());
    setConfirmDelete(false);
  };

  if (!ready) return <ScreenContainer className="p-6" />;

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48, gap: 18 }} keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Wordmark />
            <View style={{ alignItems: "flex-end" }}>
              <Txt w="extrabold" className="text-2xl text-foreground" tabular>
                {recordedMonths}
                <Txt w="semibold" className="text-base text-muted">{" / 12"}</Txt>
              </Txt>
              <Txt className="text-[11px] text-muted uppercase" style={{ letterSpacing: 1.5 }}>
                meses registrados
              </Txt>
            </View>
          </View>

          <View style={{ gap: 4 }}>
            <Txt w="extrabold" className="text-[28px] text-foreground">
              Medidas do corpo
            </Txt>
            <Txt className="text-sm text-muted leading-relaxed">
              Uma ficha por mês para enxergar o processo ao longo do ano. Meça sempre nas mesmas condições, de preferência pela manhã.
            </Txt>
          </View>

          <View className="bg-primary rounded-[26px] p-5" style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <MaterialCommunityIcons name="chart-line" size={22} color="#E08A62" />
              <Txt w="bold" className="text-xs uppercase" style={{ color: "#E08A62", letterSpacing: 1.7 }}>
                Processo • {year}
              </Txt>
            </View>
            <Txt w="extrabold" className="text-2xl" style={{ color: "#EFE9DF" }}>
              Consistência também se mede.
            </Txt>
            <Txt className="text-sm leading-relaxed" style={{ color: "rgba(239,233,223,0.72)" }}>
              O número de um mês não conta a história inteira. Compare tendências, fotos e como você se sente.
            </Txt>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Press
              onPress={() => setYear((value) => value - 1)}
              haptic={false}
              style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: "#E3DACB", alignItems: "center", justifyContent: "center" }}
            >
              <MaterialCommunityIcons name="chevron-left" size={22} color="#1E2622" />
            </Press>
            <Txt w="extrabold" className="text-xl text-foreground" tabular>
              {year}
            </Txt>
            <Press
              onPress={() => setYear((value) => value + 1)}
              haptic={false}
              style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: "#E3DACB", alignItems: "center", justifyContent: "center" }}
            >
              <MaterialCommunityIcons name="chevron-right" size={22} color="#1E2622" />
            </Press>
          </View>

          <View className="bg-surface rounded-[26px] border border-border overflow-hidden">
            {yearMonths.map((key, index) => {
              const measurement = measurements[key];
              const selected = key === selectedKey;
              const count = completionCount(measurement);
              return (
                <Press
                  key={key}
                  haptic={false}
                  onPress={() => selectMonth(year, index)}
                  style={{
                    minHeight: 62,
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    borderBottomWidth: index === 11 ? 0 : 1,
                    borderBottomColor: "#DCD3C3",
                    backgroundColor: selected ? "#E9F0EA" : "transparent",
                  }}
                >
                  <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: count === MEASUREMENT_FIELDS.length ? "#315C4C" : "#E3DACB", alignItems: "center", justifyContent: "center" }}>
                    {count === MEASUREMENT_FIELDS.length ? (
                      <MaterialCommunityIcons name="check" size={17} color="#EFE9DF" />
                    ) : (
                      <Txt w="bold" className="text-xs text-foreground" tabular>
                        {String(index + 1).padStart(2, "0")}
                      </Txt>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt w="bold" className="text-sm text-foreground">
                      {monthLabel(key)}
                    </Txt>
                    <Txt className="text-xs text-muted">
                      {count === 0 ? "Ainda não registrado" : `${count} de ${MEASUREMENT_FIELDS.length} medidas`}
                    </Txt>
                  </View>
                  {selected ? <MaterialCommunityIcons name="pencil-outline" size={18} color="#315C4C" /> : <MaterialCommunityIcons name="chevron-right" size={19} color="#A9ADA6" />}
                </Press>
              );
            })}
          </View>

          <View style={{ gap: 6 }}>
            <Txt w="bold" className="text-xs text-muted uppercase" style={{ letterSpacing: 1.5 }}>
              Registro de {monthLabel(selectedKey)}
            </Txt>
            <Txt className="text-xs text-muted">
              {currentSaved?.updatedAt ? "Salvo neste aparelho" : "Preencha uma vez e volte no próximo mês"}
            </Txt>
          </View>

          <View className="bg-surface rounded-[26px] border border-border p-4" style={{ gap: 12 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {MEASUREMENT_FIELDS.map((field) => (
                <View key={field.key} style={{ width: "47%", flexGrow: 1, gap: 6 }}>
                  <Txt w="semibold" className="text-xs text-muted uppercase" style={{ letterSpacing: 1 }}>
                    {field.label} · {field.unit}
                  </Txt>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <TextInput
                      value={fieldValue(draft, field.key)}
                      onChangeText={(value) => updateDraft(field.key, value)}
                      placeholder="—"
                      placeholderTextColor="#A9ADA6"
                      keyboardType="decimal-pad"
                      style={{ flex: 1, height: 48, borderRadius: 14, backgroundColor: "#E3DACB", paddingHorizontal: 14, fontFamily: MANROPE.bold, fontSize: 18, color: "#1E2622" }}
                    />
                    <Txt w="bold" className="text-xs text-muted" style={{ marginLeft: -32, width: 30 }}>
                      {field.unit}
                    </Txt>
                  </View>
                </View>
              ))}
            </View>
            <TextInput
              value={draft.note}
              onChangeText={(value) => setDraft((current) => ({ ...current, note: value }))}
              placeholder="Como você se sentiu? Energia, sono, observações…"
              placeholderTextColor="#A9ADA6"
              multiline
              style={{ minHeight: 70, borderRadius: 14, padding: 12, backgroundColor: "#F2EDE4", fontFamily: MANROPE.medium, fontSize: 14, color: "#1E2622" }}
            />
            <Press onPress={save} style={{ height: 54, borderRadius: 99, backgroundColor: "#315C4C", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 }}>
              <MaterialCommunityIcons name="content-save-outline" size={19} color="#EFE9DF" />
              <Txt w="bold" className="text-base" style={{ color: "#EFE9DF" }}>
                Salvar medidas de {MONTH_NAMES_SHORT[monthIndex]}
              </Txt>
            </Press>
            {hasMeasurement(currentSaved) ? (
              <Press onPress={() => setConfirmDelete(true)} haptic={false} style={{ height: 42, alignItems: "center", justifyContent: "center" }}>
                <Txt w="semibold" className="text-sm" style={{ color: "#B4432F" }}>
                  Apagar registro do mês
                </Txt>
              </Press>
            ) : null}
          </View>

          {previous ? (
            <View className="bg-stone rounded-[26px] p-4" style={{ gap: 12 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <MaterialCommunityIcons name="compare-horizontal" size={20} color="#315C4C" />
                <Txt w="bold" className="text-sm text-foreground">
                  Comparação com {monthLabel(previousKey!)}
                </Txt>
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                {MEASUREMENT_FIELDS.map((field) => {
                  const delta = measurementDelta(draft, previous, field.key);
                  return (
                    <View key={field.key} style={{ width: "30%", minWidth: 84 }}>
                      <Txt className="text-[11px] text-muted">{field.shortLabel}</Txt>
                      <Txt w="bold" className="text-sm text-foreground" tabular>
                        {deltaLabel(delta, field.unit)}
                      </Txt>
                    </View>
                  );
                })}
              </View>
              <Txt className="text-xs text-muted leading-relaxed">
                A comparação usa os valores preenchidos acima, mesmo antes de salvar. Números menores não são automaticamente melhores: observe o conjunto.
              </Txt>
            </View>
          ) : (
            <View className="bg-stone rounded-[26px] p-4" style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
              <MaterialCommunityIcons name="information-outline" size={21} color="#315C4C" />
              <Txt className="text-xs text-foreground leading-relaxed" style={{ flex: 1 }}>
                Este é seu primeiro registro do ano. No próximo mês, a aba mostrará a comparação automaticamente.
              </Txt>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmModal
        visible={confirmDelete}
        destructive
        title="Apagar medidas do mês?"
        message={`O registro de ${monthLabel(selectedKey)} será removido deste aparelho.`}
        confirmLabel="Apagar registro"
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </ScreenContainer>
  );
}

const MONTH_NAMES_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
