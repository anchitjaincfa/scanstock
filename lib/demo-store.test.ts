import { describe, expect, it } from "vitest";
import { upsertRestockRequest } from "./demo-store";
import type { RestockRequest, StockPoint } from "./domain";

const stockPoint: StockPoint = {
  id: "sp-test", token: "opaque", itemName: "Paper towels", category: "Housekeeping",
  locationName: "Hotel", areaName: "Closet", reorderQuantity: 4, unit: "cases", active: true
};

function request(status: RestockRequest["status"], overrides: Partial<RestockRequest> = {}): RestockRequest {
  return {
    id: "RS-1", stockPointId: stockPoint.id, itemName: stockPoint.itemName,
    locationName: stockPoint.locationName, areaName: stockPoint.areaName,
    quantity: 4, unit: stockPoint.unit, urgency: "normal", status,
    createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides
  };
}

describe("upsertRestockRequest", () => {
  it("replaces quantity and latest nonempty note on a requested duplicate", () => {
    const result = upsertRestockRequest([request("requested", { note: "old" })], stockPoint, {
      quantity: 9, urgency: "low", note: "latest"
    });
    expect(result.merged).toBe(true);
    expect(result.request.quantity).toBe(9);
    expect(result.request.note).toBe("latest");
    expect(result.requests).toHaveLength(1);
  });

  it("preserves the prior note when the latest note is empty", () => {
    const result = upsertRestockRequest([request("requested", { note: "keep me" })], stockPoint, {
      quantity: 2, urgency: "normal", note: "   "
    });
    expect(result.request.note).toBe("keep me");
  });

  it.each(["approved", "ordered"] as const)("creates a new request beside a %s request", (status) => {
    const result = upsertRestockRequest([request(status)], stockPoint, {
      quantity: 3, urgency: "normal"
    });
    expect(result.merged).toBe(false);
    expect(result.requests).toHaveLength(2);
    expect(result.request.status).toBe("requested");
  });

  it("keeps submitted quantities inside the 1-99 form invariant when replacing", () => {
    const result = upsertRestockRequest([request("requested", { quantity: 99 })], stockPoint, {
      quantity: 99, urgency: "out"
    });
    expect(result.request.quantity).toBe(99);
  });
});
