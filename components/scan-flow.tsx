"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, CheckCircle2, ChevronDown, Minus, PackageOpen, Plus, RotateCcw, Send, Sparkles } from "lucide-react";
import type { RestockRequest, StockPoint, Urgency } from "@/lib/domain";
import { findOpenRequest, readRequests, upsertRestockRequest, writeRequests } from "@/lib/demo-store";

const urgencyOptions: { value: Urgency; label: string; detail: string }[] = [
  { value: "normal", label: "Running low", detail: "Restock soon" },
  { value: "low", label: "Almost out", detail: "Needs attention" },
  { value: "out", label: "Out now", detail: "Urgent" }
];

export function ScanFlow({ stockPoint }: { stockPoint: StockPoint }) {
  const [quantity, setQuantity] = useState(stockPoint.reorderQuantity);
  const [urgency, setUrgency] = useState<Urgency>("normal");
  const [note, setNote] = useState("");
  const [requests, setRequests] = useState<RestockRequest[]>([]);
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ request: RestockRequest; merged: boolean } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setRequests(readRequests());
    setReady(true);
  }, []);

  const existing = useMemo(() => findOpenRequest(requests, stockPoint.id), [requests, stockPoint.id]);

  function submit() {
    setError("");
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      setError("Choose a quantity between 1 and 99.");
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      try {
        const latestRequests = readRequests();
        const next = upsertRestockRequest(latestRequests, stockPoint, { quantity, urgency, note });
        writeRequests(next.requests);
        setRequests(next.requests);
        setResult({ request: next.request, merged: next.merged });
      } catch {
        setError("We could not save this request. Your choices are still here—please try again.");
      } finally {
        setSubmitting(false);
      }
    }, 420);
  }

  if (result) {
    return (
      <div className="mx-auto max-w-[480px] px-5 py-8">
        <section className="overflow-hidden rounded-3xl border border-[#cfe1d5] bg-white shadow-[0_18px_50px_rgba(23,32,27,.08)]">
          <div className="bg-[#087a55] px-7 py-9 text-white">
            <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><Check size={30} strokeWidth={3} /></div>
            <p className="text-sm font-bold text-white/75">{result.merged ? "Existing request updated" : "Request saved"}</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">You’re all set.</h1>
            <p className="mt-3 leading-6 text-white/80">The operations team can now see this in their restock inbox.</p>
          </div>
          <div className="p-6">
            <div className="rounded-2xl bg-[#f4f6f1] p-5">
              <div className="flex items-start justify-between gap-4">
                <div><p className="font-extrabold">{stockPoint.itemName}</p><p className="mt-1 text-sm text-[#66736b]">{stockPoint.areaName}</p></div>
                <span className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#087a55]">{result.request.id}</span>
              </div>
              <div className="mt-5 flex gap-6 border-t border-[#dbe2dc] pt-4 text-sm"><div><p className="text-[#66736b]">Quantity</p><p className="mt-1 font-bold">{result.request.quantity} {stockPoint.unit}</p></div><div><p className="text-[#66736b]">Status</p><p className="mt-1 flex items-center gap-1.5 font-bold"><span className="h-2 w-2 rounded-full bg-[#087a55]" /> Requested</p></div></div>
            </div>
            {result.merged && <p className="mt-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm leading-5 text-amber-900"><Sparkles className="mt-0.5 shrink-0" size={17} />We replaced the requested quantity with your latest count and kept one open request.</p>}
            <button onClick={() => { setResult(null); setNote(""); }} className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#dbe2dc] bg-white font-bold"><RotateCcw size={17} /> Report again</button>
          </div>
        </section>
        <p className="mt-6 text-center text-xs leading-5 text-[#7d8981]">Demo changes stay in this browser and do not contact a supplier.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[480px] px-5 py-7 pb-32">
      <div className="mb-6">
        <p className="text-sm font-bold text-[#087a55]">{stockPoint.locationName}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-[#66736b]"><PackageOpen size={15} />{stockPoint.areaName}</p>
      </div>
      <section className="rounded-3xl border border-[#dbe2dc] bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#879189]">{stockPoint.category}</p><h1 className="mt-2 text-3xl font-extrabold tracking-[-.04em]">{stockPoint.itemName}</h1>{stockPoint.sku && <p className="mt-2 text-sm text-[#66736b]">SKU {stockPoint.sku}</p>}</div>
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#edf5f0] text-[#087a55]"><PackageOpen size={27} /></div>
        </div>
        {ready && existing && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex gap-3"><AlertCircle className="mt-0.5 shrink-0 text-amber-700" size={19} /><div><p className="font-bold text-amber-950">A request is already open</p><p className="mt-1 text-sm leading-5 text-amber-900/75">{existing.quantity} {existing.unit} are currently marked {existing.status}. {existing.status === "requested" ? "Submitting will replace its quantity with your latest count." : "Submitting will create a new request without changing it."}</p></div></div>
          </div>
        )}
        <div className="mt-7">
          <label className="text-sm font-extrabold">How many {stockPoint.unit}?</label>
          <div className="mt-3 flex items-center justify-between rounded-2xl border border-[#dbe2dc] bg-[#f8faf7] p-2">
            <button aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="grid h-12 w-12 place-items-center rounded-xl border border-[#dbe2dc] bg-white text-[#526158]"><Minus size={20} /></button>
            <div className="text-center"><p aria-live="polite" className="text-2xl font-extrabold tabular-nums">{quantity}</p><p className="text-xs text-[#66736b]">{stockPoint.unit}</p></div>
            <button aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(99, value + 1))} className="grid h-12 w-12 place-items-center rounded-xl bg-[#17201b] text-white"><Plus size={20} /></button>
          </div>
          <p className="mt-2 text-xs text-[#879189]">Usual restock: {stockPoint.reorderQuantity} {stockPoint.unit}</p>
        </div>
        <fieldset className="mt-7">
          <legend className="text-sm font-extrabold">What’s the situation?</legend>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {urgencyOptions.map((option) => <button key={option.value} type="button" aria-pressed={urgency === option.value} onClick={() => setUrgency(option.value)} className={`min-h-20 rounded-xl border p-2 text-left transition ${urgency === option.value ? "border-[#087a55] bg-[#edf7f2] ring-1 ring-[#087a55]" : "border-[#dbe2dc] bg-white"}`}><span className="block text-sm font-extrabold">{option.label}</span><span className="mt-1 block text-[11px] leading-4 text-[#66736b]">{option.detail}</span></button>)}
          </div>
        </fieldset>
        <details className="group mt-7 border-t border-[#e5eae6] pt-5">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-extrabold">Add a note <span className="font-normal text-[#66736b]">(optional)</span><ChevronDown className="transition group-open:rotate-180" size={18} /></summary>
          <label className="sr-only" htmlFor="restock-note">Note for the operations team</label>
          <textarea id="restock-note" value={note} onChange={(event) => setNote(event.target.value.slice(0, 240))} rows={3} placeholder="Example: Last box is already open" className="mt-4 w-full resize-none rounded-xl border border-[#dbe2dc] bg-[#f8faf7] p-3 outline-none focus:border-[#087a55]" />
          <p className="mt-1 text-right text-xs text-[#879189]">{note.length}/240</p>
        </details>
      </section>
      {error && <p role="alert" className="mt-4 flex gap-2 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800"><AlertCircle size={18} />{error}</p>}
      <div className="fixed inset-x-0 bottom-0 border-t border-[#dbe2dc] bg-white/95 p-4 backdrop-blur">
        <div className="mx-auto max-w-[448px]">
          <button disabled={submitting || !ready} onClick={submit} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#087a55] px-5 font-extrabold text-white shadow-[0_10px_30px_rgba(8,122,85,.25)] disabled:cursor-wait disabled:opacity-60">{submitting ? "Sending request…" : <><Send size={19} />Request restock</>}</button>
          <p className="mt-2 text-center text-[11px] text-[#879189]"><CheckCircle2 className="mr-1 inline" size={13} />No account or app needed</p>
        </div>
      </div>
    </div>
  );
}
