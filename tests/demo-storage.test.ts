import { describe, expect, it } from "vitest";
import { parseEventMap, parseRequests } from "../lib/demo-storage";
import type { RestockRequest } from "../lib/domain";

const fallback:RestockRequest[]=[{
  id:"fallback",stockPointId:"sp",itemName:"Soap",locationName:"Hotel",areaName:"Closet",
  quantity:1,unit:"case",urgency:"normal",status:"requested",createdAt:"now",updatedAt:"now"
}];

describe("demo storage parsing",()=>{
  it("falls back for malformed and structurally invalid request data",()=>{
    expect(parseRequests("{",fallback)).toBe(fallback);
    expect(parseRequests(JSON.stringify([{id:"missing-fields"}]),fallback)).toBe(fallback);
  });
  it("accepts valid empty request arrays",()=>{
    expect(parseRequests("[]",fallback)).toEqual([]);
  });
  it("drops malformed event maps",()=>{
    expect(parseEventMap("not-json")).toEqual({});
    expect(parseEventMap(JSON.stringify([]))).toEqual({});
  });
});
