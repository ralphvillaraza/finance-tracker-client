import React, { useEffect, useState } from 'react';
import { Download, Share } from 'lucide-react';
import {
  BeforeInstallPromptEvent,
  clearDeferredInstallPrompt,
  initPWAInstallListener,
  subscribeToInstallPrompt,
} from '../../utils/pwaInstall';

interface InstallAppButtonProps {
  isDarkMode: boolean;
}

function checkIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const standaloneMedia = window.matchMedia?.('(display-mode: standalone)').matches;
  const iosStandalone =
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return Boolean(standaloneMedia || iosStandalone);
}

function checkIsIOSSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIOSDevice =
    /iphone|ipad|ipod/i.test(ua) ||
    (/macintosh/i.test(ua) && window.navigator.maxTouchPoints > 1);
  const isSafari = /safari/i.test(ua);
  const isOtherBrowserOnIOS = /crios|fxios|edgios|opios/i.test(ua);
  return isIOSDevice && isSafari && !isOtherBrowserOnIOS;
}

export const InstallAppButton: React.FC<InstallAppButtonProps> = ({ isDarkMode }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => checkIsStandalone());
  const [isIOSSafari] = useState<boolean>(() => checkIsIOSSafari());
  const [isPrompting, setIsPrompting] = useState(false);

  useEffect(() => {
    initPWAInstallListener();
    const unsubscribe = subscribeToInstallPrompt(setDeferredPrompt);

    const mediaQuery = window.matchMedia?.('(display-mode: standalone)');
    const handleMediaChange = () => setIsStandalone(checkIsStandalone());
    const handleAppInstalled = () => {
      setIsStandalone(true);
      clearDeferredInstallPrompt();
    };

    mediaQuery?.addEventListener?.('change', handleMediaChange);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      unsubscribe();
      mediaQuery?.removeEventListener?.('change', handleMediaChange);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (isStandalone) {
    return null;
  }

  if (isIOSSafari) {
    return (
      <div
        className={`pt-4 border-t flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between ${
          isDarkMode ? 'border-white/[0.06]' : 'border-slate-100'
        }`}
      >
        <div>
          <div className={`text-sm font-medium ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
            Install FinanceTracker App
          </div>
          <div
            className={`mt-0.5 flex flex-wrap items-center gap-1.5 text-xs ${
              isDarkMode ? 'text-stone-400' : 'text-slate-500'
            }`}
          >
            <span>Tap</span>
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-medium ${
                isDarkMode
                  ? 'border-white/[0.1] bg-white/[0.05] text-stone-200'
                  : 'border-slate-200 bg-[#F4F7FA] text-slate-700'
              }`}
            >
              <Share className="h-3 w-3 text-[#2563EB]" />
              Share
            </span>
            <span>then select</span>
            <strong className={isDarkMode ? 'text-stone-200' : 'text-slate-700'}>
              &ldquo;Add to Home Screen&rdquo;
            </strong>
          </div>
        </div>
      </div>
    );
  }

  if (!deferredPrompt) {
    return null;
  }

  const handleInstallClick = async () => {
    setIsPrompting(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsStandalone(true);
      }
      clearDeferredInstallPrompt();
    } finally {
      setIsPrompting(false);
    }
  };

  return (
    <div
      className={`pt-4 border-t flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
        isDarkMode ? 'border-white/[0.06]' : 'border-slate-100'
      }`}
    >
      <div>
        <div className={`text-sm font-medium ${isDarkMode ? 'text-[#f5f5f4]' : 'text-slate-900'}`}>
          Install FinanceTracker App
        </div>
        <div className={`text-xs ${isDarkMode ? 'text-stone-400' : 'text-slate-500'}`}>
          Add FinanceTracker to your home screen or desktop for a standalone app experience
        </div>
      </div>

      <button
        type="button"
        disabled={isPrompting}
        onClick={handleInstallClick}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm self-start transition-colors hover:bg-blue-700 disabled:opacity-60"
      >
        <Download className="h-4 w-4" />
        <span>{isPrompting ? 'Opening...' : 'Install App'}</span>
      </button>
    </div>
  );
};
