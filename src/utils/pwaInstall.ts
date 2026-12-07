export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

type Listener = (promptEvent: BeforeInstallPromptEvent | null) => void;

let deferredPromptEvent: BeforeInstallPromptEvent | null = null;
const listeners = new Set<Listener>();
let initialized = false;

function notifyListeners() {
  for (const listener of listeners) {
    listener(deferredPromptEvent);
  }
}

export function initPWAInstallListener(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPromptEvent = event as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPromptEvent = null;
    notifyListeners();
  });
}

export function getDeferredInstallPrompt(): BeforeInstallPromptEvent | null {
  return deferredPromptEvent;
}

export function clearDeferredInstallPrompt(): void {
  deferredPromptEvent = null;
  notifyListeners();
}

export function subscribeToInstallPrompt(listener: Listener): () => void {
  listeners.add(listener);
  listener(deferredPromptEvent);
  return () => {
    listeners.delete(listener);
  };
}
