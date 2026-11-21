"use client";

import {
  AlertTriangle,
  ArrowRight,
  Box,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleUserRound,
  Clock3,
  Filter,
  LayoutDashboard,
  MapPin,
  Menu,
  PackageCheck,
  PackageOpen,
  Printer,
  QrCode,
  RotateCcw,
  Search,
  Settings,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  X
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useMemo, useState } from "react";
import type { RequestStatus, RestockRequest, Urgency } from "@/lib/domain";
import { canTransition, transitionRequest } from "@/lib/workflow";
import {
  DASH_EVENT_KEY,
  DASH_STORAGE_KEY,
  LEGACY_SCAN_STORAGE_KEY,
  parseEventMap,
  parseRequests,
  type DemoRequestEvent
} from "@/lib/demo-storage";

const seedRequests: RestockRequest[] = [
  { id:"RS-1048", stockPointId:"sp-3", itemName:"55 gal trash bags", locationName:"The Juniper Hotel", areaName:"Kitchen storage", supplierName:"CleanSource", quantity:3, unit:"boxes", urgency:"out", note:"Last box opened this morning.", status:"requested", createdAt:"2026-11-20T08:42:00-08:00", updatedAt:"2026-11-20T08:42:00-08:00" },
  { id:"RS-1047", stockPointId:"sp-2", itemName:"Hand soap", locationName:"The Juniper Hotel", areaName:"Floor 2 housekeeping", supplierName:"GuestSupply Co.", quantity:6, unit:"jugs", urgency:"low", status:"approved", createdAt:"2026-11-20T07:18:00-08:00", updatedAt:"2026-11-20T08:10:00-08:00" },
  { id:"RS-1046", stockPointId:"sp-4", itemName:"Printer paper", locationName:"Juniper HQ", areaName:"Copy room", supplierName:"OfficeHub", quantity:5, unit:"cases", urgency:"normal", status:"ordered", createdAt:"2026-11-19T15:02:00-08:00", updatedAt:"2026-11-20T06:55:00-08:00" },
  { id:"RS-1045", stockPointId:"sp-1", itemName:"Paper towels", locationName:"The Juniper Hotel", areaName:"Lobby supply closet", supplierName:"GuestSupply Co.", quantity:4, unit:"cases", urgency:"normal", status:"received", createdAt:"2026-11-18T10:15:00-08:00", updatedAt:"2026-11-19T13:20:00-08:00" }
];

const inventory = [
  { name:"Paper towels", sku:"PT-ROLL-12", area:"Lobby supply closet", supplier:"GuestSupply Co.", reorder:"4 cases", token:"paper-towels-lobby" },
  { name:"Hand soap", sku:"SOAP-4L", area:"Floor 2 housekeeping", supplier:"GuestSupply Co.", reorder:"6 jugs", token:"hand-soap-floor-2" },
  { name:"55 gal trash bags", sku:"TB-55-40", area:"Kitchen storage", supplier:"CleanSource", reorder:"3 boxes", token:"trash-bags-kitchen" },
  { name:"Printer paper", sku:"PP-10R", area:"Copy room", supplier:"OfficeHub", reorder:"5 cases", token:"printer-paper-office" }
];

type View = "overview" | "requests" | "inventory" | "locations" | "suppliers" | "labels";
const nav = [
  { id:"overview" as View, label:"Overview", icon:LayoutDashboard },
  { id:"requests" as View, label:"Requests", icon:PackageOpen },
  { id:"inventory" as View, label:"Inventory", icon:Box },
  { id:"locations" as View, label:"Locations", icon:MapPin },
  { id:"suppliers" as View, label:"Suppliers", icon:Truck },
  { id:"labels" as View, label:"QR labels", icon:QrCode }
];

const statusMeta: Record<RequestStatus,{label:string;classes:string}> = {
  requested:{label:"New",classes:"bg-blue-50 text-blue-700 ring-blue-200"},
  approved:{label:"Approved",classes:"bg-amber-50 text-amber-800 ring-amber-200"},
  ordered:{label:"Ordered",classes:"bg-violet-50 text-violet-700 ring-violet-200"},
  received:{label:"Received",classes:"bg-emerald-50 text-emerald-700 ring-emerald-200"},
  dismissed:{label:"Dismissed",classes:"bg-slate-100 text-slate-600 ring-slate-200"}
};
const urgencyMeta: Record<Urgency,{label:string;classes:string}> = {
  normal:{label:"Normal",classes:"text-slate-500"},
  low:{label:"Running low",classes:"text-amber-700"},
  out:{label:"Out now",classes:"text-red-700"}
};
const nextStatus: Partial<Record<RequestStatus,RequestStatus>> = {
  requested:"approved", approved:"ordered", ordered:"received"
};

