import { initialRequests } from "./demo-data";
import type { RestockRequest, StockPoint, Urgency } from "./domain";

export const DEMO_REQUESTS_KEY = "scanstock-demo-requests";
const unresolved = new Set(["requested", "approved", "ordered"]);

export function readRequests(): RestockRequest[] {
  if (typeof window === "undefined") return initialRequests;
  try {
    const value = window.localStorage.getItem(DEMO_REQUESTS_KEY);
    return value ? (JSON.parse(value) as RestockRequest[]) : initialRequests;
  } catch {
    return initialRequests;
  }
}

export function writeRequests(requests: RestockRequest[]) {
  window.localStorage.setItem(DEMO_REQUESTS_KEY, JSON.stringify(requests));
  window.dispatchEvent(new CustomEvent("scanstock:requests"));
}

export function findOpenRequest(requests: RestockRequest[], stockPointId: string) {
  return requests.find((request) => request.stockPointId === stockPointId && unresolved.has(request.status));
}

export function upsertRestockRequest(
  requests: RestockRequest[],
  stockPoint: StockPoint,
  input: { quantity: number; urgency: Urgency; note?: string }
): { requests: RestockRequest[]; request: RestockRequest; merged: boolean } {
  const now = new Date().toISOString();
  const existing = findOpenRequest(requests, stockPoint.id);
  if (existing) {
    const request: RestockRequest = {
      ...existing,
      quantity: existing.quantity + input.quantity,
      urgency: input.urgency === "out" || existing.urgency === "out" ? "out" : input.urgency === "low" || existing.urgency === "low" ? "low" : "normal",
      note: input.note?.trim() ? [existing.note, input.note.trim()].filter(Boolean).join(" · ") : existing.note,
      updatedAt: now
    };
    return { requests: requests.map((item) => item.id === existing.id ? request : item), request, merged: true };
  }
  const request: RestockRequest = {
    id: `RS-${Math.floor(1050 + Math.random() * 8950)}`,
    stockPointId: stockPoint.id,
    itemName: stockPoint.itemName,
    locationName: stockPoint.locationName,
    areaName: stockPoint.areaName,
    supplierName: stockPoint.supplierName,
    quantity: input.quantity,
    unit: stockPoint.unit,
    urgency: input.urgency,
    note: input.note?.trim() || undefined,
    status: "requested",
    createdAt: now,
    updatedAt: now
  };
  return { requests: [request, ...requests], request, merged: false };
}
