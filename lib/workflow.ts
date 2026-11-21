import type{RequestStatus,RestockRequest}from"./domain";
export const transitions:Record<RequestStatus,readonly RequestStatus[]>={requested:["approved","dismissed"],approved:["ordered","dismissed"],ordered:["received"],received:[],dismissed:[]};
export function canTransition(from:RequestStatus,to:RequestStatus){return transitions[from].includes(to)}
export function transitionRequest(request:RestockRequest,to:RequestStatus,now=new Date().toISOString()):RestockRequest{if(!canTransition(request.status,to))throw new Error(`Invalid transition: ${request.status} -> ${to}`);return{...request,status:to,updatedAt:now}}
export function mergeOpenRequest(existing:RestockRequest|undefined,quantity:number,now=new Date().toISOString()){if(!existing||["received","dismissed"].includes(existing.status))return undefined;return{...existing,quantity:Math.max(existing.quantity,quantity),updatedAt:now}}
