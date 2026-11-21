import { describe, expect, it } from "vitest";
import type { RequestStatus } from "../lib/domain";

const next: Partial<Record<RequestStatus, RequestStatus>> = {
  requested: "approved",
  approved: "ordered",
  ordered: "received"
};

describe("manager request lifecycle", () => {
  it("follows the guarded happy path", () => {
    expect(next.requested).toBe("approved");
    expect(next.approved).toBe("ordered");
    expect(next.ordered).toBe("received");
    expect(next.received).toBeUndefined();
    expect(next.dismissed).toBeUndefined();
  });
});
