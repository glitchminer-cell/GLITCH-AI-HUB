/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Markdown from "react-markdown";
import { 
  Sparkles, Send, Copy, Download, History, Trash2, 
  BookOpen, Mail, Smartphone, RefreshCw, AlertTriangle, ArrowRight, Check
} from "lucide-react";
import { AiChat } from "../types";

interface AiChatTabProps {
  token: string;
  userPlan: "free" | "pro";
  onQueryCompleted: () => void;
  onUpgradeTrigger: () => void;
}

type TemplateType = "chat" | "blog" | "email" | "description" | "release_notes";

export default function AiChatTab({ token, userPlan, onQueryCompleted, onUpgradeTrigger }: AiChatTabProps) {
  const [activeTemplate, setActiveTemplate] = useState<TemplateType>("chat");
  const [history, setHistory] = useState<AiChat[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  // Input fields for templates
  const [prompt, setPrompt] = useState("");
  const [blogTitle, setBlogTitle] = useState("");
  const [blogKeywords, setBlogKeywords] = useState("");
  const [emailProduct, setEmailProduct] = useState("");
  const [emailPromo, setEmailPromo] = useState("");
  const [appName, setAppName] = useState("");
  const [appFeatures, setAppFeatures] = useState("");
  const [appCategory, setAppCategory] = useState("Utilities");
  const [releaseVersion, setReleaseVersion] = useState("1.0.0");
  const [releaseNotesRaw, setReleaseNotesRaw] = useState("");

  // Active output
  const [activeResponse, setActiveResponse] = useState<string | null>(null);
  const [activePromptLabel, setActivePromptLabel] = useState<string>("");

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/ai/chats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Failed to load AI history", err);
    }
  };

  const handleCopy = () => {
    if (!activeResponse) return;
    navigator.clipboard.writeText(activeResponse);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!activeResponse) return;
    const blob = new Blob([activeResponse], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeTemplate}_copy_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteHistory = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this response from your history?")) return;
    try {
      const res = await fetch(`/api/ai/chats/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setHistory(prev => prev.filter(c => c.id !== id));
        if (history.length > 0 && id === history[0].id) {
          setActiveResponse(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    let finalPrompt = "";
    let finalLabel = "";

    switch (activeTemplate) {
      case "chat":
        finalPrompt = prompt;
        finalLabel = "Conversational Chat";
        break;
      case "blog":
        if (!blogTitle) return setError("Blog title is required.");
        finalPrompt = `Write an optimized blog post copy draft. 
Title: ${blogTitle}
Keywords to target: ${blogKeywords || "None"}
Please write a well-formatted, SEO-optimized blog copy including introduction, body paragraphs with bullet points, and a catchy conclusion.`;
        finalLabel = `Blog Post: ${blogTitle}`;
        break;
      case "email":
        if (!emailProduct) return setError("Product or promo name is required.");
        finalPrompt = `Write a high-converting promotional email campaign draft.
Product/Service: ${emailProduct}
Key Offer Details: ${emailPromo || "Standard Pricing"}
Format this email with an attention-grabbing subject line, a clear value proposition, and a compelling call-to-action button outline.`;
        finalLabel = `Promo Email: ${emailProduct}`;
        break;
      case "description":
        if (!appName) return setError("App Name is required.");
        finalPrompt = `Create a highly professional and engaging App Store & Play Store descriptive copy.
App Name: ${appName}
App Category: ${appCategory}
Key Features: ${appFeatures || "General utility features"}
Include a snappy tagline, a feature-focused value list, and keyword terms optimized for mobile search rankings.`;
        finalLabel = `App Store Description: ${appName}`;
        break;
      case "release_notes":
        if (!releaseVersion) return setError("Version number is required.");
        finalPrompt = `Generate polished release notes for version ${releaseVersion}.
Detailed changes: ${releaseNotesRaw || "Under-the-hood optimization and performance fixes"}
Make them look excited and professional for general app users, with clear sections like: 🚀 New Features, 🔧 Fixes, and 📈 Under-the-Hood.`;
        finalLabel = `Release Notes v${releaseVersion}`;
        break;
    }

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          prompt: finalPrompt,
          category: activeTemplate === "chat" ? "General" : activeTemplate === "blog" ? "Blog" : activeTemplate === "email" ? "Email" : "Social",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 429) {
          throw new Error("LIMIT_REACHED");
        }
        throw new Error(data.error || "Generation failed.");
      }

      setActiveResponse(data.response);
      setActivePromptLabel(finalLabel);
      setPrompt(""); // Clear input
      fetchHistory();
      onQueryCompleted();
    } catch (err: any) {
      if (err.message === "LIMIT_REACHED") {
        setError("You've hit your daily limit of Free credits. Upgrade to the Pro plan now for 100 queries/day and premium models!");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const selectHistoryItem = (item: AiChat) => {
    setActiveResponse(item.response);
    let label = item.prompt.substring(0, 40) + (item.prompt.length > 40 ? "..." : "");
    if (item.category === "Blog") label = "Blog Post Output";
    if (item.category === "Email") label = "Promo Email Draft";
    if (item.category === "Social") label = "Marketing/Store Listing Copy";
    setActivePromptLabel(label);
  };

  return (
    <div id="ai-generator-module" className="space-y-6 font-sans">
      {/* Visual Header Block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-white font-semibold text-base">Gemini Content Copywriter</h2>
          <p className="text-slate-400 text-xs">Instantly draft marketing blogs, app descriptions, store listings, and release logs utilizing server-side Gemini.</p>
        </div>
      </div>

      {/* Crisp Geometric Divider */}
      <div className="geom-diagonal-divider !my-4">
        <div className="geom-diagonal-node">
          <span>AI_ENGINE // LLM_COPYWRITING_PIPELINE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar: Generator Mode Selectors */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 geom-corners relative">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            AI Content Generators
          </h2>
          <div className="space-y-1.5">
            <button
              id="template-chat-btn"
              onClick={() => { setActiveTemplate("chat"); setError(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                activeTemplate === "chat"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 border border-cyan-500/30 text-white"
                  : "border border-transparent text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Send className="w-4 h-4 text-cyan-400" />
              Free-form AI Assistant
            </button>

            <button
              id="template-blog-btn"
              onClick={() => { setActiveTemplate("blog"); setError(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                activeTemplate === "blog"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 border border-cyan-500/30 text-white"
                  : "border border-transparent text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <BookOpen className="w-4 h-4 text-emerald-400" />
              Blog Copywriter
            </button>

            <button
              id="template-email-btn"
              onClick={() => { setActiveTemplate("email"); setError(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                activeTemplate === "email"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 border border-cyan-500/30 text-white"
                  : "border border-transparent text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Mail className="w-4 h-4 text-fuchsia-400" />
              Promo Email Writer
            </button>

            <button
              id="template-desc-btn"
              onClick={() => { setActiveTemplate("description"); setError(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                activeTemplate === "description"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 border border-cyan-500/30 text-white"
                  : "border border-transparent text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Smartphone className="w-4 h-4 text-amber-400" />
              App Store Listing Builder
            </button>

            <button
              id="template-release-btn"
              onClick={() => { setActiveTemplate("release_notes"); setError(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                activeTemplate === "release_notes"
                  ? "bg-gradient-to-r from-cyan-500/10 to-violet-500/10 border border-cyan-500/30 text-white"
                  : "border border-transparent text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Sparkles className="w-4 h-4 text-pink-400" />
              Mobile Release Notes
            </button>
          </div>
        </div>

        {/* History Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 geom-corners-violet relative">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <History className="w-4 h-4 text-violet-400" />
              Generation History
            </h2>
            <button 
              onClick={fetchHistory}
              className="text-slate-500 hover:text-white p-1 rounded transition-colors"
              title="Refresh history"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
          
          {history.length === 0 ? (
            <div className="text-center py-6 text-slate-600 text-xs italic border border-dashed border-slate-800 rounded-xl">
              No previous AI generations
            </div>
          ) : (
            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
              {history.map((item) => (
                <div
                  key={item.id}
                  onClick={() => selectHistoryItem(item)}
                  className="group flex items-center justify-between p-3 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 rounded-xl cursor-pointer transition-all"
                >
                  <div className="flex-1 min-w-0 pr-2">
                    <p className="text-slate-300 text-xs font-medium truncate">
                      {item.category === "General" ? item.prompt : `${item.category} Copy`}
                    </p>
                    <span className="text-[10px] text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteHistory(item.id, e)}
                    className="text-slate-600 hover:text-red-400 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Content Area: Prompt Form and Code/Copy Output Viewer */}
      <div className="lg:col-span-8 space-y-6">
        {/* Active Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 geom-corners relative">
          <form onSubmit={handleGenerate} className="space-y-4">
            {activeTemplate === "chat" && (
              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Prompt Assistant</label>
                <textarea
                  id="chat-prompt-textarea"
                  required
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ask me anything: e.g., 'What are 5 creative offline app mechanics?' or 'Translate this release block into Portuguese'..."
                  rows={4}
                  className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all resize-none font-sans"
                />
              </div>
            )}

            {activeTemplate === "blog" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Blog Post Title</label>
                  <input
                    id="blog-title-input"
                    type="text"
                    required
                    value={blogTitle}
                    onChange={(e) => setBlogTitle(e.target.value)}
                    placeholder="e.g., Why Localized App Distribution is Key to Mobile Growth"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">SEO Target Keywords (comma separated)</label>
                  <input
                    id="blog-keywords-input"
                    type="text"
                    value={blogKeywords}
                    onChange={(e) => setBlogKeywords(e.target.value)}
                    placeholder="e.g., android growth, apk distribution, creator hub"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
              </div>
            )}

            {activeTemplate === "email" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Product/Campaign Name</label>
                  <input
                    id="email-product-input"
                    type="text"
                    required
                    value={emailProduct}
                    onChange={(e) => setEmailProduct(e.target.value)}
                    placeholder="e.g., PixelPulse Launcher Pro Edition"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Core Promotion or Offer Details</label>
                  <textarea
                    id="email-promo-textarea"
                    value={emailPromo}
                    onChange={(e) => setEmailPromo(e.target.value)}
                    placeholder="e.g., 40% Off Lifetime access this weekend only, unlock exclusive material design widgets..."
                    rows={2}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all resize-none font-sans"
                  />
                </div>
              </div>
            )}

            {activeTemplate === "description" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">App Name</label>
                  <input
                    id="app-name-input"
                    type="text"
                    required
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder="e.g., BatterySaver Premium"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">App Category</label>
                  <select
                    id="app-category-select"
                    value={appCategory}
                    onChange={(e) => setAppCategory(e.target.value)}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  >
                    <option>Utilities</option>
                    <option>Productivity</option>
                    <option>Games</option>
                    <option>Personalization</option>
                    <option>Entertainment</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Core Features & Benefits</label>
                  <textarea
                    id="app-features-textarea"
                    value={appFeatures}
                    onChange={(e) => setAppFeatures(e.target.value)}
                    placeholder="e.g., Background sleep engine, interactive widgets, customizable widgets, dark theme support, detailed telemetry statistics..."
                    rows={3}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all resize-none font-sans"
                  />
                </div>
              </div>
            )}

            {activeTemplate === "release_notes" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">App Version</label>
                  <input
                    id="release-version-input"
                    type="text"
                    required
                    value={releaseVersion}
                    onChange={(e) => setReleaseVersion(e.target.value)}
                    placeholder="e.g., 2.1.0"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Technical Release Log (fixes, edits, features)</label>
                  <input
                    id="release-notes-raw-input"
                    type="text"
                    value={releaseNotesRaw}
                    onChange={(e) => setReleaseNotesRaw(e.target.value)}
                    placeholder="e.g., Fixed crash in dashboard widget, optimized sqlite fetch, added custom theme toggle"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                id="generate-content-btn"
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-xl text-sm transition-all shadow-lg shadow-cyan-500/10 hover:shadow-cyan-500/20 active:scale-[0.98] flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Engaging Gemini Brain...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Creative Copy</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Display Output Response Area */}
        {error ? (
          <div className="p-6 bg-red-950/20 border border-red-900/50 rounded-2xl">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-red-950 border border-red-800 rounded-lg text-red-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="text-white text-sm font-semibold">Generation Halted</h3>
                <p className="text-red-200 text-xs leading-relaxed font-sans">{error}</p>
                {error.includes("Daily query limit reached") || error.includes("LIMIT_REACHED") ? (
                  <button
                    onClick={onUpgradeTrigger}
                    className="mt-3 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold rounded-lg text-xs tracking-wider uppercase transition-all flex items-center gap-1.5 shadow"
                  >
                    Upgrade to Pro Plan
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : activeResponse ? (
          <div className="geom-offset-card relative">
            <div className="geom-offset-card-shadow rounded-2xl" />
            <div className="relative bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl geom-corners">
              <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-400">Output Generated</span>
                  <h3 className="text-white text-xs font-semibold font-mono truncate max-w-[280px] sm:max-w-md">
                    {activePromptLabel}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    id="copy-to-clipboard-btn"
                    onClick={handleCopy}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                    title="Copy to clipboard"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    id="download-copy-btn"
                    onClick={handleDownload}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                    title="Download as text file"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save .TXT</span>
                  </button>
                </div>
              </div>
              <div className="p-6 text-slate-300 leading-relaxed text-sm bg-slate-950/30">
                <div className="markdown-body prose prose-invert prose-cyan prose-sm max-w-none">
                  <Markdown>{activeResponse}</Markdown>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 border-dashed rounded-2xl p-12 text-center text-slate-500 geom-corners relative">
            <Sparkles className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <h3 className="text-slate-300 text-sm font-semibold mb-1">Your generated copy will appear here</h3>
            <p className="text-xs max-w-md mx-auto">
              Select an AI generator template from the left side, enter details, and hit Generate to output optimized copy utilizing server-side Gemini.
            </p>
          </div>
        )}
      </div>
    </div>
  </div>
  );
}
