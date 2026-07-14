/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Check, ArrowRight, ShieldCheck, Loader2, CreditCard, 
  Sparkles, Lock, X, Award, Sparkle
} from "lucide-react";

interface PricingTabProps {
  token: string;
  userPlan: "free" | "pro";
  onUpgradeSuccess: (updatedUser: any) => void;
}

export default function PricingTab({ token, userPlan, onUpgradeSuccess }: PricingTabProps) {
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [expiry, setExpiry] = useState("12/28");
  const [cvc, setCvc] = useState("321");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCheckoutLoading(true);

    try {
      // Simulate real bank processing delays
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Simulated Stripe card validation failed.");
      }

      onUpgradeSuccess(data.user);
      setShowCheckoutModal(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div id="pricing-subscription-tab" className="space-y-8 font-sans py-4">
      {/* Visual Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h2 className="text-white text-2xl font-bold tracking-tight">Supercharge Your Creator Output</h2>
        <p className="text-slate-400 text-sm">
          Select the perfect tier for your needs. Upgrade or cancel anytime. All payments processed in a secure Stripe simulator.
        </p>
      </div>

      {/* Crisp Geometric Divider */}
      <div className="geom-diagonal-divider !my-6">
        <div className="geom-diagonal-node">
          <span>SECURE_BILLING_GATEWAY // PRO_CREATOR_TIER</span>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
        {/* FREE CARD */}
        <div className="geom-offset-card relative flex flex-col">
          <div className="geom-offset-card-shadow rounded-3xl" />
          <div className="relative bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:border-slate-700/80 transition-all h-full geom-corners">
            <div className="space-y-6">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Developer Starter</span>
                <h3 className="text-white text-xl font-bold mt-1">Free Tier</h3>
                <p className="text-slate-400 text-xs mt-2">Perfect for hobbyists and individual prototype validation.</p>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-white font-mono">$0</span>
                <span className="text-slate-500 text-xs">/ month</span>
              </div>

              <hr className="border-slate-800" />

              <ul className="space-y-4">
                <li className="flex items-start gap-3 text-xs text-slate-300">
                  <Check className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span>5 server-side AI queries / day</span>
                </li>
                <li className="flex items-start gap-3 text-xs text-slate-300">
                  <Check className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span>2 concurrent hosted APK slots</span>
                </li>
                <li className="flex items-start gap-3 text-xs text-slate-300">
                  <Check className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span>Basic aggregated download counters</span>
                </li>
                <li className="flex items-start gap-3 text-xs text-slate-300">
                  <Check className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span>Public QR code downloads</span>
                </li>
              </ul>
            </div>

            <div className="pt-8 mt-auto">
              <button
                disabled
                className="w-full py-3 bg-slate-950 border border-slate-800 text-slate-500 rounded-xl text-xs font-semibold uppercase tracking-wider cursor-not-allowed"
              >
                {userPlan === "free" ? "Current Tier Active" : "Included in account"}
              </button>
            </div>
          </div>
        </div>

        {/* PRO CARD (HIGH FIDELITY AMBER GLOW) */}
        <div className="geom-offset-card relative flex flex-col">
          <div className="geom-offset-card-shadow rounded-3xl border-amber-500/20" />
          <div className="relative bg-slate-900 border-2 border-amber-500 rounded-3xl p-8 flex flex-col justify-between hover:border-amber-400 transition-all h-full geom-corners-violet shadow-2xl shadow-amber-500/5">
            {/* Popular Tag */}
            <div className="absolute -top-3 right-6 px-3 py-1 bg-amber-500 rounded-full text-slate-950 text-[9px] font-extrabold uppercase tracking-widest flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>Popular Plan</span>
            </div>

            <div className="space-y-6">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400">Power Creator</span>
                <h3 className="text-white text-xl font-bold mt-1">Pro Plan</h3>
                <p className="text-slate-400 text-xs mt-2">Unlimited app hosting and high-bandwidth content pipelines.</p>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-white font-mono">$9.99</span>
                <span className="text-slate-500 text-xs">/ month</span>
              </div>

              <hr className="border-slate-800" />

              <ul className="space-y-4">
                <li className="flex items-start gap-3 text-xs text-slate-300">
                  <Check className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                  <span>
                    <strong className="text-white">100 queries / day</strong> utilizing Gemini 3.5 Flash
                  </span>
                </li>
                <li className="flex items-start gap-3 text-xs text-slate-300">
                  <Check className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                  <span>
                    <strong className="text-white">Unlimited</strong> hosted APK package slots
                  </span>
                </li>
                <li className="flex items-start gap-3 text-xs text-slate-300">
                  <Check className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                  <span>Advanced downloads & prompt performance analytics</span>
                </li>
                <li className="flex items-start gap-3 text-xs text-slate-300">
                  <Check className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                  <span>Export distributions data to CSV spreadsheet</span>
                </li>
                <li className="flex items-start gap-3 text-xs text-slate-300">
                  <Check className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                  <span>Priority release notes template generators</span>
                </li>
              </ul>
            </div>

            <div className="pt-8 mt-auto">
              {userPlan === "pro" ? (
                <button
                  disabled
                  className="w-full py-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-xs font-semibold uppercase tracking-wider cursor-not-allowed"
                >
                  Pro Plan Active
                </button>
              ) : (
                <button
                  id="stripe-checkout-trigger"
                  onClick={() => {
                    setError(null);
                    setShowCheckoutModal(true);
                  }}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Upgrade to Pro</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* STRIPE CHECKOUT MODAL */}
      {showCheckoutModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative geom-corners">
            <button
              onClick={() => setShowCheckoutModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white p-1 rounded-full bg-slate-950/50 hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Sandbox Notice Banner */}
            <div className="mb-6 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 text-[10px] flex items-center gap-2 font-semibold">
              <Lock className="w-4 h-4 flex-shrink-0" />
              <span>TEST ENVIROMENT: Do not enter actual credit card details.</span>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-cyan-950 border border-cyan-800 rounded-xl text-cyan-400">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-white font-bold text-base">Stripe Secure Checkout</h3>
                <p className="text-slate-400 text-xs">Simulating payment processing for Glitch Pro.</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-950/40 border border-red-800/50 rounded-xl text-red-200 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-400 text-xs font-semibold mb-1 uppercase">Cardholder Name</label>
                <input
                  id="checkout-cardholder"
                  type="text"
                  required
                  defaultValue="Casey Creator"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-semibold mb-1 uppercase">Credit Card Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <CreditCard className="w-4 h-4" />
                  </span>
                  <input
                    id="checkout-cardnumber"
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1 uppercase">Expiration Date</label>
                  <input
                    id="checkout-expiry"
                    type="text"
                    required
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="MM/YY"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1 uppercase">Security Code (CVC)</label>
                  <input
                    id="checkout-cvc"
                    type="password"
                    required
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                    placeholder="•••"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs mb-4">
                <span className="text-slate-400">Total charge amount</span>
                <span className="text-white font-bold font-mono">$9.99 USD</span>
              </div>

              <button
                id="submit-payment-btn"
                type="submit"
                disabled={checkoutLoading}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {checkoutLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authorizing transaction...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Pay $9.99 & Unlock Pro</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
