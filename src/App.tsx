/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Terminal, Sparkles, Upload, TrendingUp, ShieldCheck, User, 
  LogOut, Menu, X, ArrowRight, Award, Zap, ChevronRight, HelpCircle
} from "lucide-react";

import AuthCard from "./components/AuthCard";
import DashboardHome from "./components/DashboardHome";
import AiChatTab from "./components/AiChatTab";
import ApkHostingTab from "./components/ApkHostingTab";
import AnalyticsTab from "./components/AnalyticsTab";
import ProfileTab from "./components/ProfileTab";
import PricingTab from "./components/PricingTab";

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem("glitch_token"));
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>("home");
  const [loading, setLoading] = useState(true);
  
  // Mobile responsive sidebar toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Upgrade celebration popup
  const [showCelebration, setShowCelebration] = useState(false);
  
  // Dynamic refresh trigger to hot-reload statistics in other tabs
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (token) {
      checkSession();
    } else {
      setLoading(false);
    }
  }, [token]);

  const checkSession = async () => {
    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        // Stale token
        handleLogout();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (newToken: string, authUser: any) => {
    localStorage.setItem("glitch_token", newToken);
    setToken(newToken);
    setUser(authUser);
    setActiveTab("home");
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch (e) {}
    localStorage.removeItem("glitch_token");
    setToken(null);
    setUser(null);
    setActiveTab("home");
  };

  const handleProfileUpdated = (updatedUser: any) => {
    setUser(updatedUser);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleUpgradeSuccess = (updatedUser: any) => {
    setUser(updatedUser);
    setShowCelebration(true);
    setRefreshTrigger(prev => prev + 1);
    setActiveTab("home"); // Return to dashboard
  };

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 font-sans">
        <div className="relative mb-6">
          <Terminal className="w-12 h-12 text-cyan-400 animate-pulse" />
          <div className="absolute inset-0 bg-cyan-500/20 blur animate-pulse rounded-full"></div>
        </div>
        <p className="text-sm font-medium tracking-wide animate-pulse">
          Booting Glitch AI Hub sandbox environment...
        </p>
      </div>
    );
  }

  // --- UNAUTHENTICATED LOGIN PORTAL LAYOUT ---
  if (!token || !user) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Background ambient visuals */}
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="w-full max-w-md space-y-6 z-10">
          <AuthCard onAuthSuccess={handleAuthSuccess} />
          
          {/* Quick Creator Helper credentials */}
          <div id="credentials-helper" className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl text-xs space-y-2 text-center text-slate-500">
            <span className="font-semibold text-slate-300 block uppercase tracking-wider text-[10px]">
              Sandbox Credentials preloaded
            </span>
            <p className="leading-relaxed">
              New accounts auto-sandbox. You can register any details or immediately register with your custom email to play.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col lg:flex-row relative">
      {/* --- SIDEBAR NAVIGATION (LEFT RAIL) --- */}
      <aside className={`fixed inset-y-0 left-0 bg-slate-900 border-r border-slate-800 w-64 z-30 transform ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      } lg:translate-x-0 lg:static lg:flex lg:flex-col justify-between transition-transform duration-300 ease-in-out`}>
        
        {/* Upper Brand panel */}
        <div className="space-y-6">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-slate-950 border border-slate-800 rounded-lg text-cyan-400">
                <Terminal className="w-5 h-5" />
              </div>
              <span className="font-bold text-white text-base tracking-tight flex items-center gap-1.5">
                Glitch <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400">Hub</span>
              </span>
            </div>
            {/* Mobile close toggle */}
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links list */}
          <nav className="px-4 space-y-1">
            <button
              id="sidebar-home-btn"
              onClick={() => { setActiveTab("home"); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all text-left cursor-pointer ${
                activeTab === "home"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent"
              }`}
            >
              <Zap className="w-4 h-4" />
              Launch Dashboard
            </button>

            <button
              id="sidebar-chat-btn"
              onClick={() => { setActiveTab("ai_chat"); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all text-left cursor-pointer ${
                activeTab === "ai_chat"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              AI Copywriter
            </button>

            <button
              id="sidebar-apk-btn"
              onClick={() => { setActiveTab("apk_hosting"); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all text-left cursor-pointer ${
                activeTab === "apk_hosting"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent"
              }`}
            >
              <Upload className="w-4 h-4" />
              APK Hosting
            </button>

            <button
              id="sidebar-analytics-btn"
              onClick={() => { setActiveTab("analytics"); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all text-left cursor-pointer ${
                activeTab === "analytics"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Analytics
            </button>

            <button
              id="sidebar-pricing-btn"
              onClick={() => { setActiveTab("pricing"); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all text-left cursor-pointer ${
                activeTab === "pricing"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent"
              }`}
            >
              <Award className="w-4 h-4" />
              Pricing Plans
            </button>

            <button
              id="sidebar-profile-btn"
              onClick={() => { setActiveTab("profile"); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all text-left cursor-pointer ${
                activeTab === "profile"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent"
              }`}
            >
              <User className="w-4 h-4" />
              Creator Account
            </button>
          </nav>
        </div>

        {/* Lower User details panel */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20">
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-2xl border border-slate-800/50 mb-3">
            <div className="min-w-0 pr-2">
              <p className="text-white text-xs font-semibold truncate leading-none">{user.name}</p>
              <span className="text-[10px] text-slate-500 block truncate mt-1">{user.email}</span>
            </div>
            <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
              user.plan === "pro" 
                ? "bg-amber-500/10 border border-amber-500/20 text-amber-400" 
                : "bg-slate-800 border border-slate-700 text-slate-400"
            }`}>
              {user.plan}
            </span>
          </div>

          <button
            id="logout-btn"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-950 border border-slate-800 hover:bg-red-950/20 hover:border-red-900/30 text-slate-400 hover:text-red-400 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* --- CONTENT WORKSPACE (RIGHT SIDE) --- */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Dynamic header row */}
        <header className="px-6 py-4 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between sticky top-0 backdrop-blur z-20">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white cursor-pointer"
            >
              <Menu className="w-5.5 h-5.5" />
            </button>

            {/* Breadcrumb current view title */}
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              <span className="text-slate-500">Workspace</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <span className="text-white">
                {activeTab === "home" && "Dashboard"}
                {activeTab === "ai_chat" && "Gemini AI Copywriter"}
                {activeTab === "apk_hosting" && "APK Hosting Center"}
                {activeTab === "analytics" && "Performance Analytics"}
                {activeTab === "pricing" && "Upgrade Plans"}
                {activeTab === "profile" && "Profile & Invoices"}
              </span>
            </div>
          </div>

          {/* Quick Plan Info stats bubble */}
          <div className="hidden sm:flex items-center gap-3 text-xs bg-slate-950/50 border border-slate-800 p-2 rounded-xl">
            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Account Tier:</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
              user.plan === "pro" ? "bg-amber-500/10 text-amber-400" : "bg-slate-800 text-slate-300"
            }`}>
              {user.plan}
            </span>
            {user.plan === "free" && (
              <button 
                onClick={() => setActiveTab("pricing")}
                className="text-cyan-400 hover:text-cyan-300 font-semibold text-[10px] uppercase tracking-wider flex items-center gap-0.5 border-l border-slate-800 pl-3"
              >
                Go Pro
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </header>

        {/* Core dynamic body panel */}
        <div className="p-6 md:p-8 max-w-7xl w-full mx-auto flex-1">
          {activeTab === "home" && (
            <DashboardHome 
              token={token} 
              user={user} 
              onChangeTab={setActiveTab} 
              onUpgradeTrigger={() => setActiveTab("pricing")} 
              refreshTrigger={refreshTrigger}
            />
          )}

          {activeTab === "ai_chat" && (
            <AiChatTab 
              token={token} 
              userPlan={user.plan} 
              onQueryCompleted={triggerRefresh} 
              onUpgradeTrigger={() => setActiveTab("pricing")} 
            />
          )}

          {activeTab === "apk_hosting" && (
            <ApkHostingTab 
              token={token} 
              userPlan={user.plan} 
              onUploadCompleted={triggerRefresh} 
              onUpgradeTrigger={() => setActiveTab("pricing")} 
            />
          )}

          {activeTab === "analytics" && (
            <AnalyticsTab 
              token={token} 
              userPlan={user.plan} 
              onUpgradeTrigger={() => setActiveTab("pricing")} 
              refreshTrigger={refreshTrigger}
            />
          )}

          {activeTab === "pricing" && (
            <PricingTab 
              token={token} 
              userPlan={user.plan} 
              onUpgradeSuccess={handleUpgradeSuccess} 
            />
          )}

          {activeTab === "profile" && (
            <ProfileTab 
              token={token} 
              user={user} 
              onProfileUpdated={handleProfileUpdated} 
              onUpgradeTrigger={() => setActiveTab("pricing")} 
            />
          )}
        </div>
      </main>

      {/* --- PREMIUM CELEBRATION UPGRADE MODAL --- */}
      {showCelebration && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-amber-500 rounded-3xl p-8 w-full max-w-sm shadow-2xl relative text-center overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-amber-400 via-orange-500 to-amber-300 animate-pulse"></div>
            
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-2xl w-14 h-14 flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8" />
            </div>

            <h3 className="text-white text-lg font-bold leading-tight mb-2">Simulated Payment Succeeded!</h3>
            <p className="text-slate-400 text-xs leading-relaxed mb-6">
              Hooray! Stripe authorized. You are now a premium <strong className="text-white">Pro Plan</strong> subscriber. All daily AI query credits (100/day) and unlimited APK slots have been unlocked!
            </p>

            <button
              onClick={() => setShowCelebration(false)}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-amber-500/20"
            >
              Let's build!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
