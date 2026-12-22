import { describe, expect, it } from "vitest";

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
  numeric,
} from "../lib/body-measurements";

describe("medidas corporais mensais", () => {
  it("cria e identifica os 12 meses do ano", () => {
    expect(monthKey(2026, 0)).toBe("2026-01");
    expect(monthLabel("2026-03")).toBe("Março 2026");
    expect(monthsOfYear(2026)).toHaveLength(12);
    expect(monthsOfYear(2026)[11]).toBe("2026-12");
    expect(MEASUREMENT_FIELDS).toHaveLength(8);
    expect(MEASUREMENT_FIELDS.map((field) => field.key)).toEqual(
      expect.arrayContaining(["armLeftCm", "armRightCm", "thighLeftCm", "thighRightCm"]),
    );
  });

  it("conta campos preenchidos em uma ficha", () => {
    const measurement = emptyMeasurement();
    expect(hasMeasurement(measurement)).toBe(false);
    measurement.weightKg = "82,5";
    measurement.waistCm = "90";
    expect(hasMeasurement(measurement)).toBe(true);
    expect(completionCount(measurement)).toBe(2);
  });

  it("calcula diferença com vírgula decimal", () => {
    const current = { ...emptyMeasurement(), weightKg: "80,5", waistCm: "86" };
    const previous = { ...emptyMeasurement(), weightKg: "82", waistCm: "88,5" };
    expect(numeric("80,5")).toBe(80.5);
    expect(measurementDelta(current, previous, "weightKg")).toBe(-1.5);
    expect(measurementDelta(current, previous, "waistCm")).toBe(-2.5);
    expect(deltaLabel(-1.5, "kg")).toBe("-1,5 kg");
    expect(deltaLabel(0, "cm")).toBe("—");
  });
});
