import Link from "next/link";
import { AlertTriangle, ArrowLeft, ScanLine } from "lucide-react";
import { ScanFlow } from "@/components/scan-flow";
import { stockPoints } from "@/lib/demo-data";

export default async function ScanPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const stockPoint = stockPoints.find((item) => item.token === token && item.active);

  if (!stockPoint) {
    return (
      <main className="min-h-screen bg-[#f4f6f1] px-5 py-8 text-[#17201b]">
        <div className="mx-auto max-w-[460px]">
          <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#66736b]"><ArrowLeft size={17} /> ScanStock</Link>
          <section className="rounded-3xl border border-[#dbe2dc] bg-white p-7 shadow-sm">
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-amber-700"><AlertTriangle /></div>
            <h1 className="text-2xl font-bold tracking-tight">This label is not active</h1>
            <p className="mt-3 leading-7 text-[#66736b]">It may have been replaced or moved. Check the printed item name, then ask your facilities manager for a new label.</p>
            <Link href="/" className="mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-[#dbe2dc] font-bold">Back to ScanStock</Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f6f1] text-[#17201b]">
      <header className="border-b border-[#dbe2dc] bg-white/90 px-5 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-[480px] items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#087a55] text-white"><ScanLine size={18} /></span>ScanStock</Link>
          <span className="rounded-full bg-[#eef4ef] px-3 py-1.5 text-xs font-bold text-[#526158]">DEMO</span>
        </div>
      </header>
      <ScanFlow stockPoint={stockPoint} />
    </main>
  );
}
