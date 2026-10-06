import React, { useState, useEffect } from "react";
import { Smartphone, Download, X, Check, Apple, Terminal, Sparkles, ShieldCheck } from "lucide-react";
import { copyText } from "../utils/api";

interface AppDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AppDownloadModal: React.FC<AppDownloadModalProps> = ({ isOpen, onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [activeTab, setActiveTab] = useState<"pwa" | "apk">("pwa");
  const [copiedCmd, setCopiedCmd] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const handleInstallPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      alert("To install on mobile:\n\n• iOS (Safari): Tap Share button ➔ 'Add to Home Screen'\n• Android (Chrome): Tap '⋮' menu ➔ 'Install App' or 'Add to Home Screen'");
    }
  };

  const copyCapacitorCommands = async () => {
    const commands = `npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "SPARK Learn" "com.spark.learnapp" --web-dir dist
npm run build
npx cap add android
npx cap open android`;
    if (await copyText(commands)) {
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 3000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg bg-slate-900 border-2 border-fuchsia-500/40 rounded-3xl p-5 sm:p-8 shadow-2xl shadow-fuchsia-500/20 text-slate-100 max-h-[88dvh] overflow-y-auto overscroll-contain">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-fuchsia-950 border border-fuchsia-500/50 text-fuchsia-400">
              <Smartphone className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-300 via-pink-300 to-cyan-300">
                Download SPARK Mobile App
              </h3>
              <p className="text-xs text-slate-400">Install directly onto Android, iPhone or PC</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex rounded-xl bg-slate-950 p-1 mb-5 border border-slate-800">
          <button
            onClick={() => setActiveTab("pwa")}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "pwa"
                ? "bg-fuchsia-500 text-slate-950 shadow-md shadow-fuchsia-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Download className="w-4 h-4" />
            Instant Web App (PWA)
          </button>
          <button
            onClick={() => setActiveTab("apk")}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "apk"
                ? "bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Terminal className="w-4 h-4" />
            Native Android APK / iOS
          </button>
        </div>

        {activeTab === "pwa" ? (
          <div className="space-y-4">
            {/* Install Button */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-fuchsia-950/60 to-slate-950 border border-fuchsia-500/30 text-center">
              <ShieldCheck className="w-10 h-10 text-fuchsia-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-fuchsia-200 mb-1">
                {isInstalled ? "App Installed on Device!" : "Install Fullscreen App (No Store Needed)"}
              </h4>
              <p className="text-xs text-slate-300 mb-4 max-w-sm mx-auto">
                {isInstalled
                  ? "SPARK is running as a standalone mobile application."
                  : "No app store needed. Adds SPARK to your home screen and opens full screen like a normal app."}
              </p>

              <button
                onClick={handleInstallPWA}
                className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-fuchsia-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                {deferredPrompt ? "Install SPARK App Now" : "Install / Add to Home Screen"}
              </button>
            </div>

            {/* Platform Manual Guides */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2 mb-1 text-cyan-300 font-bold">
                  <Smartphone className="w-4 h-4" /> Android (Chrome)
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-400 text-[11px]">
                  <li>Tap three dots <span className="font-mono text-slate-200">⋮</span> in Chrome</li>
                  <li>Select <strong className="text-slate-200">"Install App"</strong> or <strong className="text-slate-200">"Add to Home Screen"</strong></li>
                  <li>Launch SPARK from your home screen icon!</li>
                </ol>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2 mb-1 text-fuchsia-300 font-bold">
                  <Apple className="w-4 h-4" /> iPhone / iPad (Safari)
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-400 text-[11px]">
                  <li>Open app in <strong className="text-slate-200">Safari</strong> browser</li>
                  <li>Tap the <strong className="text-slate-200">Share</strong> button (square with arrow)</li>
                  <li>Scroll down and tap <strong className="text-slate-200">"Add to Home Screen"</strong></li>
                </ol>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/30">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-cyan-300 font-bold">
                  <Terminal className="w-4 h-4" /> Export Native Android .APK (Capacitor)
                </div>
                <button
                  onClick={copyCapacitorCommands}
                  className="px-2.5 py-1 rounded-lg bg-cyan-950 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-900 font-mono text-[10px] flex items-center gap-1"
                >
                  {copiedCmd ? <Check className="w-3 h-3 text-green-400" /> : null}
                  {copiedCmd ? "Copied!" : "Copy Build Script"}
                </button>
              </div>

              <p className="text-[11px] text-slate-400 mb-3">
                To compile this project into a standalone Android APK file or iOS app bundle using Capacitor:
              </p>

              <pre className="p-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-[11px] text-cyan-200 overflow-x-auto whitespace-pre leading-relaxed select-all">
                {`# 1. Install Capacitor CLI
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2. Initialize App Bundle
npx cap init "SPARK Learn" "com.spark.learnapp" --web-dir dist

# 3. Build & Sync Native Project
npm run build
npx cap add android
npx cap open android`}
              </pre>
            </div>

            <p className="text-[11px] text-slate-400 text-center">
              Android Studio will open the project, allowing you to generate a signed <code className="text-fuchsia-300">.apk</code> or Google Play Store bundle!
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" /> Standalone Mobile Engine v2.4
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
