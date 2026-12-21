import type { Session } from "@/data/program";

export interface SetLog {
  kg: string;
  reps: string;
  done: boolean;
}

export interface ExerciseLog {
  sets: SetLog[];
  note: string;
}

export interface DayLog {
  startedAt?: number;
  finishedAt?: number;
  exercises: Record<string, ExerciseLog>;
  cardioMin: string;
  notes: string;
}

export interface DaySummary {
  setsDone: number;
  setsTotal: number;
  exercisesDone: number;
  exercisesTotal: number;
  volumeKg: number;
  durationMs: number;
  hasAnything: boolean;
}

function toNumber(value: string): number {
  const normalized = value.replace(",", ".").replace(/[^\d.]/g, "");
  if (!normalized) return 0;
  const n = parseFloat(normalized);
  return Number.isFinite(n) ? n : 0;
}

export function parseReps(value: string): number {
  const m = value.match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
}

export function emptyDayLog(): DayLog {
  return { exercises: {}, cardioMin: "", notes: "" };
}

export function setsForExercise(session: Session, exerciseId: string): number {
  const exercise = session.exercises.find((e) => e.id === exerciseId);
  return exercise ? exercise.sets : 0;
}

export function summarizeDay(
  session: Session,
  log: DayLog | undefined,
  now: number = Date.now(),
): DaySummary {
  let setsDone = 0;
  let setsTotal = 0;
  let exercisesDone = 0;
  let volumeKg = 0;
  let hasAnything = false;

  for (const exercise of session.exercises) {
    setsTotal += exercise.sets;
    const entry = log?.exercises[exercise.id];
    if (!entry) continue;
    if (entry.note.trim()) hasAnything = true;
    let doneInExercise = 0;
    entry.sets.forEach((set, index) => {
      if (index >= exercise.sets) return;
      if (set.done) {
        doneInExercise += 1;
        setsDone += 1;
        if (exercise.load !== "tempo") {
          volumeKg += toNumber(set.kg) * parseReps(set.reps);
        }
      }
    });
    if (doneInExercise >= exercise.sets) exercisesDone += 1;
    if (doneInExercise > 0) hasAnything = true;
  }

  const durationMs =
    log?.startedAt && log?.finishedAt
      ? Math.max(0, log.finishedAt - log.startedAt)
      : log?.startedAt
        ? Math.max(0, now - log.startedAt)
        : 0;

  return {
    setsDone,
    setsTotal,
    exercisesDone,
    exercisesTotal: session.exercises.length,
    volumeKg: Math.round(volumeKg),
    durationMs,
    hasAnything,
  };
}

export function formatDuration(ms: number): string {
  if (ms <= 0) return "0 min";
  const totalMin = Math.round(ms / 60000);
  if (totalMin < 1) return "< 1 min";
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`;
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function formatKg(value: number): string {
  return value.toLocaleString("pt-BR");
}

export function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

/** Texto do último registro de um exercício, ex.: "40 × 6/6/5/5" ou "40 kg × 8/lado". */
export function previousRecord(
  days: Record<number, DayLog>,
  day: number,
  exerciseId: string,
): string | null {
  const previous = Object.keys(days)
    .map(Number)
    .filter((d) => d < day && days[d]?.exercises[exerciseId]?.sets?.some((s) => s.kg || s.reps))
    .sort((a, b) => b - a);
  if (!previous.length) return null;
  const sets = days[previous[0]].exercises[exerciseId].sets;
  const kgs = sets.map((s) => s.kg).filter(Boolean);
  const reps = sets.map((s) => s.reps).filter(Boolean);
  if (!reps.length) return null;
  const kgText = kgs.length
    ? kgs.every((k) => k === kgs[0])
      ? `${kgs[0]} kg × `
      : `${kgs.join("/")} kg × `
    : "";
  return `dia ${previous[0]} • ${kgText}${reps.join("/")}`;
}

export function setText(kg: string, reps: string): string {
  if (kg && reps) return `${kg} kg × ${reps}`;
  if (kg) return `${kg} kg`;
  if (reps) return reps;
  return "—";
}