const seedEvents:Record<string,DemoRequestEvent[]> = Object.fromEntries(seedRequests.map(request=>[
  request.id,
  [{id:`evt-${request.id}-created`,requestId:request.id,status:"requested",label:"Request submitted",at:request.createdAt}]
]));

function relativeTime(value:string) {
  const minutes = Math.max(1,Math.round((new Date("2026-11-20T10:00:00-08:00").getTime()-new Date(value).getTime())/60000));
  if(minutes<60) return `${minutes}m ago`;
  const hours=Math.round(minutes/60);
  if(hours<24) return `${hours}h ago`;
  return `${Math.round(hours/24)}d ago`;
}

function StatusBadge({status}:{status:RequestStatus}) {
  const meta=statusMeta[status];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${meta.classes}`}>{meta.label}</span>;
}

export default function Dashboard() {
  const [view,setView]=useState<View>("overview");
  const [requests,setRequests]=useState<RestockRequest[]>(seedRequests);
  const [query,setQuery]=useState("");
  const [status,setStatus]=useState<"all"|RequestStatus>("all");
  const [selected,setSelected]=useState<RestockRequest|null>(seedRequests[0]);
  const [menuOpen,setMenuOpen]=useState(false);
  const [events,setEvents]=useState<Record<string,DemoRequestEvent[]>>(seedEvents);
  const [ready,setReady]=useState(false);

  useEffect(()=>{
    const loadRequests=(preferLegacy=false)=>{
      const first=preferLegacy?LEGACY_SCAN_STORAGE_KEY:DASH_STORAGE_KEY;
      const second=preferLegacy?DASH_STORAGE_KEY:LEGACY_SCAN_STORAGE_KEY;
      const raw=localStorage.getItem(first) ?? localStorage.getItem(second);
      setRequests(parseRequests(raw,seedRequests));
    };
    loadRequests();
    setEvents({...seedEvents,...parseEventMap(localStorage.getItem(DASH_EVENT_KEY))});
    const onStorage=(event:StorageEvent)=>{
      if(event.key===DASH_STORAGE_KEY) loadRequests();
      if(event.key===LEGACY_SCAN_STORAGE_KEY) loadRequests(true);
      if(event.key===DASH_EVENT_KEY) setEvents({...seedEvents,...parseEventMap(event.newValue)});
    };
    const onScan=()=>loadRequests(true);
    window.addEventListener("storage",onStorage);
    window.addEventListener("scanstock:requests",onScan);
    setReady(true);
    return ()=>{
      window.removeEventListener("storage",onStorage);
      window.removeEventListener("scanstock:requests",onScan);
    };
  },[]);

  useEffect(()=>{
    if(!ready) return;
    const serialized=JSON.stringify(requests);
    localStorage.setItem(DASH_STORAGE_KEY,serialized);
    localStorage.setItem(LEGACY_SCAN_STORAGE_KEY,serialized);
  },[requests,ready]);

  useEffect(()=>{
    if(ready) localStorage.setItem(DASH_EVENT_KEY,JSON.stringify(events));
  },[events,ready]);

  const filtered=useMemo(()=>requests.filter(request=>{
    const text=`${request.itemName} ${request.locationName} ${request.areaName} ${request.supplierName??""}`.toLowerCase();
    return text.includes(query.toLowerCase())&&(status==="all"||request.status===status);
  }),[requests,query,status]);

  const open=requests.filter(r=>["requested","approved","ordered"].includes(r.status));
  const urgent=open.filter(r=>r.urgency==="out");
  const ordered=requests.filter(r=>r.status==="ordered");
  const completed=requests.filter(r=>r.status==="received");

  function transition(request:RestockRequest,target?:RequestStatus) {
    const next=target??nextStatus[request.status];
    if(!next || !canTransition(request.status,next)) return;
    const at=new Date().toISOString();
    const updated=transitionRequest(request,next,at);
    const event:DemoRequestEvent={
      id:`evt-${request.id}-${at}`,
      requestId:request.id,
      status:next,
      label:next==="dismissed"?"Request dismissed":`Marked ${statusMeta[next].label.toLowerCase()}`,
      at
    };
    setRequests(list=>list.map(item=>item.id===request.id?updated:item));
    setEvents(map=>({...map,[request.id]:[...(map[request.id]??seedEvents[request.id]??[]),event]}));
    setSelected(updated);
  }

  function resetDemo(){
    setRequests(seedRequests);
    setEvents(seedEvents);
    setSelected(seedRequests[0]);
    localStorage.removeItem(DASH_STORAGE_KEY);
    localStorage.removeItem(LEGACY_SCAN_STORAGE_KEY);
    localStorage.removeItem(DASH_EVENT_KEY);
  }

  return <div className="min-h-screen bg-[#f5f6f2] text-[#17201b]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-[#dfe4de] bg-[#17362b] text-white lg:flex lg:flex-col">
      <div className="flex h-20 items-center gap-3 px-6">
        <span className="grid size-9 place-items-center rounded-xl bg-[#d8f265] text-[#17362b]"><QrCode size={19}/></span>
        <span className="text-lg font-extrabold tracking-tight">ScanStock</span>
      </div>
      <div className="mx-4 mb-6 rounded-xl border border-white/10 bg-white/5 p-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-white/10 text-[#d8f265]"><Building2 size={18}/></span>
          <div className="min-w-0"><p className="truncate text-sm font-bold">The Juniper Hotel</p><p className="text-xs text-white/55">2 properties</p></div>
          <ChevronDown className="ml-auto text-white/40" size={16}/>
        </div>
      </div>
      <nav className="space-y-1 px-3" aria-label="Manager navigation">
        {nav.map(item=><button key={item.id} onClick={()=>setView(item.id)} aria-current={view===item.id?"page":undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition ${view===item.id?"bg-white text-[#17362b] shadow-sm":"text-white/65 hover:bg-white/10 hover:text-white"}`}>
          <item.icon size={18}/>{item.label}
          {item.id==="requests"&&open.length>0&&<span className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-extrabold ${view===item.id?"bg-[#e4f4eb] text-[#087a55]":"bg-[#d8f265] text-[#17362b]"}`}>{open.length}</span>}
        </button>)}
      </nav>
      <div className="mt-auto border-t border-white/10 p-4">
        <button className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white/10"><span className="grid size-9 place-items-center rounded-full bg-[#d8f265] text-sm font-extrabold text-[#17362b]">AJ</span><span><b className="block text-sm">Anchit Jain</b><span className="text-xs text-white/50">Administrator</span></span><Settings className="ml-auto text-white/40" size={16}/></button>
      </div>
    </aside>

    <div className="lg:pl-[248px]">
      <header className="sticky top-0 z-20 flex h-16 items-center border-b border-[#dfe4de] bg-[#f5f6f2]/95 px-4 backdrop-blur md:px-7 lg:h-20">
        <button onClick={()=>setMenuOpen(true)} className="mr-3 grid size-10 place-items-center rounded-xl border border-[#dfe4de] bg-white lg:hidden" aria-label="Open navigation"><Menu size={20}/></button>
        <div><p className="text-xs font-bold uppercase tracking-[.14em] text-[#77837b]">The Juniper Hotel</p><h1 className="text-lg font-extrabold capitalize tracking-tight md:text-xl">{view}</h1></div>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-[#dfe4de] bg-white px-3 py-2 text-xs font-bold text-[#5e6c64] sm:flex"><span className="size-2 rounded-full bg-emerald-500"/>Demo workspace</span>
          <button onClick={resetDemo} className="grid size-10 place-items-center rounded-xl border border-[#dfe4de] bg-white text-[#5e6c64]" aria-label="Reset demo"><RotateCcw size={17}/></button>
          <span className="grid size-10 place-items-center rounded-full bg-[#17362b] text-sm font-extrabold text-white">AJ</span>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-4 pb-28 pt-6 md:px-7 md:pt-8 lg:pb-10">
        {view==="overview"&&<Overview requests={requests} open={open.length} urgent={urgent.length} ordered={ordered.length} completed={completed.length} onOpenRequest={request=>{setSelected(request);setView("requests")}} onViewAll={()=>setView("requests")}/>}
        {view==="requests"&&<RequestsView requests={filtered} query={query} setQuery={setQuery} status={status} setStatus={setStatus} selected={selected} setSelected={setSelected} events={events} transition={transition}/>} 
        {view==="inventory"&&<InventoryView/>}
        {view==="locations"&&<LocationsView/>}
        {view==="suppliers"&&<SuppliersView requests={requests}/>}
        {view==="labels"&&<LabelsView/>}
      </main>
    </div>

    {menuOpen&&<div className="fixed inset-0 z-50 lg:hidden"><button className="absolute inset-0 bg-black/35" onClick={()=>setMenuOpen(false)} aria-label="Close navigation"/><div className="relative h-full w-[86%] max-w-xs bg-[#17362b] p-4 text-white shadow-2xl"><div className="mb-6 flex items-center justify-between"><div className="flex items-center gap-3 font-extrabold"><span className="grid size-9 place-items-center rounded-xl bg-[#d8f265] text-[#17362b]"><QrCode size={19}/></span>ScanStock</div><button onClick={()=>setMenuOpen(false)} className="grid size-10 place-items-center" aria-label="Close"><X/></button></div>{nav.map(item=><button key={item.id} onClick={()=>{setView(item.id);setMenuOpen(false)}} className={`mb-1 flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-sm font-bold ${view===item.id?"bg-white text-[#17362b]":"text-white/70"}`}><item.icon size={19}/>{item.label}</button>)}</div></div>}

    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-[#dfe4de] bg-white px-1 pb-[max(6px,env(safe-area-inset-bottom))] pt-1 shadow-[0_-8px_30px_rgba(20,45,35,.08)] lg:hidden" aria-label="Mobile navigation">
      {nav.slice(0,4).map(item=><button key={item.id} onClick={()=>setView(item.id)} className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-bold ${view===item.id?"text-[#087a55]":"text-[#7a867e]"}`}><item.icon size={19}/>{item.label}</button>)}
    </nav>
  </div>;
}

