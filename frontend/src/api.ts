import type {
  BatchExpiry,
  DatasetKey,
  DatasetSummary,
  ExpirySummary,
  Facility,
  Medicine,
  OptimizerPlan,
  PairExplanation,
  PlanExplanation,
  StockoutForecast,
} from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ?? "";

async function request<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
  const url = new URL(`${API_BASE}${path}`, window.location.origin);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  const res = await fetch(url.pathname + url.search);
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`API ${res.status}: ${detail || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string; service: string }>("/api/health"),

  datasetSummary: (dataset: DatasetKey) =>
    request<DatasetSummary>(`/api/datasets/${dataset}/summary`),

  facilities: (dataset: DatasetKey) =>
    request<Facility[]>("/api/facilities", { dataset }),

  medicines: (dataset: DatasetKey) =>
    request<Medicine[]>("/api/medicines", { dataset }),

  forecasts: (dataset: DatasetKey, demandMultiplier: number) =>
    request<StockoutForecast[]>("/api/forecast", {
      dataset,
      demand_multiplier: demandMultiplier,
      include_series: false,
    }),

  pairForecast: (
    facilityId: string,
    medicineId: string,
    dataset: DatasetKey,
    demandMultiplier: number,
    horizonDays = 30,
    historyDays = 30,
  ) =>
    request<StockoutForecast>(`/api/forecast/${facilityId}/${medicineId}`, {
      dataset,
      demand_multiplier: demandMultiplier,
      horizon_days: horizonDays,
      history_days: historyDays,
    }),

  expiryBatches: (
    dataset: DatasetKey,
    demandMultiplier: number,
    options?: { facilityId?: string; medicineId?: string; atRiskOnly?: boolean },
  ) =>
    request<BatchExpiry[]>("/api/expiry", {
      dataset,
      demand_multiplier: demandMultiplier,
      facility_id: options?.facilityId,
      medicine_id: options?.medicineId,
      at_risk_only: options?.atRiskOnly,
    }),

  expirySummary: (dataset: DatasetKey, demandMultiplier: number) =>
    request<ExpirySummary>("/api/expiry/summary", {
      dataset,
      demand_multiplier: demandMultiplier,
    }),

  optimizerPlan: (dataset: DatasetKey, demandMultiplier: number, medicineId?: string) =>
    request<OptimizerPlan>("/api/optimizer/plan", {
      dataset,
      demand_multiplier: demandMultiplier,
      medicine_id: medicineId,
    }),

  explainPlan: (dataset: DatasetKey, demandMultiplier: number, medicineId?: string) =>
    request<PlanExplanation>("/api/explain/plan", {
      dataset,
      demand_multiplier: demandMultiplier,
      medicine_id: medicineId,
      use_llm: false,
    }),

  explainPair: (
    facilityId: string,
    medicineId: string,
    dataset: DatasetKey,
    demandMultiplier: number,
  ) =>
    request<PairExplanation>(`/api/explain/pair/${facilityId}/${medicineId}`, {
      dataset,
      demand_multiplier: demandMultiplier,
      use_llm: false,
    }),
};
