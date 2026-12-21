import { describe, expect, it } from "vitest";

import {
  daysForSession,
  PROGRAM_DAYS,
  restLabel,
  SESSIONS,
  sessionForDay,
  targetReps,
  weekdayOfDay,
} from "../data/program";
import {
  emptyDayLog,
  formatClock,
  formatDuration,
  previousRecord,
  setText,
  summarizeDay,
  type DayLog,
} from "../lib/summary";

describe("programa", () => {
  it("segue o ciclo de segunda a domingo por 30 dias", () => {
    expect(weekdayOfDay(1)).toBe(0);
    expect(weekdayOfDay(7)).toBe(6);
    expect(weekdayOfDay(8)).toBe(0);
    expect(weekdayOfDay(30)).toBe(1);
    expect(sessionForDay(7).kind).toBe("rest");
    expect(sessionForDay(6).kind).toBe("mobility");
    expect(sessionForDay(1).title).toBe("Peito, ombros e tríceps");
  });

  it("lista os dias de cada sessão como na planilha", () => {
    expect(daysForSession(0)).toEqual([1, 8, 15, 22, 29]);
    expect(daysForSession(1)).toEqual([2, 9, 16, 23, 30]);
    expect(daysForSession(2)).toEqual([3, 10, 17, 24]);
    expect(daysForSession(5)).toEqual([6, 13, 20, 27]);
  });

  it("mantém todos os dias 1–30 cobertos por uma sessão", () => {
    const total = SESSIONS.reduce((sum, s) => sum + daysForSession(s.weekday).length, 0);
    expect(total).toBe(PROGRAM_DAYS);
  });

  it("interpreta faixas de repetições e pausas", () => {
    expect(targetReps("4–6")).toBe(4);
    expect(targetReps("8/lado")).toBe(8);
    expect(targetReps("20–40 s")).toBe(20);
    expect(restLabel(180)).toBe("3 min");
    expect(restLabel(90)).toBe("1:30");
    expect(restLabel(45)).toBe("45 s");
  });
});

describe("resumo do dia", () => {
  const session = sessionForDay(1); // supino 4 séries, etc.

  it("soma volume apenas com kg × reps de séries feitas", () => {
    const log: DayLog = emptyDayLog();
    const supino = session.exercises[0];
    log.exercises[supino.id] = {
      note: "",
      sets: [
        { kg: "40", reps: "6", done: true },
        { kg: "40", reps: "6", done: true },
        { kg: "40", reps: "5", done: false },
        { kg: "40", reps: "5", done: false },
      ],
    };
    log.startedAt = 1_000_000;
    log.finishedAt = 1_000_000 + 55 * 60_000;
    const s = summarizeDay(session, log);
    expect(s.volumeKg).toBe(40 * 12);
    expect(s.setsDone).toBe(2);
    expect(s.setsTotal).toBe(session.exercises.reduce((a, e) => a + e.sets, 0));
    expect(s.exercisesDone).toBe(0);
    expect(formatDuration(s.durationMs)).toBe("55 min");
  });

  it("ignora séries além do programado e exercícios sem registro", () => {
    const log: DayLog = emptyDayLog();
    const supino = session.exercises[0];
    log.exercises[supino.id] = {
      note: "",
      sets: Array.from({ length: 6 }, () => ({ kg: "50", reps: "5", done: true })),
    };
    const s = summarizeDay(session, log);
    expect(s.setsDone).toBe(4);
    expect(s.volumeKg).toBe(50 * 5 * 4);
    expect(s.exercisesDone).toBe(1);
  });

  it("não conta volume em exercícios de tempo", () => {
    const quarta = sessionForDay(3);
    const prancha = quarta.exercises.find((e) => e.load === "tempo")!;
    const log: DayLog = emptyDayLog();
    log.exercises[prancha.id] = {
      note: "",
      sets: Array.from({ length: prancha.sets }, () => ({ kg: "", reps: "30", done: true })),
    };
    const s = summarizeDay(quarta, log);
    expect(s.volumeKg).toBe(0);
    expect(s.setsDone).toBe(prancha.sets);
  });
});

describe("registros anteriores", () => {
  const days: Record<number, DayLog> = {};
  const log: DayLog = emptyDayLog();
  log.exercises["ex-1"] = {
    note: "",
    sets: [
      { kg: "40", reps: "6", done: true },
      { kg: "40", reps: "5", done: true },
    ],
  };
  days[1] = log;
  days[8] = emptyDayLog();

  it("usa o dia anterior mais recente com carga", () => {
    expect(previousRecord(days, 15, "ex-1")).toBe("dia 1 • 40 kg × 6/5");
    expect(previousRecord(days, 1, "ex-1")).toBeNull();
    expect(previousRecord(days, 15, "ex-99")).toBeNull();
  });

  it("formata séries e cronômetro", () => {
    expect(setText("40", "6")).toBe("40 kg × 6");
    expect(setText("", "30")).toBe("30");
    expect(setText("", "")).toBe("—");
    expect(formatClock(65.2)).toBe("01:06");
    expect(formatClock(0)).toBe("00:00");
  });
});
