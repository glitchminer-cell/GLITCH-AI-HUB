/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  User, Mail, Shield, ShieldAlert, Receipt, Key, 
  Check, Loader2, AlertTriangle, ArrowRight, RefreshCw, XCircle
} from "lucide-react";
import { PaymentInvoice } from "../types";

interface ProfileTabProps {
  token: string;
  user: any;
  onProfileUpdated: (updatedUser: any) => void;
  onUpgradeTrigger: () => void;
}

export default function ProfileTab({ token, user, onProfileUpdated, onUpgradeTrigger }: ProfileTabProps) {
  const [name, setName] = useState(user?.name || "");
  const [password, setPassword] = useState("");
  const [invoices, setInvoices] = useState<PaymentInvoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [invoicesLoading, setInvoicesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    fetchInvoices();
  }, [user?.plan]);

  const fetchInvoices = async () => {
    setInvoicesLoading(true);
    try {
      const res = await fetch("/api/payments/invoices", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setInvoices(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setInvoicesLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      const body: any = { name };
      if (password) body.password = password;

      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Profile update failed.");
      }

      onProfileUpdated(data.user);
      setPassword("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm("Are you sure you want to cancel your Pro Subscription? Your plan will instantly revert to the Free tier, reducing your daily AI limit to 5 queries and restricting APK hosting files count limit to 2.")) return;
    
    setCancelling(true);
    try {
      const res = await fetch("/api/payments/cancel", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        onProfileUpdated(data.user);
        alert("Subscription cancelled successfully. Your account has returned to the Free tier.");
      } else {
        alert("Failed to cancel subscription.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div id="profile-billing-tab" className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-sans">
      {/* Left section: Profile info settings */}
      <div className="lg:col-span-7 space-y-6">
        <div className="geom-offset-card relative">
          <div className="geom-offset-card-shadow rounded-2xl" />
          <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 geom-corners">
            <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-cyan-400" />
              Creator Profile Details
            </h3>

          {error && (
            <div className="mb-4 p-3 bg-red-950/40 border border-red-800/50 rounded-xl text-red-200 text-xs">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-emerald-950/40 border border-emerald-800/50 rounded-xl text-emerald-200 text-xs">
              Your profile has been saved and compiled successfully!
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-600">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className="w-full pl-9 pr-4 py-3 bg-slate-950/50 border border-slate-800/50 rounded-xl text-slate-500 text-sm focus:outline-none cursor-not-allowed font-sans"
                />
              </div>
              <p className="text-[10px] text-slate-600 mt-1">Unique account email cannot be updated.</p>
            </div>

            <div>
              <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  id="profile-name-input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full pl-9 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase">New Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Key className="w-4 h-4" />
                </span>
                <input
                  id="profile-pwd-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave empty to keep current password"
                  className="w-full pl-9 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                id="save-profile-btn"
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-sm transition-all shadow shadow-cyan-500/10 flex items-center gap-1.5 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

      {/* Right section: Subscription & Invoices */}
      <div className="lg:col-span-5 space-y-6">
        {/* Tier status card */}
        <div className="geom-offset-card relative">
          <div className="geom-offset-card-shadow rounded-2xl border-amber-500/20" />
          <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden geom-corners-violet">
            {user?.plan === "pro" ? (
              <>
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-500/15 to-transparent rounded-bl-full pointer-events-none" />
                <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-400" />
                  Active Subscription
                </h4>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl font-black text-white uppercase tracking-tight">Pro Plan</span>
                  <span className="px-2.5 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400 text-[10px] font-bold uppercase tracking-wider">
                    Active
                  </span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed mb-6">
                  You have active access to Pro capabilities: 100 queries/day, unlimited APK hosting files, and CSV distribution sheet exporting.
                </p>
                <button
                  id="cancel-sub-btn"
                  disabled={cancelling}
                  onClick={handleCancelSubscription}
                  className="w-full py-2.5 bg-slate-950 border border-slate-800 hover:bg-red-950/20 hover:border-red-800/40 text-slate-400 hover:text-red-300 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {cancelling ? "Downgrading Plan..." : "Cancel Subscription"}
                </button>
              </>
            ) : (
              <>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-slate-400" />
                  Account Plan Tier
                </h4>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl font-black text-white uppercase tracking-tight">Free Tier</span>
                  <span className="px-2.5 py-0.5 bg-slate-950 border border-slate-800 rounded-full text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    Free
                  </span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed mb-6">
                  You are currently on our developer sandbox plan, which includes 5 AI queries/day and 2 APK hosting package slots.
                </p>
                <button
                  id="profile-upgrade-btn"
                  onClick={onUpgradeTrigger}
                  className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow"
                >
                  Upgrade to Pro Plan
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Invoice List Panel */}
        <div className="geom-offset-card relative">
          <div className="geom-offset-card-shadow rounded-2xl" />
          <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 geom-corners">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-violet-400" />
              Billing Invoices
            </h4>

            {invoicesLoading ? (
              <div className="py-6 text-center text-slate-500">
                <Loader2 className="w-5 h-5 animate-spin mx-auto text-slate-500" />
              </div>
            ) : invoices.length === 0 ? (
              <div className="text-center py-8 text-slate-600 text-xs italic border border-dashed border-slate-800 rounded-xl">
                No previous invoice transactions
              </div>
            ) : (
              <div className="space-y-2 font-mono">
                {invoices.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs">
                    <div className="min-w-0 pr-3 text-left">
                      <p className="text-[10px] text-slate-500">INV: #{inv.id.toUpperCase()}</p>
                      <span className="text-[10px] text-slate-400">
                        {new Date(inv.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-right flex-shrink-0 flex items-center gap-3">
                      <span className="text-white font-bold">${inv.amount.toFixed(2)}</span>
                      <span className="px-2 py-0.5 bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 rounded text-[9px] uppercase font-bold">
                        Paid
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
