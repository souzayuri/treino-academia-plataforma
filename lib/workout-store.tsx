import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { PROGRAM_DAYS, sessionForDay } from "@/data/program";
import { emptyDayLog, type DayLog, type SetLog } from "@/lib/summary";
import { emptyMeasurement, type BodyMeasurement } from "@/lib/body-measurements";

const STORAGE_KEY = "treino-yuri:v1";

interface PersistedState {
  startDate: string; // ISO date (yyyy-mm-dd)
  cursor: number; // dia ativo (1–30)
  days: Record<number, DayLog>;
  measurements: Record<string, BodyMeasurement>;
}

interface WorkoutContextValue {
  ready: boolean;
  startDate: string;
  cursor: number;
  days: Record<number, DayLog>;
  measurements: Record<string, BodyMeasurement>;
  getDayLog: (day: number) => DayLog;
  startDay: (day: number) => void;
  updateSet: (day: number, exerciseId: string, index: number, patch: Partial<SetLog>) => void;
  toggleSetDone: (day: number, exerciseId: string, index: number) => boolean;
  setExerciseNote: (day: number, exerciseId: string, note: string) => void;
  setCardio: (day: number, value: string) => void;
  setNotes: (day: number, value: string) => void;
  finishDay: (day: number) => void;
  reopenDay: (day: number) => void;
  resetDay: (day: number) => void;
  setCursor: (day: number) => void;
  resetDayTimer: (day: number) => void;
  getMeasurement: (month: string) => BodyMeasurement;
  saveMeasurement: (month: string, measurement: BodyMeasurement) => void;
  deleteMeasurement: (month: string) => void;
  resetAll: () => void;
}

const WorkoutContext = createContext<WorkoutContextValue | null>(null);

function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

type DayMap = Record<number, DayLog>;

/** Valores da última sessão (dia anterior) que registrou este exercício. */
function lastValues(days: DayMap, day: number, exerciseId: string): SetLog[] | undefined {
  const previous = Object.keys(days)
    .map(Number)
    .filter((d) => d < day && days[d]?.exercises[exerciseId]?.sets?.some((s) => s.kg || s.reps))
    .sort((a, b) => b - a);
  return previous.length ? days[previous[0]].exercises[exerciseId].sets : undefined;
}

function ensureSets(days: DayMap, day: number, log: DayLog): DayLog {
  const session = sessionForDay(day);
  const exercises: Record<string, { sets: SetLog[]; note: string }> = {};
  for (const exercise of session.exercises) {
    const existing = log.exercises[exercise.id];
    let sets: SetLog[];
    if (existing) {
      sets = existing.sets.slice(0, exercise.sets);
    } else {
      const previous = lastValues(days, day, exercise.id) ?? [];
      sets = Array.from({ length: exercise.sets }, (_, i) => ({
        kg: previous[i]?.kg ?? "",
        reps: "",
        done: false,
      }));
    }
    while (sets.length < exercise.sets) sets.push({ kg: "", reps: "", done: false });
    exercises[exercise.id] = { sets, note: existing?.note ?? "" };
  }
  return { ...log, exercises };
}

