"use client";

import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { CheckCircle2, ShieldCheck, Zap, Lock } from "lucide-react";
import { OrderSummary } from "@/components/sections/OrderSummary";
import { siteConfig } from "@/config/site";
import { sanitize, getValidatedPlan } from "@/lib/checkout";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { planName, devicesName, selectedPlan } = getValidatedPlan(searchParams);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    whatsapp: "",
  });

  const [errors, setErrors] = useState<{ name?: string; email?: string; whatsapp?: string }>({});

  const handleWhatsAppRedirect = (e: React.FormEvent) => {
    e.preventDefault();

    const name = sanitize(formData.name);
    const email = sanitize(formData.email);
    const phone = sanitize(formData.whatsapp);

    const errs: typeof errors = {};
    if (name.length < 2) errs.name = "Please enter your full name.";
    if (!/^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(email)) errs.email = "Please enter a valid email.";
    if (phone.length < 7) errs.whatsapp = "Please enter a valid phone number.";

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    const msg = `Hello IPTV Canada! 🇨🇦\n\nI would like to subscribe to the following plan:\n\n- Plan: ${planName}\n- Connection: ${devicesName}\n- Price: $${selectedPlan.price} CA\n\nMy Details:\n- Name: ${name}\n- Email: ${email}\n- WhatsApp: ${phone}\n\nPlease provide payment instructions.`;
    const whatsappUrl = `https://wa.me/${siteConfig.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="grid lg:grid-cols-12 gap-12 items-start">
      {/* Left Column: Form */}
      <div className="lg:col-span-7">
        <div className="bg-white border border-slate-100 rounded-4xl p-8 sm:p-12 shadow-xl shadow-slate-200/50">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue">
              <Lock size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-brand-dark tracking-tight">Secure Checkout</h2>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Direct WhatsApp Activation</p>
            </div>
          </div>

          <form onSubmit={handleWhatsAppRedirect} className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-brand-dark uppercase tracking-widest ml-1">Full Name</label>
                <input
                  required
                  type="text"
                  placeholder="John Doe"
                  className={`w-full bg-slate-50 border rounded-2xl px-6 py-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition-all ${errors.name ? "border-red-400 focus:border-red-400 focus:ring-red-400/10" : "border-slate-200 focus:border-brand-blue focus:ring-brand-blue/5"}`}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                {errors.name && <p className="text-xs text-red-500 font-semibold px-1 mt-1">{errors.name}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-brand-dark uppercase tracking-widest ml-1">WhatsApp Number</label>
                <input
                  required
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  className={`w-full bg-slate-50 border rounded-2xl px-6 py-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition-all ${errors.whatsapp ? "border-red-400 focus:border-red-400 focus:ring-red-400/10" : "border-slate-200 focus:border-brand-blue focus:ring-brand-blue/5"}`}
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                />
                {errors.whatsapp && <p className="text-xs text-red-500 font-semibold px-1 mt-1">{errors.whatsapp}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-brand-dark uppercase tracking-widest ml-1">Email Address</label>
              <input
                required
                type="email"
                placeholder="john@example.com"
                className={`w-full bg-slate-50 border rounded-2xl px-6 py-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition-all ${errors.email ? "border-red-400 focus:border-red-400 focus:ring-red-400/10" : "border-slate-200 focus:border-brand-blue focus:ring-brand-blue/5"}`}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              {errors.email && <p className="text-xs text-red-500 font-semibold px-1 mt-1">{errors.email}</p>}
            </div>

            <div className="pt-4 space-y-3">
              {/* <button 
                type="submit"
                className="w-full bg-brand-dark hover:bg-slate-900 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all group shadow-xl shadow-slate-900/10 active:scale-[0.98]"
              >
                COMPLETE ORDER VIA WHATSAPP
                <MessageCircle size={20} className="group-hover:scale-110 transition-transform" />
              </button> */}

              <button
                type="button"
                onClick={() => {
                  window.open(`https://paypal.me/tagramt/${selectedPlan.price}`, "_blank", "noopener,noreferrer");
                }}
                className="w-full bg-[#0070ba] hover:bg-[#005ea6] text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all group shadow-xl shadow-[#0070ba]/20 active:scale-[0.98]"
              >
                PAY WITH PAYPAL
              </button>

              <p className="text-center text-[11px] text-slate-400 mt-4 font-bold uppercase tracking-widest pt-2">
                🚀 Instant Activation After Payment
              </p>
            </div>
          </form>

          {/* Trust Badges */}
          <div className="mt-12 pt-8 border-t border-slate-100 flex flex-wrap items-center justify-center gap-8">
            <div className="flex items-center gap-2 text-slate-400">
              <ShieldCheck size={16} className="text-brand-blue" />
              <span className="text-[10px] font-black uppercase tracking-widest">Secure SSL</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <Zap size={16} className="text-brand-blue" />
              <span className="text-[10px] font-black uppercase tracking-widest">Instant Setup</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <CheckCircle2 size={16} className="text-brand-blue" />
              <span className="text-[10px] font-black uppercase tracking-widest">Money Back Guarantee</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Order Summary */}
      <OrderSummary
        planName={planName}
        devicesName={devicesName}
        price={selectedPlan.price}
      />
    </div>
  );
}

export function CheckoutClient() {
  return (
    <section className="bg-[#f8fafc] pt-40 pb-24 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-center py-20 text-slate-500 font-bold uppercase tracking-widest">Loading Order...</div>}>
          <CheckoutContent />
        </Suspense>
      </div>
    </section>
  );
}
