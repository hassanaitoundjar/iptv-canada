import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface OrderSummaryProps {
  planName: string;
  devicesName: string;
  price: string;
}

const FEATURES = [
  "25,000+ Live Channels",
  "120,000+ VODs (4K Quality)",
  "EPG & Catch-up Included",
  "No Contracts / Cancel Anytime",
];

export function OrderSummary({ planName, devicesName, price }: OrderSummaryProps) {
  return (
    <div className="lg:col-span-5">
      <div className="bg-brand-dark rounded-4xl p-8 sm:p-10 text-white sticky top-32 overflow-hidden border border-white/5 shadow-2xl">
        {/* Background Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/10 blur-3xl rounded-full" />

        <h3 className="text-xl font-black tracking-tight mb-8">Order Summary</h3>

        <div className="space-y-6">
          <div className="flex justify-between items-start pb-6 border-b border-white/10">
            <div>
              <p className="text-brand-blue text-[10px] font-black uppercase tracking-[2px] mb-1">
                Subscription Plan
              </p>
              <p className="text-xl font-black">{planName} Premium</p>
              <p className="text-slate-400 text-sm font-semibold mt-1">
                {devicesName} Connection
              </p>
            </div>
            <p className="text-2xl font-black">
              ${price} <span className="text-xs text-slate-500 uppercase tracking-widest">CA</span>
            </p>
          </div>

          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400 font-semibold">Subtotal</span>
              <span className="font-black">${price}.00</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400 font-semibold">Setup Fee</span>
              <span className="text-brand-blue font-black uppercase tracking-widest text-[10px]">
                Free
              </span>
            </div>
          </div>

          <div className="pt-6 border-t border-white/20 flex items-center justify-between">
            <span className="text-lg font-black">Total Due Today</span>
            <span className="text-3xl font-black text-brand-blue">${price}.00</span>
          </div>
        </div>

        {/* Features List */}
        <div className="mt-10 space-y-3">
          {FEATURES.map((feat, i) => (
            <div
              key={i}
              className="flex items-center gap-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-brand-blue" />
              {feat}
            </div>
          ))}
        </div>

        <Link
          href="/pricing"
          className="mt-10 flex items-center justify-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest"
        >
          <ArrowRight size={14} className="rotate-180" /> Change Plan
        </Link>
      </div>
    </div>
  );
}
