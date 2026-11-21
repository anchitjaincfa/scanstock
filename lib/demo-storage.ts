import type { RequestStatus, RestockRequest } from "./domain";

export const DASH_STORAGE_KEY = "scanstock-demo-requests:v1";
export const LEGACY_SCAN_STORAGE_KEY = "scanstock-demo-requests";
export const DASH_EVENT_KEY = "scanstock-demo-events:v1";

export interface DemoRequestEvent {
  id: string;
  requestId: string;
  status: RequestStatus;
  label: string;
  at: string;
}

const statuses = new Set<RequestStatus>(["requested","approved","ordered","received","dismissed"]);

function isRequest(value: unknown): value is RestockRequest {
  if (!value || typeof value !== "object") return false;
  const request=value as Record<string,unknown>;
  return typeof request.id==="string" &&
    typeof request.stockPointId==="string" &&
    typeof request.itemName==="string" &&
    typeof request.quantity==="number" &&
    typeof request.createdAt==="string" &&
    typeof request.updatedAt==="string" &&
    typeof request.status==="string" &&
    statuses.has(request.status as RequestStatus);
}

export function parseRequests(raw: string | null, fallback: RestockRequest[]): RestockRequest[] {
  if (!raw) return fallback;
  try {
    const parsed:unknown=JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every(isRequest) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function parseOptionalRequests(raw:string|null):RestockRequest[]|null {
  if(raw===null) return null;
  try {
    const parsed:unknown=JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every(isRequest) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Reconciles the dashboard's versioned snapshot with the scan flow's shared store.
 * Entries are merged by request id and the newest updatedAt wins. This prevents a
 * scan made while the dashboard is closed from being overwritten during startup.
 */
export function reconcileRequestStores(
  versionedRaw:string|null,
  sharedRaw:string|null,
  fallback:RestockRequest[]
):RestockRequest[] {
  const versioned=parseOptionalRequests(versionedRaw);
  const shared=parseOptionalRequests(sharedRaw);
  if(versioned===null && shared===null) return fallback;

  const byId=new Map<string,RestockRequest>();
  for(const request of [...(versioned??[]),...(shared??[])]){
    const existing=byId.get(request.id);
    if(!existing || new Date(request.updatedAt).getTime()>=new Date(existing.updatedAt).getTime()){
      byId.set(request.id,request);
    }
  }
  return [...byId.values()].sort((a,b)=>
    new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()
  );
}

export function parseEventMap(raw:string|null):Record<string,DemoRequestEvent[]> {
  if(!raw) return {};
  try {
    const parsed=JSON.parse(raw) as unknown;
    if(!parsed || typeof parsed!=="object" || Array.isArray(parsed)) return {};
    const result:Record<string,DemoRequestEvent[]>={};
    for(const [key,value] of Object.entries(parsed as Record<string,unknown>)){
      if(!Array.isArray(value)) continue;
      result[key]=value.filter((event):event is DemoRequestEvent=>{
        if(!event || typeof event!=="object") return false;
        const item=event as Record<string,unknown>;
        return typeof item.id==="string" && typeof item.requestId==="string" &&
          typeof item.status==="string" && statuses.has(item.status as RequestStatus) &&
          typeof item.label==="string" && typeof item.at==="string";
      });
    }
    return result;
  } catch {
    return {};
  }
}