function Overview({requests,open,urgent,ordered,completed,onOpenRequest,onViewAll}:{requests:RestockRequest[];open:number;urgent:number;ordered:number;completed:number;onOpenRequest:(r:RestockRequest)=>void;onViewAll:()=>void}) {
  const kpis=[
    {label:"Open requests",value:open,detail:"Across 2 properties",icon:PackageOpen,tone:"bg-[#e7f3ed] text-[#087a55]"},
    {label:"Out of stock",value:urgent,detail:"Needs attention",icon:AlertTriangle,tone:"bg-red-50 text-red-600"},
    {label:"On order",value:ordered,detail:"Awaiting delivery",icon:ShoppingCart,tone:"bg-violet-50 text-violet-600"},
    {label:"Received",value:completed,detail:"This week",icon:PackageCheck,tone:"bg-blue-50 text-blue-600"}
  ];
  return <div>
    <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="mb-1 text-sm font-semibold text-[#77837b]">Friday, November 20</p><h2 className="text-3xl font-extrabold tracking-[-.035em] md:text-4xl">Good morning, Anchit.</h2><p className="mt-2 text-[#66736b]">Here is what needs your attention today.</p></div><button onClick={onViewAll} className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl bg-[#087a55] px-4 text-sm font-bold text-white shadow-sm">Review requests <ArrowRight size={17}/></button></div>
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{kpis.map(k=><article key={k.label} className="rounded-2xl border border-[#dfe4de] bg-white p-4 shadow-[0_1px_2px_rgba(20,40,30,.03)] md:p-5"><div className={`mb-4 grid size-10 place-items-center rounded-xl ${k.tone}`}><k.icon size={20}/></div><p className="text-3xl font-extrabold tracking-tight">{k.value}</p><p className="mt-1 text-sm font-bold">{k.label}</p><p className="mt-1 text-xs text-[#849087]">{k.detail}</p></article>)}</div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_.85fr]">
      <section className="overflow-hidden rounded-2xl border border-[#dfe4de] bg-white"><div className="flex items-center justify-between border-b border-[#e5e9e5] p-5"><div><h3 className="font-extrabold">Needs attention</h3><p className="mt-1 text-xs text-[#849087]">Newest and most urgent first</p></div><button onClick={onViewAll} className="text-sm font-bold text-[#087a55]">View all</button></div><div>{requests.filter(r=>["requested","approved","ordered"].includes(r.status)).slice(0,4).map(r=><button key={r.id} onClick={()=>onOpenRequest(r)} className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-[#edf0ed] p-4 text-left last:border-0 hover:bg-[#fafbf9]"><span className={`grid size-10 place-items-center rounded-xl ${r.urgency==="out"?"bg-red-50 text-red-600":"bg-[#eef4f0] text-[#087a55]"}`}><Box size={19}/></span><span className="min-w-0"><b className="block truncate text-sm">{r.itemName}</b><span className="mt-1 block truncate text-xs text-[#7b877f]">{r.areaName} · {r.quantity} {r.unit}</span></span><span className="text-right"><StatusBadge status={r.status}/><span className="mt-1 block text-[11px] text-[#8a958e]">{relativeTime(r.createdAt)}</span></span></button>)}</div></section>
      <section className="rounded-2xl border border-[#dfe4de] bg-[#17362b] p-5 text-white"><div className="mb-6 flex items-center justify-between"><div><h3 className="font-extrabold">Ordering pulse</h3><p className="mt-1 text-xs text-white/55">This week</p></div><Sparkles className="text-[#d8f265]" size={20}/></div><div className="space-y-5"><Progress label="GuestSupply Co." value={68} count="2 requests"/><Progress label="CleanSource" value={42} count="1 request"/><Progress label="OfficeHub" value={26} count="1 ordered"/></div><div className="mt-7 rounded-xl bg-white/8 p-4"><p className="text-3xl font-extrabold">4.2h</p><p className="mt-1 text-xs text-white/55">Average scan-to-order time</p></div></section>
    </div>
  </div>;
}

function Progress({label,value,count}:{label:string;value:number;count:string}){return <div><div className="mb-2 flex justify-between text-xs"><b>{label}</b><span className="text-white/50">{count}</span></div><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#d8f265]" style={{width:`${value}%`}}/></div></div>}

function RequestsView({requests,query,setQuery,status,setStatus,selected,setSelected,events,transition}:{requests:RestockRequest[];query:string;setQuery:(v:string)=>void;status:"all"|RequestStatus;setStatus:(v:"all"|RequestStatus)=>void;selected:RestockRequest|null;setSelected:(r:RestockRequest|null)=>void;events:Record<string,DemoRequestEvent[]>;transition:(r:RestockRequest,target?:RequestStatus)=>void}) {
  return <div>
    <div className="mb-6"><h2 className="text-3xl font-extrabold tracking-tight">Restock inbox</h2><p className="mt-1 text-[#66736b]">Review every scan before you place an order.</p></div>
    <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#dfe4de] bg-white p-3 md:flex-row md:items-center">
      <label className="relative flex-1"><span className="sr-only">Search requests</span><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a958e]" size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search item, location, or supplier" className="h-11 w-full rounded-xl border border-[#dfe4de] bg-[#f8f9f6] pl-10 pr-3 text-sm outline-none focus:border-[#087a55]"/></label>
      <div className="flex gap-2 overflow-x-auto">{(["all","requested","approved","ordered","received"] as const).map(value=><button key={value} onClick={()=>setStatus(value)} aria-pressed={status===value} className={`h-10 whitespace-nowrap rounded-xl px-3 text-xs font-bold capitalize ${status===value?"bg-[#17362b] text-white":"bg-[#f2f4f0] text-[#66736b]"}`}>{value==="all"?"All requests":statusMeta[value].label}</button>)}</div>
      <span className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[#dfe4de] bg-[#f7f8f5] px-3 text-xs font-bold text-[#7a867e]" title="Additional filters are disabled in this demo"><Filter size={15}/>Demo filters</span>
    </div>
    <div className="grid gap-5 xl:grid-cols-[1fr_390px]">
      <section className="overflow-hidden rounded-2xl border border-[#dfe4de] bg-white">
        <div className="hidden grid-cols-[1.5fr_1fr_.7fr_.7fr_auto] gap-4 border-b border-[#e7ebe7] bg-[#fafbf9] px-5 py-3 text-[11px] font-extrabold uppercase tracking-[.1em] text-[#8a958e] md:grid"><span>Item</span><span>Location</span><span>Status</span><span>Reported</span><span className="w-5"/></div>
        {requests.length===0?<div className="grid min-h-72 place-items-center p-8 text-center"><div><CheckCircle2 className="mx-auto mb-3 text-[#087a55]" size={30}/><h3 className="font-extrabold">Inbox clear</h3><p className="mt-1 text-sm text-[#7b877f]">No requests match these filters.</p></div></div>:requests.map(r=><button key={r.id} onClick={()=>setSelected(r)} className={`grid w-full grid-cols-[1fr_auto] gap-3 border-b border-[#edf0ed] p-4 text-left last:border-0 hover:bg-[#fafbf9] md:grid-cols-[1.5fr_1fr_.7fr_.7fr_auto] md:items-center md:px-5 ${selected?.id===r.id?"bg-[#f2f8f4]":""}`}>
          <span className="flex min-w-0 items-center gap-3"><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${r.urgency==="out"?"bg-red-50 text-red-600":"bg-[#edf5f0] text-[#087a55]"}`}><Box size={18}/></span><span className="min-w-0"><b className="block truncate text-sm">{r.itemName}</b><span className={`mt-1 block text-xs font-semibold ${urgencyMeta[r.urgency].classes}`}>{urgencyMeta[r.urgency].label} · {r.quantity} {r.unit}</span></span></span>
          <span className="hidden min-w-0 md:block"><b className="block truncate text-sm font-semibold">{r.areaName}</b><span className="mt-1 block truncate text-xs text-[#8a958e]">{r.locationName}</span></span>
          <span><StatusBadge status={r.status}/></span>
          <span className="hidden text-xs text-[#758179] md:block">{relativeTime(r.createdAt)}</span>
          <ArrowRight className="hidden text-[#9ba59f] md:block" size={16}/>
        </button>)}
      </section>
      <RequestDetail request={selected} events={selected?events[selected.id]??[]:[]} transition={transition} onClose={()=>setSelected(null)}/>
    </div>
  </div>;
}

function RequestDetail({request,events,transition,onClose}:{request:RestockRequest|null;events:DemoRequestEvent[];transition:(r:RestockRequest,target?:RequestStatus)=>void;onClose:()=>void}) {
  if(!request)return <aside className="hidden min-h-96 place-items-center rounded-2xl border border-dashed border-[#cfd7d1] p-8 text-center xl:grid"><div><PackageOpen className="mx-auto mb-3 text-[#9aa59e]"/><p className="text-sm font-bold">Select a request</p><p className="mt-1 text-xs text-[#8a958e]">Details and actions appear here.</p></div></aside>;
  const next=nextStatus[request.status];
  return <aside className="fixed inset-x-3 bottom-3 top-20 z-40 overflow-y-auto rounded-2xl border border-[#dfe4de] bg-white p-5 shadow-2xl xl:sticky xl:top-24 xl:block xl:max-h-[calc(100vh-120px)] xl:shadow-sm">
    <div className="mb-6 flex items-start justify-between"><div><p className="text-xs font-extrabold uppercase tracking-[.12em] text-[#8a958e]">{request.id}</p><h3 className="mt-1 text-xl font-extrabold">{request.itemName}</h3></div><button onClick={onClose} className="grid size-9 place-items-center rounded-xl bg-[#f2f4f0]" aria-label="Close request details"><X size={17}/></button></div>
    <div className="mb-5 flex items-center justify-between rounded-xl bg-[#f5f7f3] p-4"><div><p className="text-xs text-[#7d8981]">Requested quantity</p><p className="mt-1 text-2xl font-extrabold">{request.quantity} <span className="text-sm font-semibold text-[#66736b]">{request.unit}</span></p></div><StatusBadge status={request.status}/></div>
    <dl className="space-y-4 text-sm"><div className="flex gap-3"><MapPin className="mt-0.5 text-[#087a55]" size={17}/><div><dt className="text-xs text-[#859087]">Location</dt><dd className="font-bold">{request.areaName}</dd><dd className="text-xs text-[#78847c]">{request.locationName}</dd></div></div><div className="flex gap-3"><Truck className="mt-0.5 text-[#087a55]" size={17}/><div><dt className="text-xs text-[#859087]">Preferred supplier</dt><dd className="font-bold">{request.supplierName??"Not assigned"}</dd></div></div><div className="flex gap-3"><Clock3 className="mt-0.5 text-[#087a55]" size={17}/><div><dt className="text-xs text-[#859087]">Reported</dt><dd className="font-bold">{relativeTime(request.createdAt)}</dd></div></div></dl>
    {request.note&&<div className="mt-5 rounded-xl border border-[#e2e7e2] p-4"><p className="text-xs font-bold text-[#7c8880]">Staff note</p><p className="mt-1 text-sm leading-6">{request.note}</p></div>}
    <div className="mt-6"><p className="mb-3 text-xs font-extrabold uppercase tracking-[.11em] text-[#89948d]">Activity</p><div className="relative space-y-4 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-[#dfe4de]">{events.map((event,index)=><Timeline key={event.id} label={event.label} time={relativeTime(event.at)} active={index===events.length-1}/>)}<Timeline label={next?`Next: ${statusMeta[next].label}`:"Workflow complete"} time={next?"Awaiting manager action":"No further action"}/></div></div>
    <div className="sticky bottom-0 mt-7 border-t border-[#e4e8e4] bg-white pt-4">{next?<button onClick={()=>transition(request)} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#087a55] text-sm font-extrabold text-white">{next==="approved"?"Approve request":next==="ordered"?"Record as ordered":"Mark received"}<ArrowRight size={17}/></button>:request.status==="received"?<div className="flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-50 text-sm font-bold text-emerald-700"><CheckCircle2 size={18}/>Restock complete</div>:null}{["requested","approved"].includes(request.status)&&<button onClick={()=>transition(request,"dismissed")} className="mt-2 h-10 w-full text-xs font-bold text-[#7a867e]">Dismiss request</button>}</div>
  </aside>;
}

function Timeline({label,time,active=false}:{label:string;time:string;active?:boolean}){return <div className="relative z-10 flex gap-3"><span className={`mt-1.5 size-4 rounded-full border-[3px] border-white ${active?"bg-[#087a55] ring-1 ring-[#087a55]":"bg-[#d8ded9]"}`}/><div><p className="text-sm font-bold">{label}</p><p className="text-xs text-[#8a958e]">{time}</p></div></div>}

function InventoryView(){return <GenericPage title="Inventory" subtitle="Every supply point and its reorder rule." action="Add item"><div className="overflow-hidden rounded-2xl border border-[#dfe4de] bg-white">{inventory.map(item=><div key={item.sku} className="grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-[#edf0ed] p-4 last:border-0 md:grid-cols-[auto_1.3fr_1fr_1fr_auto]"><span className="grid size-11 place-items-center rounded-xl bg-[#edf5f0] text-[#087a55]"><Box size={19}/></span><span><b className="block text-sm">{item.name}</b><span className="text-xs text-[#87928a]">{item.sku}</span></span><span className="hidden text-sm md:block"><b className="block text-xs text-[#8a958e]">Stock point</b>{item.area}</span><span className="hidden text-sm md:block"><b className="block text-xs text-[#8a958e]">Supplier</b>{item.supplier}</span><span className="text-right text-sm font-bold">{item.reorder}<span className="block text-[11px] font-normal text-[#8a958e]">reorder</span></span></div>)}</div></GenericPage>}

function LocationsView(){const locations=[{name:"The Juniper Hotel",address:"121 Pine Street · San Francisco",areas:3,items:18,open:3},{name:"Juniper HQ",address:"88 Market Street · San Francisco",areas:2,items:7,open:1}];return <GenericPage title="Locations" subtitle="Properties and the supply areas inside them." action="Add location"><div className="grid gap-4 md:grid-cols-2">{locations.map(l=><article key={l.name} className="rounded-2xl border border-[#dfe4de] bg-white p-5"><div className="mb-5 flex items-start justify-between"><span className="grid size-12 place-items-center rounded-xl bg-[#17362b] text-[#d8f265]"><Building2 size={22}/></span><span className="rounded-full bg-[#edf5f0] px-2.5 py-1 text-xs font-bold text-[#087a55]">{l.open} open</span></div><h3 className="text-lg font-extrabold">{l.name}</h3><p className="mt-1 text-sm text-[#77837b]">{l.address}</p><div className="mt-5 grid grid-cols-2 border-t border-[#e7ebe7] pt-4"><div><b className="text-xl">{l.areas}</b><p className="text-xs text-[#8a958e]">Supply areas</p></div><div><b className="text-xl">{l.items}</b><p className="text-xs text-[#8a958e]">Labeled items</p></div></div></article>)}</div></GenericPage>}

function SuppliersView({requests}:{requests:RestockRequest[]}){const suppliers=["GuestSupply Co.","CleanSource","OfficeHub"];return <GenericPage title="Suppliers" subtitle="Requests grouped by the vendors you already use." action="Add supplier"><div className="grid gap-4 lg:grid-cols-3">{suppliers.map(name=>{const related=requests.filter(r=>r.supplierName===name&&["requested","approved","ordered"].includes(r.status));return <article key={name} className="rounded-2xl border border-[#dfe4de] bg-white p-5"><span className="mb-5 grid size-11 place-items-center rounded-xl bg-[#edf5f0] text-[#087a55]"><Store size={20}/></span><h3 className="font-extrabold">{name}</h3><p className="mt-1 text-xs text-[#849087]">Preferred supplier · {related.length} active</p><div className="mt-5 space-y-2">{related.length?related.map(r=><div key={r.id} className="flex justify-between rounded-xl bg-[#f6f7f4] p-3 text-sm"><span>{r.itemName}</span><b>{r.quantity} {r.unit}</b></div>):<p className="rounded-xl bg-[#f6f7f4] p-3 text-sm text-[#7d8981]">No pending requests</p>}</div></article>})}</div></GenericPage>}

function LabelsView(){const [selected,setSelected]=useState(0);const [origin,setOrigin]=useState("");useEffect(()=>setOrigin(window.location.origin),[]);const item=inventory[selected];const encodedUrl=origin?`${origin}/scan/${encodeURIComponent(item.token)}`:"";const print=()=>window.print();return <GenericPage title="QR labels" subtitle="Print a label for every shelf, closet, or bin." action="Print selected" onAction={print}><div className="grid gap-6 xl:grid-cols-[1fr_400px]"><section className="overflow-hidden rounded-2xl border border-[#dfe4de] bg-white"><div className="border-b border-[#e8ece8] p-4 text-sm font-bold">Select a stock point</div>{inventory.map((entry,index)=><button key={entry.sku} onClick={()=>setSelected(index)} className={`flex w-full items-center gap-3 border-b border-[#edf0ed] p-4 text-left last:border-0 ${selected===index?"bg-[#f0f7f3]":""}`}><span className={`grid size-5 place-items-center rounded-full border ${selected===index?"border-[#087a55] bg-[#087a55] text-white":"border-[#cbd3cd]"}`}>{selected===index&&<Check size={13}/>}</span><span><b className="block text-sm">{entry.name}</b><span className="text-xs text-[#849087]">{entry.area}</span></span></button>)}</section><aside><div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold">Label preview</p><button onClick={print} className="flex items-center gap-2 text-xs font-bold text-[#087a55]"><Printer size={15}/>Print</button></div><div id="print-label" className="rounded-2xl border-2 border-[#17201b] bg-white p-6 text-center shadow-sm"><div className="mb-5 flex items-center justify-center gap-2 font-extrabold"><span className="grid size-7 place-items-center rounded-lg bg-[#087a55] text-white"><QrCode size={15}/></span>ScanStock</div>{encodedUrl?<QRCodeSVG value={encodedUrl} size={190} level="M" marginSize={1} className="mx-auto"/>:<div className="mx-auto size-[190px] animate-pulse rounded-xl bg-slate-100" aria-label="Preparing QR code"/>}<h3 className="mt-5 text-xl font-extrabold">{item.name}</h3><p className="mt-1 text-sm text-[#66736b]">{item.area}</p><div className="my-4 border-t border-dashed border-[#bfc8c1]"/><p className="text-sm font-bold">Running low? Scan to request more.</p><p className="mt-2 break-all text-[9px] text-[#8a958e]">{encodedUrl||"Preparing secure label URL…"}</p><p className="mt-1 text-[10px] text-[#8a958e]">{item.sku} · The Juniper Hotel</p></div><p className="mt-3 text-center text-xs text-[#7d8981]">US Letter · High contrast · Selected label only</p></aside></div><style jsx global>{`@media print{body *{visibility:hidden!important}#print-label,#print-label *{visibility:visible!important}#print-label{position:absolute!important;left:50%!important;top:24px!important;transform:translateX(-50%)!important;width:360px!important;box-shadow:none!important;background:#fff!important}}`}</style></GenericPage>}

function GenericPage({title,subtitle,action,onAction,children}:{title:string;subtitle:string;action:string;onAction?:()=>void;children:React.ReactNode}){return <div><div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><h2 className="text-3xl font-extrabold tracking-tight">{title}</h2><p className="mt-1 text-[#66736b]">{subtitle}</p></div>{onAction?<button onClick={onAction} className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl bg-[#087a55] px-4 text-sm font-bold text-white">{action}<Printer size={16}/></button>:<span className="inline-flex h-10 items-center gap-2 self-start rounded-xl border border-[#dfe4de] bg-white px-3 text-xs font-bold text-[#7a867e]" title={`${action} is disabled in this read-only demo`}><CircleUserRound size={15}/>Read-only demo</span>}</div>{children}</div>}
