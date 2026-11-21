import { describe, expect, it } from "vitest";
import { reconcileRequestStores } from "../lib/demo-storage";
import type { RestockRequest } from "../lib/domain";

function request(id:string,updatedAt:string,status:RestockRequest["status"]="requested"):RestockRequest {
  return {
    id,stockPointId:`sp-${id}`,itemName:`Item ${id}`,locationName:"Hotel",
    areaName:"Closet",quantity:1,unit:"case",urgency:"normal",status,
    createdAt:"2026-11-20T08:00:00.000Z",updatedAt
  };
}

describe("request store reconciliation",()=>{
  it("retains a scan submitted while the dashboard was closed",()=>{
    const dashboard=[request("existing","2026-11-20T08:05:00.000Z","approved")];
    const scanStore=[
      request("existing","2026-11-20T08:00:00.000Z"),
      request("new-scan","2026-11-20T09:00:00.000Z")
    ];
    const merged=reconcileRequestStores(
      JSON.stringify(dashboard),
      JSON.stringify(scanStore),
      []
    );
    expect(merged.map(item=>item.id)).toContain("new-scan");
    expect(merged.find(item=>item.id==="existing")?.status).toBe("approved");
  });

  it("chooses the newest copy of the same request",()=>{
    const merged=reconcileRequestStores(
      JSON.stringify([request("same","2026-11-20T08:00:00.000Z")]),
      JSON.stringify([request("same","2026-11-20T09:00:00.000Z","approved")]),
      []
    );
    expect(merged).toHaveLength(1);
    expect(merged[0].status).toBe("approved");
  });

  it("falls back only when neither store is valid",()=>{
    const fallback=[request("seed","2026-11-20T08:00:00.000Z")];
    expect(reconcileRequestStores("{","bad",fallback)).toBe(fallback);
    expect(reconcileRequestStores("[]",null,fallback)).toEqual([]);
  });
});
