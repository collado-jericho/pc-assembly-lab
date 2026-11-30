/* =========================================================
   INSTALL BUTTON
   Lets players install VirtuRig as an app so it works offline.
   Uses the browser's install prompt (Chrome / Edge / Android).
   Other browsers get short instructions instead.
========================================================= */

import { useEffect, useState } from "react";

/* Catch the browser's install prompt as early as possible
   (this runs as soon as the file is imported, before the menu shows) */
let deferredPrompt = null;
const listeners = new Set();

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // stop the browser's own mini-banner; we use our button
    deferredPrompt = e;
    listeners.forEach((fn) => fn("available"));
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    listeners.forEach((fn) => fn("installed"));
  });
}

const isInstalledApp = () =>
  window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

const isIOS = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

export default function InstallButton() {
  const [canPrompt, setCanPrompt] = useState(!!deferredPrompt);
  const [installed, setInstalled] = useState(isInstalledApp());
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const onChange = (status) => {
      if (status === "available") setCanPrompt(true);
      if (status === "installed") {
        setCanPrompt(false);
        setInstalled(true);
      }
    };
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  }, []);

  const handleClick = async () => {
    // Chrome / Edge / Android: open the real install window
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      setCanPrompt(false);
      if (outcome === "accepted") setInstalled(true);
      return;
    }
    // Other browsers: show how to install manually
    setShowHelp((v) => !v);
  };

  /* ★ Text shown when VirtuRig is already installed */
  if (installed) {
    return (
      <div className="install-wrap">
        <span className="install-done">✓ Installed, works offline</span>
      </div>
    );
  }

  return (
    <div className="install-wrap">
      {/* ★ Button text */}
      <button className="flow-download-btn install-btn" onClick={handleClick}>
        ⬇ Install VirtuRig (works offline)
      </button>

      {showHelp && !canPrompt && (
        <p className="install-help">
          {isIOS()
            ? "On iPhone/iPad: tap the Share button, then \"Add to Home Screen\"."
            : "Open your browser menu (⋮ or ⋯) and choose \"Install VirtuRig\" or \"Install app\". Works best in Chrome or Edge."}
        </p>
      )}
    </div>
  );
}