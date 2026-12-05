import type { HarvestBatch, StorageRecord } from "../types";

export type RiskCategory = "Low" | "Medium" | "High";
export type RiskFactor = {
  label: string;
  influence: string;
  protective?: boolean;
  uncertain?: boolean;
};
export type RiskAssessmentView =
  | { status: "insufficient"; completeness: number; missing: string[] }
  | {
      status: "assessed";
      score: number;
      category: RiskCategory;
      completeness: number;
      factors: RiskFactor[];
      actions: string[];
      uncertainty: string;
    };

const perishableCrops = ["Tomato", "Pepper", "Cabbage"];

export function riskCategory(score: number): RiskCategory {
  return score > 70 ? "High" : score > 45 ? "Medium" : "Low";
}

export function riskStatus(score: number): HarvestBatch["status"] {
  return score > 70 ? "High risk" : score > 45 ? "Attention" : "Good";
}

/** Illustrative condition-based score only; no trained model is involved. */
export function computeIllustrativeRisk(
  crop: string,
  record: Pick<StorageRecord, "temperature" | "humidity" | "duration" | "handling" | "type">,
) {
  const perishable = perishableCrops.includes(crop);
  let score = perishable ? 28 : 10;
  if (record.temperature !== undefined)
    score += Math.min(
      30,
      Math.max(0, (record.temperature - (perishable ? 18 : 22)) * (perishable ? 3.5 : 3)),
    );
  score += record.humidity === undefined ? 6 : record.humidity < 55 || record.humidity > 88 ? 8 : 0;
  score += Math.min(25, record.duration * (perishable ? 3.5 : 1.2));
  if (record.handling.includes("Loose")) score += 10;
  else if (record.handling.includes("Stacked")) score += 6;
  if (record.type.includes("Cool")) score -= 8;
  else if (record.type.includes("entilated")) score -= 4;
  return Math.round(Math.min(95, Math.max(5, score)));
}

export function storageCompleteness(record: Partial<StorageRecord>) {
  const fields = [
    record.type,
    record.location,
    record.temperature,
    record.humidity,
    record.duration,
    record.handling,
  ];
  return Math.round(
    (fields.filter((value) => value !== undefined && value !== "").length / fields.length) * 100,
  );
}

export function assessBatch(batch: HarvestBatch, record?: StorageRecord): RiskAssessmentView {
  if (!record || record.temperature === undefined) {
    const missing = !record
      ? ["Storage record"]
      : ["Temperature", ...(record.humidity === undefined ? ["Relative humidity"] : [])];
    return { status: "insufficient", completeness: record?.completeness ?? 0, missing };
  }
  const perishable = perishableCrops.includes(batch.crop);
  const score = batch.risk > 0 ? batch.risk : computeIllustrativeRisk(batch.crop, record);
  const category = riskCategory(score);
  const hotLimit = perishable ? 22 : 25;
  const factors: RiskFactor[] = [
    record.temperature > hotLimit
      ? {
          label: `Temperature above preferred range (${record.temperature} °C)`,
          influence: "High influence",
        }
      : record.temperature > hotLimit - 4
        ? {
            label: `Temperature near upper range (${record.temperature} °C)`,
            influence: "Moderate influence",
          }
        : {
            label: `Temperature within preferred range (${record.temperature} °C)`,
            influence: "Protective factor",
            protective: true,
          },
    record.humidity === undefined
      ? { label: "Relative humidity not recorded", influence: "Adds uncertainty", uncertain: true }
      : record.humidity < 55 || record.humidity > 88
        ? {
            label: `Relative humidity outside typical range (${record.humidity}%)`,
            influence: "Medium influence",
          }
        : {
            label: `Relative humidity recorded (${record.humidity}%)`,
            influence: "Within typical range",
            protective: true,
          },
    {
      label: `Storage duration: ${record.duration} days`,
      influence: record.duration >= (perishable ? 5 : 14) ? "High influence" : "Medium influence",
    },
    record.type.includes("entilated") || record.type.includes("Cool")
      ? { label: record.type, influence: "Protective factor", protective: true }
      : { label: record.type, influence: "Medium influence" },
  ];
  const actions = [
    batch.crop === "Onion"
      ? "Keep cured bulbs dry and well ventilated; remove sprouting or soft bulbs."
      : `Sort and remove visibly damaged ${batch.crop.toLowerCase()} produce each day.`,
    record.temperature > hotLimit
      ? "Improve shade and air movement around the stored produce."
      : "Maintain current shading and ventilation practices.",
    score > 60
      ? "Prioritize nearby market options if conditions worsen."
      : "Continue recording storage conditions at regular intervals.",
  ];
  const uncertainty =
    record.humidity === undefined || record.completeness < 80
      ? "High"
      : score > 60
        ? "Moderate"
        : "Low to moderate";
  return {
    status: "assessed",
    score,
    category,
    completeness: record.completeness,
    factors,
    actions,
    uncertainty,
  };
}

export function formatRisk(risk: number) {
  return risk > 0 ? `${risk}%` : "—";
}