function normalizeMeasurements(raw: Record<string, Partial<BodyMeasurement>> | undefined): Record<string, BodyMeasurement> {
  return Object.fromEntries(
    Object.entries(raw ?? {}).map(([month, value]) => {
      const legacyArm = value.armCm ?? "";
      const legacyThigh = value.thighCm ?? "";
      return [month, {
        ...emptyMeasurement(),
        ...value,
        armLeftCm: value.armLeftCm ?? legacyArm,
        armRightCm: value.armRightCm ?? legacyArm,
        thighLeftCm: value.thighLeftCm ?? legacyThigh,
        thighRightCm: value.thighRightCm ?? legacyThigh,
      }];
    }),
  );
}

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>({
    startDate: todayIso(),
    cursor: 1,
    days: {},
    measurements: {},
  });
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState((prev) => ({
            startDate: parsed.startDate ?? prev.startDate,
            cursor: parsed.cursor ?? prev.cursor,
            days: parsed.days ?? {},
            measurements: normalizeMeasurements(parsed.measurements as Record<string, Partial<BodyMeasurement>> | undefined),
          }));
        }
      } catch {
        // Dados corrompidos: começa do zero sem travar o app.
      } finally {
        loaded.current = true;
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const getDayLog = useCallback(
    (day: number): DayLog => state.days[day] ?? emptyDayLog(),
    [state.days],
  );

  const mutateDay = useCallback((day: number, fn: (log: DayLog) => DayLog) => {
    setState((prev) => {
      const current = ensureSets(prev.days, day, prev.days[day] ?? emptyDayLog());
      return { ...prev, days: { ...prev.days, [day]: fn(current) } };
    });
  }, []);

  const startDay = useCallback(
    (day: number) => {
      setState((prev) => {
        const log = ensureSets(prev.days, day, prev.days[day] ?? emptyDayLog());
        const next = log.startedAt ? log : { ...log, startedAt: Date.now(), finishedAt: undefined };
        return { ...prev, cursor: day, days: { ...prev.days, [day]: next } };
      });
    },
    [],
  );

  const updateSet = useCallback<WorkoutContextValue["updateSet"]>(
    (day, exerciseId, index, patch) => {
      mutateDay(day, (log) => {
        const entry = log.exercises[exerciseId];
        if (!entry) return log;
        const sets = entry.sets.map((s, i) => (i === index ? { ...s, ...patch } : s));
        return { ...log, exercises: { ...log.exercises, [exerciseId]: { ...entry, sets } } };
      });
    },
    [mutateDay],
  );

  /** Alterna "feito" e devolve o novo estado (true = acabou de marcar). */
  const toggleSetDone = useCallback<WorkoutContextValue["toggleSetDone"]>(
    (day, exerciseId, index) => {
      const current = state.days[day];
      const wasDone = current?.exercises[exerciseId]?.sets[index]?.done ?? false;
      updateSet(day, exerciseId, index, { done: !wasDone });
      return !wasDone;
    },
    [state.days, updateSet],
  );

  const setExerciseNote = useCallback(
    (day: number, exerciseId: string, note: string) => {
      mutateDay(day, (log) => {
        const entry = log.exercises[exerciseId];
        if (!entry) return log;
        return { ...log, exercises: { ...log.exercises, [exerciseId]: { ...entry, note } } };
      });
    },
    [mutateDay],
  );

  const setCardio = useCallback(
    (day: number, value: string) => mutateDay(day, (log) => ({ ...log, cardioMin: value })),
    [mutateDay],
  );

  const setNotes = useCallback(
    (day: number, value: string) => mutateDay(day, (log) => ({ ...log, notes: value })),
    [mutateDay],
  );

  const finishDay = useCallback(
    (day: number) => {
      setState((prev) => {
        const log = ensureSets(prev.days, day, prev.days[day] ?? emptyDayLog());
        const now = Date.now();
        const next = { ...log, startedAt: log.startedAt ?? now, finishedAt: now };
        return {
          ...prev,
          cursor: Math.min(PROGRAM_DAYS, Math.max(prev.cursor, day + 1)),
          days: { ...prev.days, [day]: next },
        };
      });
    },
    [],
  );

  const reopenDay = useCallback(
    (day: number) => mutateDay(day, (log) => ({ ...log, finishedAt: undefined })),
    [mutateDay],
  );

  const resetDay = useCallback(
    (day: number) => {
      setState((prev) => {
        const days = { ...prev.days };
        delete days[day];
        return { ...prev, days };
      });
    },
    [],
  );

  const setCursor = useCallback(
    (day: number) => setState((prev) => ({ ...prev, cursor: Math.min(PROGRAM_DAYS, Math.max(1, day)) })),
    [],
  );

  const resetDayTimer = useCallback((day: number) => {
    setState((prev) => {
      const log = ensureSets(prev.days, day, prev.days[day] ?? emptyDayLog());
      return { ...prev, days: { ...prev.days, [day]: { ...log, startedAt: Date.now(), finishedAt: undefined } } };
    });
  }, []);

  const getMeasurement = useCallback(
    (month: string): BodyMeasurement => state.measurements[month] ?? emptyMeasurement(),
    [state.measurements],
  );

  const saveMeasurement = useCallback((month: string, measurement: BodyMeasurement) => {
    setState((prev) => ({
      ...prev,
      measurements: { ...prev.measurements, [month]: { ...measurement, updatedAt: Date.now() } },
    }));
  }, []);

  const deleteMeasurement = useCallback((month: string) => {
    setState((prev) => {
      const measurements = { ...prev.measurements };
      delete measurements[month];
      return { ...prev, measurements };
    });
  }, []);

  const resetAll = useCallback(() => {
    setState({ startDate: todayIso(), cursor: 1, days: {}, measurements: {} });
  }, []);

  const value = useMemo<WorkoutContextValue>(
    () => ({
      ready,
      startDate: state.startDate,
      cursor: state.cursor,
      days: state.days,
      measurements: state.measurements,
      getDayLog,
      startDay,
      updateSet,
      toggleSetDone,
      setExerciseNote,
      setCardio,
      setNotes,
      finishDay,
      reopenDay,
      resetDay,
      setCursor,
      resetDayTimer,
      getMeasurement,
      saveMeasurement,
      deleteMeasurement,
      resetAll,
    }),
    [
      ready,
      state.startDate,
      state.cursor,
      state.days,
      state.measurements,
      getDayLog,
      startDay,
      updateSet,
      toggleSetDone,
      setExerciseNote,
      setCardio,
      setNotes,
      finishDay,
      reopenDay,
      resetDay,
      setCursor,
      resetDayTimer,
      getMeasurement,
      saveMeasurement,
      deleteMeasurement,
      resetAll,
    ],
  );

  return <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>;
}

export function useWorkout(): WorkoutContextValue {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error("useWorkout precisa estar dentro de WorkoutProvider");
  return ctx;
}
