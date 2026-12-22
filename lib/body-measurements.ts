export interface BodyMeasurement {
  weightKg: string;
  waistCm: string;
  chestCm: string;
  hipsCm: string;
  armLeftCm: string;
  armRightCm: string;
  thighLeftCm: string;
  thighRightCm: string;
  note: string;
  updatedAt: number;
  /** Campos antigos mantidos apenas para migrar registros já salvos. */
  armCm?: string;
  thighCm?: string;
}

export interface MeasurementField {
  key: keyof Pick<
    BodyMeasurement,
    "weightKg" | "waistCm" | "chestCm" | "hipsCm" | "armLeftCm" | "armRightCm" | "thighLeftCm" | "thighRightCm"
  >;
  label: string;
  shortLabel: string;
  unit: "kg" | "cm";
  icon: string;
}

export const MEASUREMENT_FIELDS: MeasurementField[] = [
  { key: "weightKg", label: "Peso", shortLabel: "Peso", unit: "kg", icon: "scale-bathroom" },
  { key: "waistCm", label: "Cintura", shortLabel: "Cint.", unit: "cm", icon: "tape-measure" },
  { key: "chestCm", label: "Peito", shortLabel: "Peito", unit: "cm", icon: "human-male" },
  { key: "hipsCm", label: "Quadril", shortLabel: "Quadril", unit: "cm", icon: "human-male" },
  { key: "armLeftCm", label: "Braço esquerdo", shortLabel: "Braço E", unit: "cm", icon: "arm-flex" },
  { key: "armRightCm", label: "Braço direito", shortLabel: "Braço D", unit: "cm", icon: "arm-flex" },
  { key: "thighLeftCm", label: "Perna esquerda", shortLabel: "Perna E", unit: "cm", icon: "human-male" },
  { key: "thighRightCm", label: "Perna direita", shortLabel: "Perna D", unit: "cm", icon: "human-male" },
];

export const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function emptyMeasurement(): BodyMeasurement {
  return {
    weightKg: "",
    waistCm: "",
    chestCm: "",
    hipsCm: "",
    armLeftCm: "",
    armRightCm: "",
    thighLeftCm: "",
    thighRightCm: "",
    note: "",
    updatedAt: 0,
  };
}

export function monthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

export function monthLabel(key: string): string {
  const [year, rawMonth] = key.split("-").map(Number);
  return `${MONTH_NAMES[Math.max(0, Math.min(11, rawMonth - 1))]} ${year}`;
}

export function monthsOfYear(year: number): string[] {
  return MONTH_NAMES.map((_, index) => monthKey(year, index));
}

export function numeric(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const n = Number(value.replace(",", ".").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : null;
}

export function measurementDelta(current: BodyMeasurement | undefined, previous: BodyMeasurement | undefined, key: MeasurementField["key"]): number | null {
  const now = numeric(current?.[key]);
  const before = numeric(previous?.[key]);
  if (now === null || before === null) return null;
  return Math.round((now - before) * 10) / 10;
}

export function deltaLabel(delta: number | null, unit: string): string {
  if (delta === null || delta === 0) return "—";
  return `${delta > 0 ? "+" : ""}${delta.toLocaleString("pt-BR")} ${unit}`;
}

export function hasMeasurement(measurement: BodyMeasurement | undefined): boolean {
  if (!measurement) return false;
  return MEASUREMENT_FIELDS.some((field) => Boolean(measurement[field.key]?.trim()));
}

export function completionCount(measurement: BodyMeasurement | undefined): number {
  if (!measurement) return 0;
  return MEASUREMENT_FIELDS.filter((field) => Boolean(measurement[field.key]?.trim())).length;
}
