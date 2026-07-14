/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Plus, Upload, ShieldCheck, Download, QrCode, FileText, 
  Trash2, X, Globe, Calendar, Smartphone, ChevronDown, ChevronUp, Copy, Check
} from "lucide-react";
import { Apk } from "../types";
import ApkQrCode from "./ApkQrCode";

interface ApkHostingTabProps {
  token: string;
  userPlan: "free" | "pro";
  onUploadCompleted: () => void;
  onUpgradeTrigger: () => void;
}

export default function ApkHostingTab({ token, userPlan, onUploadCompleted, onUpgradeTrigger }: ApkHostingTabProps) {
  const [apks, setApks] = useState<Apk[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Upload Modal States
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [name, setName] = useState("");
  const [packageName, setPackageName] = useState("");
  const [description, setDescription] = useState("");
  const [version, setVersion] = useState("1.0.0");
  const [releaseNotes, setReleaseNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(false);

  // Version Upgrade Modal States
  const [upgradeApk, setUpgradeApk] = useState<Apk | null>(null);
  const [upgradeVersion, setUpgradeVersion] = useState("");
  const [upgradeReleaseNotes, setUpgradeReleaseNotes] = useState("");
  const [upgradeFile, setUpgradeFile] = useState<File | null>(null);

  // QR Code Modal
  const [qrModalApk, setQrModalApk] = useState<Apk | null>(null);
  const [qrVisibleApkId, setQrVisibleApkId] = useState<string | null>(null);

  // Expand states for history
  const [expandedApkId, setExpandedApkId] = useState<string | null>(null);

  // Copy success states
  const [copiedApkId, setCopiedApkId] = useState<string | null>(null);

  useEffect(() => {
    fetchApks();
  }, []);

  const fetchApks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/apks", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setApks(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = (apkId: string) => {
    const appUrl = window.location.origin;
    const downloadUrl = `${appUrl}/api/apks/download/${apkId}`;
    navigator.clipboard.writeText(downloadUrl);
    setCopiedApkId(apkId);
    setTimeout(() => setCopiedApkId(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      // Auto pre-fill name and package guess if they upload standard apk names
      if (!name) {
        const cleanName = file.name.replace(".apk", "").split("-")[0].replace(/_/g, " ");
        setName(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
      }
      if (!packageName) {
        setPackageName(`com.glitchhub.${file.name.replace(".apk", "").replace(/[^a-zA-Z]/g, "").toLowerCase()}`);
      }
    }
  };

  const handleUpgradeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUpgradeFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return setError("Please select an APK file to upload.");
    
    setError(null);
    setUploadProgress(true);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("packageName", packageName);
    formData.append("description", description);
    formData.append("version", version);
    formData.append("releaseNotes", releaseNotes);
    formData.append("file", selectedFile);

    try {
      const res = await fetch("/api/apks/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to host your APK package.");
      }

      // Reset
      setName("");
      setPackageName("");
      setDescription("");
      setVersion("1.0.0");
      setReleaseNotes("");
      setSelectedFile(null);
      setShowUploadModal(false);
      
      fetchApks();
      onUploadCompleted();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploadProgress(false);
    }
  };

  const handleUpgradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!upgradeApk || !upgradeFile) return;

    setUploadProgress(true);
    const formData = new FormData();
    formData.append("version", upgradeVersion);
    formData.append("releaseNotes", upgradeReleaseNotes);
    formData.append("file", upgradeFile);

    try {
      const res = await fetch(`/api/apks/${upgradeApk.id}/version`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to deploy new version.");
      }

      setUpgradeApk(null);
      setUpgradeVersion("");
      setUpgradeReleaseNotes("");
      setUpgradeFile(null);
      fetchApks();
      onUploadCompleted();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploadProgress(false);
    }
  };

  const handleDeleteApk = async (id: string) => {
    if (!confirm("Are you sure you want to completely delete this APK package? This will permanently delete all uploaded files and version histories, and download links will stop working.")) return;
    
    try {
      const res = await fetch(`/api/apks/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setApks(prev => prev.filter(apk => apk.id !== id));
        onUploadCompleted();
      } else {
        const data = await res.json();
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedApkId(expandedApkId === id ? null : id);
  };

  const maxSlots = userPlan === "pro" ? 9999 : 2;

  return (
    <div id="apk-management-container" className="space-y-6 font-sans geom-stripes p-6 md:p-8 rounded-3xl border border-slate-900/50 bg-slate-900/10">
      {/* Upper bar with storage counts and upload trigger */}
      <div className="geom-offset-card relative">
        <div className="geom-offset-card-shadow rounded-2xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 geom-corners">
          <div>
            <h2 className="text-white font-semibold text-base mb-1">APK Hosting Center</h2>
            <p className="text-slate-400 text-xs">
              Upload physical APKs, manage distribution versions, generate live QR codes, and monitor user downloads.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider block font-sans">Storage Used</span>
              <span className="text-sm font-semibold text-slate-300 font-mono">
                {apks.length} / {userPlan === "pro" ? "Unlimited" : "2 APK Slots"}
              </span>
            </div>
            <button
              id="open-upload-modal-btn"
              onClick={() => {
                if (apks.length >= maxSlots) {
                  alert("You've filled your 2 Free APK storage slots. Please upgrade to Pro for unlimited uploads!");
                  onUpgradeTrigger();
                  return;
                }
                setError(null);
                setShowUploadModal(true);
              }}
              className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-xl text-sm transition-all shadow-lg shadow-cyan-500/10 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Upload New APK</span>
            </button>
          </div>
        </div>
      </div>

      {/* Geometric divider */}
      <div className="geom-diagonal-divider">
        <div className="geom-diagonal-node">
          <span>HOSTED_PIPELINES // STABLE_DISTRIBUTIONS</span>
        </div>
      </div>

      {/* APK Cards List */}
      {loading && apks.length === 0 ? (
        <div className="py-20 text-center text-slate-400">
          <div className="animate-spin w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-sm">Retrieving your hosted APK packages...</p>
        </div>
      ) : apks.length === 0 ? (
        <div className="geom-offset-card relative max-w-none">
          <div className="geom-offset-card-shadow rounded-3xl" />
          <div className="relative bg-slate-900 border border-slate-800 border-dashed rounded-3xl p-16 text-center text-slate-500 geom-corners">
            <Upload className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <h3 className="text-slate-300 text-base font-semibold mb-2">No Hosted APK Packages Yet</h3>
            <p className="text-sm max-w-md mx-auto mb-6">
              Easily upload and manage your mobile APKs. We'll generate a secure, shareable download link and QR code instantly!
            </p>
            <button
              id="empty-state-upload-btn"
              onClick={() => setShowUploadModal(true)}
              className="px-5 py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-800/50 text-slate-300 rounded-xl text-sm transition-all font-semibold flex items-center gap-1.5 mx-auto cursor-pointer"
            >
              <Plus className="w-4 h-4 text-cyan-400" />
              Host Your First App
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {apks.map((apk) => {
            const isExpanded = expandedApkId === apk.id;
            return (
              <div key={apk.id} className="geom-offset-card relative">
                <div className="geom-offset-card-shadow rounded-2xl" />
                <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700/80 transition-all overflow-hidden geom-corners">
                  {/* Header info */}
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-cyan-400 flex-shrink-0">
                      <Smartphone className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-white font-semibold text-base truncate">{apk.name}</h3>
                        <span className="px-2.5 py-0.5 bg-cyan-950/40 border border-cyan-800/40 rounded-full text-cyan-400 text-[10px] font-mono">
                          {apk.currentVersion}
                        </span>
                      </div>
                      <p className="text-slate-500 text-xs font-mono mt-0.5 truncate">{apk.packageName}</p>
                      {apk.description && (
                        <p className="text-slate-400 text-xs leading-relaxed mt-2 max-w-2xl">{apk.description}</p>
                      )}
                    </div>
                  </div>

                  {/* Fast Stat block */}
                  <div className="flex items-center gap-6 self-end md:self-auto flex-wrap">
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Total Downloads</span>
                      <span className="text-lg font-bold text-slate-300 font-mono flex items-center gap-1.5 sm:justify-end">
                        <Download className="w-4 h-4 text-slate-500" />
                        {apk.downloadCount}
                      </span>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Today</span>
                      <span className="text-lg font-bold text-slate-400 font-mono sm:justify-end block">
                        +{apk.downloadsToday}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom interactive shelf */}
                <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      id={`copy-link-btn-${apk.id}`}
                      onClick={() => handleCopyLink(apk.id)}
                      className="px-3 py-1.5 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedApkId === apk.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied Link!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Distribution Link</span>
                        </>
                      )}
                    </button>
                    <button
                      id={`generate-qr-btn-${apk.id}`}
                      onClick={() => setQrVisibleApkId(qrVisibleApkId === apk.id ? null : apk.id)}
                      className={`px-3 py-1.5 border rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
                        qrVisibleApkId === apk.id
                          ? "bg-cyan-500/10 border-cyan-500/50 text-cyan-400"
                          : "bg-slate-950 border-slate-800 hover:border-slate-700 hover:bg-slate-900 text-slate-400 hover:text-white"
                      }`}
                    >
                      <QrCode className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Generate QR</span>
                    </button>
                    <button
                      id={`upgrade-version-btn-${apk.id}`}
                      onClick={() => {
                        setUpgradeApk(apk);
                        setUpgradeVersion(incrementVersion(apk.currentVersion));
                        setUpgradeReleaseNotes("");
                      }}
                      className="px-3 py-1.5 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-violet-400" />
                      <span>Deploy Upgrade</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      id={`toggle-versions-${apk.id}`}
                      onClick={() => toggleExpand(apk.id)}
                      className="text-slate-500 hover:text-white text-xs font-semibold flex items-center gap-1 focus:outline-none transition-colors"
                    >
                      <span>Version History ({apk.versions?.length || 0})</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      id={`delete-apk-btn-${apk.id}`}
                      onClick={() => handleDeleteApk(apk.id)}
                      className="text-slate-600 hover:text-red-400 p-1 rounded transition-colors"
                      title="Completely delete APK package"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Inline QR Code Generator panel */}
                {qrVisibleApkId === apk.id && (
                  <div className="mt-4 p-4 border border-cyan-500/20 bg-slate-950/40 rounded-2xl flex flex-col sm:flex-row items-center gap-4 geom-corners">
                    <div className="flex-shrink-0">
                      <ApkQrCode apkId={apk.id} size={130} />
                    </div>
                    <div className="space-y-2 text-center sm:text-left">
                      <h4 className="text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center sm:justify-start gap-1.5 font-sans">
                        <QrCode className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                        Download QR Generated
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed max-w-md">
                        This QR code directs to the distribution download link for <span className="text-slate-300 font-mono">v{apk.currentVersion}</span>. Scan with any mobile device to trigger the APK download directly from your Hub.
                      </p>
                      <div className="flex justify-center sm:justify-start">
                        <span className="px-2.5 py-0.5 bg-slate-950 border border-slate-800 rounded-md font-mono text-[10px] text-slate-500">
                          Secure Matrix (geom-corners)
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Version History Drawer section */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-800/50 grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Version history logs (column span 8) */}
                    <div className="md:col-span-8 space-y-3 bg-slate-950/20 rounded-xl p-4">
                      <h4 className="text-slate-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-cyan-500" />
                        Version Deployment Logs
                      </h4>
                      <div className="space-y-2">
                        {apk.versions && apk.versions.map((ver) => (
                          <div key={ver.id} className="flex items-start justify-between bg-slate-950/50 border border-slate-800/50 rounded-xl p-3 text-xs">
                            <div className="min-w-0 pr-4 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-slate-300 font-mono">v{ver.version}</span>
                                <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(ver.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-slate-400 font-sans"><span className="text-slate-500">Notes:</span> {ver.releaseNotes}</p>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Downloads</span>
                              <span className="font-mono text-slate-300 font-semibold">{ver.downloadCount}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* QR Code Quick Share panel (column span 4) */}
                    <div className="md:col-span-4 bg-slate-950/20 border border-slate-800/40 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                      <h4 className="text-slate-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 mb-3 self-start font-mono">
                        <QrCode className="w-3.5 h-3.5 text-cyan-500" />
                        Instant Scan
                      </h4>
                      <div className="mb-3">
                        <ApkQrCode apkId={apk.id} size={110} />
                      </div>
                      <p className="text-[10px] text-slate-400 leading-tight font-sans">
                        Scan with your device camera to download directly!
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    )}

      {/* MODAL 1: Upload APK Package Form */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-xl shadow-2xl relative geom-corners">
            <button
              onClick={() => {
                setShowUploadModal(false);
                setSelectedFile(null);
              }}
              className="absolute top-4 right-4 text-slate-500 hover:text-white p-1 rounded-full bg-slate-950/50 hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-cyan-950 border border-cyan-800 rounded-xl text-cyan-400">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">Deploy App Bundle</h3>
                <p className="text-slate-400 text-xs">Package physical APK, set details and make it live instantly.</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-950/40 border border-red-800/50 rounded-xl text-red-200 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div className="border border-dashed border-slate-800 bg-slate-950 rounded-2xl p-6 text-center cursor-pointer hover:border-slate-700 transition-all relative">
                <input
                  id="apk-file-input"
                  type="file"
                  accept=".apk"
                  required
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="space-y-2 pointer-events-none">
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl w-12 h-12 flex items-center justify-center mx-auto text-cyan-400">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  {selectedFile ? (
                    <div>
                      <p className="text-slate-200 text-sm font-semibold truncate max-w-xs mx-auto">
                        {selectedFile.name}
                      </p>
                      <p className="text-slate-500 text-xs">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to host
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-slate-300 text-sm font-medium">Select APK application file</p>
                      <p className="text-slate-500 text-xs mt-1">Tap to select or drop .apk file (max 100MB)</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase">App Name</label>
                  <input
                    id="upload-app-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., PixelPulse Launcher"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase">Package Name (Identifier)</label>
                  <input
                    id="upload-package-name"
                    type="text"
                    required
                    value={packageName}
                    onChange={(e) => setPackageName(e.target.value)}
                    placeholder="e.g., com.pixelpulse.launcher"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase">Initial Version</label>
                  <input
                    id="upload-version"
                    type="text"
                    required
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="e.g., 1.0.0"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase">Release Note summary</label>
                  <input
                    id="upload-release-notes"
                    type="text"
                    value={releaseNotes}
                    onChange={(e) => setReleaseNotes(e.target.value)}
                    placeholder="e.g., First stable release"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase">App Description</label>
                  <textarea
                    id="upload-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Write a brief overview describing what your app does..."
                    rows={2}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all resize-none font-sans"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadModal(false);
                    setSelectedFile(null);
                  }}
                  className="px-4 py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-800/50 text-slate-400 hover:text-white rounded-xl text-sm transition-colors font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="submit-apk-btn"
                  type="submit"
                  disabled={uploadProgress}
                  className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {uploadProgress ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Uploading Bundle...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Host Package</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Deploy Upgrade Form */}
      {upgradeApk && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative geom-corners">
            <button
              onClick={() => {
                setUpgradeApk(null);
                setUpgradeFile(null);
              }}
              className="absolute top-4 right-4 text-slate-500 hover:text-white p-1 rounded-full bg-slate-950/50 hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-violet-950 border border-violet-800 rounded-xl text-violet-400">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">Deploy Version Upgrade</h3>
                <p className="text-slate-400 text-xs">Upgrading {upgradeApk.name}</p>
              </div>
            </div>

            <form onSubmit={handleUpgradeSubmit} className="space-y-4">
              <div className="border border-dashed border-slate-800 bg-slate-950 rounded-2xl p-5 text-center cursor-pointer hover:border-slate-700 transition-all relative">
                <input
                  id="upgrade-file-input"
                  type="file"
                  accept=".apk"
                  required
                  onChange={handleUpgradeFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="space-y-1 pointer-events-none">
                  <Smartphone className="w-5 h-5 text-violet-400 mx-auto mb-1" />
                  {upgradeFile ? (
                    <div>
                      <p className="text-slate-200 text-xs font-semibold truncate max-w-xs mx-auto">
                        {upgradeFile.name}
                      </p>
                      <p className="text-slate-500 text-[10px]">
                        {(upgradeFile.size / (1024 * 1024)).toFixed(2)} MB • Selected
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-slate-300 text-xs font-medium">Select upgraded APK file</p>
                      <p className="text-slate-500 text-[10px] mt-0.5">Tap to select or drop file</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1 uppercase">Upgrade Version Code</label>
                  <input
                    id="upgrade-version-code"
                    type="text"
                    required
                    value={upgradeVersion}
                    onChange={(e) => setUpgradeVersion(e.target.value)}
                    placeholder="e.g., 1.0.1"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1 uppercase">What's New (Release Notes)</label>
                  <textarea
                    id="upgrade-release-notes-textarea"
                    required
                    value={upgradeReleaseNotes}
                    onChange={(e) => setUpgradeReleaseNotes(e.target.value)}
                    placeholder="e.g., Solved launch layouts crashes, speed optimizations..."
                    rows={2}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-all resize-none font-sans"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setUpgradeApk(null);
                    setUpgradeFile(null);
                  }}
                  className="px-4 py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-800/50 text-slate-400 hover:text-white rounded-xl text-sm transition-colors font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="submit-upgrade-btn"
                  type="submit"
                  disabled={uploadProgress}
                  className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl text-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {uploadProgress ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Deploying Upgrade...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Publish Upgrade</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Show QR Code / Public Link Details */}
      {qrModalApk && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative text-center geom-corners">
            <button
              onClick={() => setQrModalApk(null)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white p-1 rounded-full bg-slate-950/50 hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <QrCode className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
            <h3 className="text-white font-bold text-base mb-1">Instant QR Download</h3>
            <p className="text-slate-400 text-xs mb-6 px-4">
              Scan this QR code with any mobile device camera to download the APK directly from your Hub!
            </p>

            <div className="mb-6 flex justify-center">
              <ApkQrCode apkId={qrModalApk.id} size={180} />
            </div>

            <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 text-left font-mono text-[10px] text-slate-400 flex items-center justify-between mb-4">
              <span className="truncate max-w-[200px]">
                {window.location.origin}/api/apks/download/{qrModalApk.id}
              </span>
              <button
                onClick={() => handleCopyLink(qrModalApk.id)}
                className="p-1.5 hover:bg-slate-800 rounded text-slate-300 transition-colors"
              >
                {copiedApkId === qrModalApk.id ? "Copied" : "Copy"}
              </button>
            </div>

            <button
              onClick={() => setQrModalApk(null)}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-xl text-sm transition-all font-semibold border border-slate-800 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Simple version incrementation guess helper
function incrementVersion(ver: string): string {
  const parts = ver.split(".");
  if (parts.length === 3) {
    const last = parseInt(parts[2]);
    if (!isNaN(last)) {
      parts[2] = (last + 1).toString();
      return parts.join(".");
    }
  }
  return ver + ".1";
}
