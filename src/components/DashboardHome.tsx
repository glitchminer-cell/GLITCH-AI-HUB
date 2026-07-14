/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Sparkles, Upload, TrendingUp, ShieldCheck, ArrowRight, 
  Terminal, CheckSquare, Square, Calendar, Rocket, Loader2
} from "lucide-react";

interface DashboardHomeProps {
  token: string;
  user: any;
  onChangeTab: (tab: string) => void;
  onUpgradeTrigger: () => void;
  // Dynamic refresh trigger
  refreshTrigger: number;
}

export default function DashboardHome({ token, user, onChangeTab, onUpgradeTrigger, refreshTrigger }: DashboardHomeProps) {
  const [loading, setLoading] = useState(true);
  const [homeMetrics, setHomeMetrics] = useState<any>(null);
  
  // Interactive checklist state
  const [checklist, setChecklist] = useState([
    { id: 1, text: "Phase 1: Secure user sign-up authentication flows (Firebase Auth simulation)", checked: true },
    { id: 2, text: "Phase 2A: Connect Gemini AI content copywriter & text prompt generators", checked: true },
    { id: 3, text: "Phase 2B: Local filesystem APK host pipeline, QR downloads & version history", checked: true },
    { id: 4, text: "Phase 3: Integrate Stripe Checkout Sandbox payment gateway flow", checked: true },
    { id: 5, text: "Phase 4: Build dynamic Recharts analytics trends for downloads & usage", checked: true },
    { id: 6, text: "Phase 5: Run end-to-end QA path validation across core mobile views", checked: false },
    { id: 7, text: "Launch: Compile marketing copy, announcement logs, and release on Product Hunt", checked: false },
  ]);

  useEffect(() => {
    fetchHomeMetrics();
  }, [refreshTrigger]);

  const fetchHomeMetrics = async () => {
    try {
      const res = await fetch("/api/analytics", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setHomeMetrics(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleCheck = (id: number) => {
    setChecklist(prev => 
      prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item)
    );
  };

  const checkedCount = checklist.filter(item => item.checked).length;
  const checklistPercent = Math.round((checkedCount / checklist.length) * 100);

  if (loading && !homeMetrics) {
    return (
      <div className="py-20 text-center text-slate-400 font-sans">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400 mx-auto mb-4" />
        <p className="text-sm">Assembling your launch hub...</p>
      </div>
    );
  }

  const { usage, topApks } = homeMetrics || {
    usage: { aiQueriesUsed: 0, aiQueriesLimit: 5, apksUploaded: 0, apksLimit: 2, downloadsTotal: 0 },
    topApks: []
  };

  return (
    <div id="dashboard-home-container" className="space-y-8 font-sans">
      {/* Welcome Banner */}
      <div className="geom-offset-card relative">
        <div className="geom-offset-card-shadow rounded-3xl" />
        <div className="relative bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 overflow-hidden geom-corners">
          {/* Abstract cyber visual decor */}
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-cyan-500/10 via-violet-500/5 to-transparent pointer-events-none" />
          <div className="absolute top-1/2 -right-12 w-24 h-24 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-xl space-y-4 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-[10px] text-cyan-400 font-semibold uppercase tracking-wider font-mono">
              <Terminal className="w-3.5 h-3.5" />
              <span>Developer Space Active</span>
            </div>
            <h1 className="text-white text-xl sm:text-2xl font-black tracking-tight leading-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400">{user?.name || "Casey"}</span>!
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              Your Glitch AI Hub is compiled and operational. Generate copy drafts using server-side Gemini, manage hosted APK distributions, and follow your launch roadmap.
            </p>
          </div>
        </div>
      </div>

      {/* Geometric divider */}
      <div className="geom-diagonal-divider">
        <div className="geom-diagonal-node">
          <span>CORE // SYSTEM_METRICS</span>
        </div>
      </div>

      {/* Bento-grid shortcuts & widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Stat: Downloads */}
        <div className="geom-offset-card relative group">
          <div className="geom-offset-card-shadow rounded-2xl" />
          <div 
            onClick={() => onChangeTab("analytics")}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 transition-all cursor-pointer space-y-3 geom-corners h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Total Downloads</span>
              <TrendingUp className="w-4 h-4 text-cyan-500" />
            </div>
            <p className="text-2xl font-extrabold text-white font-mono leading-none">{usage.downloadsTotal}</p>
            <span className="text-[10px] text-slate-500 block">Across all APK versions</span>
          </div>
        </div>

        {/* Stat: AI queries */}
        <div className="geom-offset-card relative group">
          <div className="geom-offset-card-shadow rounded-2xl" />
          <div 
            onClick={() => onChangeTab("ai_chat")}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 transition-all cursor-pointer space-y-3 geom-corners-violet h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 uppercase font-semibold">AI Credits Used</span>
              <Sparkles className="w-4 h-4 text-violet-500" />
            </div>
            <p className="text-2xl font-extrabold text-white font-mono leading-none">
              {usage.aiQueriesUsed} <span className="text-xs text-slate-500">/ {usage.aiQueriesLimit}</span>
            </p>
            <span className="text-[10px] text-slate-500 block">Today's allocated volume</span>
          </div>
        </div>

        {/* Stat: Hosted APK slots */}
        <div className="geom-offset-card relative group">
          <div className="geom-offset-card-shadow rounded-2xl" />
          <div 
            onClick={() => onChangeTab("apk_hosting")}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 transition-all cursor-pointer space-y-3 geom-corners h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Hosted Builds</span>
              <Upload className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-2xl font-extrabold text-white font-mono leading-none">
              {usage.apksUploaded} <span className="text-xs text-slate-500">/ {user?.plan === "pro" ? "Unlimited" : "2"}</span>
            </p>
            <span className="text-[10px] text-slate-500 block">Active package slots</span>
          </div>
        </div>

        {/* Action card: Plan tier */}
        <div className="geom-offset-card relative group">
          <div className="geom-offset-card-shadow rounded-2xl" />
          <div 
            onClick={() => user?.plan !== "pro" ? onChangeTab("pricing") : onChangeTab("profile")}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 transition-all cursor-pointer space-y-3 flex flex-col justify-between geom-corners-violet h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Account Tier</span>
              <ShieldCheck className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <p className="text-base font-extrabold text-white uppercase tracking-tight">
                {user?.plan === "pro" ? "PRO MEMBER" : "FREE STARTER"}
              </p>
              <span className="text-[10px] text-slate-400 hover:underline flex items-center gap-1 mt-1">
                {user?.plan === "pro" ? "Manage billing" : "Upgrade to unlock limits"}
                <ArrowRight className="w-3 h-3 text-cyan-400" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Geometric divider */}
      <div className="geom-diagonal-divider">
        <div className="geom-diagonal-node">
          <span>EXECUTION // OPERATIONS_CENTER</span>
        </div>
      </div>

      {/* Two Column Layout: Roadmap on left, Quick Actions on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Launch checklist */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 geom-corners relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h3 className="text-white text-sm font-semibold flex items-center gap-2">
                <Rocket className="w-4 h-4 text-cyan-400" />
                MVP Launch Roadmap Checklist
              </h3>
              <p className="text-slate-500 text-[10px]">Track your weekly development milestone tasks leading to public deployment.</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-cyan-400 font-mono">{checklistPercent}% Complete</span>
              <div className="w-24 bg-slate-950 h-1 rounded-full overflow-hidden mt-1">
                <div className="bg-cyan-400 h-full rounded-full transition-all duration-300" style={{ width: `${checklistPercent}%` }} />
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {checklist.map((item) => (
              <div
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className={`flex items-start gap-3.5 p-3 rounded-xl border cursor-pointer transition-all ${
                  item.checked 
                    ? "bg-slate-950/40 border-slate-800/80 text-slate-400" 
                    : "bg-slate-950/20 border-slate-800/30 text-slate-200 hover:border-slate-800"
                }`}
              >
                <button className="mt-0.5 text-slate-500 hover:text-cyan-400 focus:outline-none flex-shrink-0">
                  {item.checked ? (
                    <CheckSquare className="w-4.5 h-4.5 text-cyan-400" />
                  ) : (
                    <Square className="w-4.5 h-4.5" />
                  )}
                </button>
                <span className={`text-xs font-sans select-none leading-relaxed ${item.checked ? "line-through text-slate-500" : ""}`}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Quick shortcuts */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 geom-corners-violet relative">
            <h3 className="text-white text-sm font-semibold mb-4">Quick Creator Shortcuts</h3>
            <div className="space-y-2.5">
              <button
                id="home-action-chat"
                onClick={() => onChangeTab("ai_chat")}
                className="w-full flex items-center justify-between p-3.5 bg-slate-950 hover:bg-slate-800/50 border border-slate-800 rounded-xl text-left transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-900 rounded-lg text-violet-400 group-hover:scale-105 transition-transform">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-slate-200 text-xs font-semibold">Generate Marketing copy</h4>
                    <p className="text-[10px] text-slate-500">Blog, social, store listings</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
              </button>

              <button
                id="home-action-apk"
                onClick={() => onChangeTab("apk_hosting")}
                className="w-full flex items-center justify-between p-3.5 bg-slate-950 hover:bg-slate-800/50 border border-slate-800 rounded-xl text-left transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-900 rounded-lg text-emerald-400 group-hover:scale-105 transition-transform">
                    <Upload className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-slate-200 text-xs font-semibold">Host New APK package</h4>
                    <p className="text-[10px] text-slate-500">Deploy, QR, download counts</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
              </button>

              <button
                id="home-action-analytics"
                onClick={() => onChangeTab("analytics")}
                className="w-full flex items-center justify-between p-3.5 bg-slate-950 hover:bg-slate-800/50 border border-slate-800 rounded-xl text-left transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-900 rounded-lg text-cyan-400 group-hover:scale-105 transition-transform">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-slate-200 text-xs font-semibold">Distribution Performance</h4>
                    <p className="text-[10px] text-slate-500">Downloads & usage logs</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
