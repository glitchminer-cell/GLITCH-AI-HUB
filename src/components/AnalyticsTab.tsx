/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from "recharts";
import { 
  TrendingUp, Download, Sparkles, Folder, ArrowUpRight, 
  DownloadCloud, Loader2, AlertTriangle, Info, Check, Sparkle
} from "lucide-react";
import { Usage } from "../types";

interface AnalyticsTabProps {
  token: string;
  userPlan: "free" | "pro";
  onUpgradeTrigger: () => void;
  // Trigger counters refresh
  refreshTrigger: number;
}

export default function AnalyticsTab({ token, userPlan, onUpgradeTrigger, refreshTrigger }: AnalyticsTabProps) {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchMetrics();
  }, [refreshTrigger]);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/analytics", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    if (userPlan !== "pro") {
      alert("CSV exporting is a Pro feature! Please upgrade your plan to unlock full distribution spreadsheets.");
      onUpgradeTrigger();
      return;
    }

    try {
      const res = await fetch("/api/analytics/export", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error("Export failed.");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `glitch_analytics_export_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Failed to export metrics. Please try again.");
    }
  };

  if (loading && !metrics) {
    return (
      <div className="py-20 text-center text-slate-400 font-sans">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400 mx-auto mb-4" />
        <p className="text-sm">Calculating dashboard analytics...</p>
      </div>
    );
  }

  const { usage, chartData, topApks } = metrics || {
    usage: { aiQueriesUsed: 0, aiQueriesLimit: 5, apksUploaded: 0, apksLimit: 2, downloadsTotal: 0 } as Usage,
    chartData: [],
    topApks: []
  };

  // Safe division for progress calculations
  const queryPercent = Math.min(100, Math.round((usage.aiQueriesUsed / usage.aiQueriesLimit) * 100)) || 0;
  const apkPercent = Math.min(100, Math.round((usage.apksUploaded / usage.apksLimit) * 100)) || 0;

  return (
    <div id="analytics-module-container" className="space-y-6 font-sans">
      {/* Title bar with Export action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-white font-semibold text-base">Performance Analytics</h2>
          <p className="text-slate-400 text-xs">Visualize real-time deployment distributions, client downloads, and AI model query limits.</p>
        </div>
        <button
          id="export-csv-btn"
          onClick={handleExportCSV}
          className="px-4 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl text-xs transition-all font-semibold flex items-center gap-2 cursor-pointer"
        >
          <DownloadCloud className="w-4 h-4 text-cyan-400" />
          <span>Export CSV Spreadsheet</span>
          {userPlan !== "pro" && (
            <span className="px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded text-[9px] text-amber-400 uppercase font-bold ml-1">
              Pro
            </span>
          )}
        </button>
      </div>

      {/* Grid of Total cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Total Downloads */}
        <div className="geom-offset-card relative group">
          <div className="geom-offset-card-shadow rounded-2xl" />
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden geom-corners h-full">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-sans">Accumulated Downloads</span>
              <div className="p-2 bg-cyan-950/40 border border-cyan-800/25 text-cyan-400 rounded-xl">
                <Download className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold text-white font-mono leading-none mb-1">
              {usage.downloadsTotal}
            </h3>
            <p className="text-slate-500 text-[10px] flex items-center gap-1 font-sans">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-cyan-400 font-medium">Live sync</span> across all distribution builds
            </p>
          </div>
        </div>

        {/* Card 2: AI Query Limit */}
        <div className="geom-offset-card relative group">
          <div className="geom-offset-card-shadow rounded-2xl" />
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden geom-corners-violet h-full">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-sans">AI Queries Used Today</span>
              <div className="p-2 bg-violet-950/40 border border-violet-800/25 text-violet-400 rounded-xl">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold text-white font-mono leading-none mb-1">
              {usage.aiQueriesUsed} <span className="text-slate-500 text-sm font-medium">/ {usage.aiQueriesLimit}</span>
            </h3>
            <div className="space-y-1.5 mt-2">
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-violet-500 to-fuchsia-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${queryPercent}%` }}
                />
              </div>
              <p className="text-slate-500 text-[10px] flex items-center justify-between font-sans">
                <span>{queryPercent}% of credits consumed</span>
                {userPlan === "free" && (
                  <button onClick={onUpgradeTrigger} className="text-cyan-400 hover:underline cursor-pointer">
                    Unlock 100/day
                  </button>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Card 3: APK Storage slot usage */}
        <div className="geom-offset-card relative group">
          <div className="geom-offset-card-shadow rounded-2xl" />
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden geom-corners h-full">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-sans">Hosted APK Slot Limit</span>
              <div className="p-2 bg-emerald-950/40 border border-emerald-800/25 text-emerald-400 rounded-xl">
                <Folder className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold text-white font-mono leading-none mb-1">
              {usage.apksUploaded} <span className="text-slate-500 text-sm font-medium">/ {userPlan === "pro" ? "Unlimited" : usage.apksLimit}</span>
            </h3>
            <div className="space-y-1.5 mt-2">
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: userPlan === "pro" ? "5%" : `${apkPercent}%` }}
                />
              </div>
              <p className="text-slate-500 text-[10px] flex items-center justify-between font-sans">
                <span>{userPlan === "pro" ? "Premium Unlimited Storage active" : `${apkPercent}% slots filled`}</span>
                {userPlan === "free" && (
                  <button onClick={onUpgradeTrigger} className="text-cyan-400 hover:underline cursor-pointer">
                    Go Pro for Unlimited
                  </button>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Geometric divider */}
      <div className="geom-diagonal-divider">
        <div className="geom-diagonal-node">
          <span>DATAFEED // DISTRIBUTION_CHARTS</span>
        </div>
      </div>

      {/* Main charting row (Two column layout on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recharts Area Curve Chart: Daily Download Metrics */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 geom-corners relative">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white text-sm font-semibold">Distribution Trends</h3>
              <p className="text-slate-500 text-[10px]">Comparative line of client downloads & AI queries over last 15 days.</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-wider">
              <span className="flex items-center gap-1 text-cyan-400">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                Downloads
              </span>
              <span className="flex items-center gap-1 text-violet-400">
                <span className="w-2 h-2 rounded-full bg-violet-400" />
                AI Queries
              </span>
            </div>
          </div>

          {chartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-600 text-xs italic">
              No distributions logged yet. Upload an APK to begin tracking.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorDownloads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorQueries" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#a78bfa" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#475569" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#475569" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "#0f172a", 
                      borderColor: "#1e293b", 
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "11px"
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="downloads" 
                    stroke="#22d3ee" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorDownloads)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="queries" 
                    stroke="#a78bfa" 
                    strokeWidth={1.5}
                    fillOpacity={1} 
                    fill="url(#colorQueries)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Right side panel: Top APKs Leaderboard */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 geom-corners-violet relative">
          <h3 className="text-white text-sm font-semibold mb-1">Top APK Packages</h3>
          <p className="text-slate-500 text-[10px] mb-5">Ranked by total download tracking logs.</p>

          {topApks.length === 0 ? (
            <div className="py-12 text-center text-slate-600 text-xs italic border border-dashed border-slate-800 rounded-xl">
              No apps hosted to compile ranking
            </div>
          ) : (
            <div className="space-y-3">
              {topApks.map((apk: any, index: number) => {
                let badgeColor = "bg-slate-950 text-slate-400";
                if (index === 0) badgeColor = "bg-cyan-500/10 text-cyan-400 border border-cyan-500/25";
                if (index === 1) badgeColor = "bg-violet-500/10 text-violet-400 border border-violet-500/25";

                return (
                  <div key={apk.id} className="flex items-center justify-between p-3 bg-slate-950/40 border border-slate-800/60 rounded-xl text-xs">
                    <div className="min-w-0 pr-3 flex items-center gap-2.5">
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono text-[10px] font-bold ${badgeColor}`}>
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-slate-200 font-semibold truncate font-sans">{apk.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono truncate">{apk.packageName}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-[10px] font-bold text-slate-300 font-mono flex items-center justify-end gap-1">
                        <Download className="w-3 h-3 text-cyan-500" />
                        {apk.downloadCount}
                      </span>
                      <span className="text-[9px] text-slate-500">+{apk.downloadsToday} today</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
