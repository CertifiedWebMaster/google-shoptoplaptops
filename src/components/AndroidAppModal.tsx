import { useState } from 'react';
import { Check, Copy, Download, Smartphone, X } from 'lucide-react';
import { playPanelClose, playPromoSuccess } from '../utils/soundEffects';

interface AndroidAppModalProps {
  isOpen: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
  onClose: () => void;
}

export function AndroidAppModal({
  isOpen,
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
  onClose,
}: AndroidAppModalProps) {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [installing, setInstalling] = useState(false);

  if (!isOpen) return null;

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://shoplaptopsonline.com';
  const manifestUrl = `${origin}/manifest.webmanifest`;
  const bubblewrapCmd = `npx @bubblewrap/cli init --manifest=${manifestUrl}`;

  const handleClose = () => {
    playPanelClose();
    onClose();
  };

  const handleDirectInstall = async () => {
    setInstalling(true);
    try {
      const accepted = await onInstall();
      if (accepted) {
        playPromoSuccess();
        onClose();
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(bubblewrapCmd);
      playPromoSuccess();
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="android-app-modal-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[#14532D] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#14532D] bg-[#050806] px-6 py-5 text-white">
          <div className="flex items-start gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Shop Laptops Online Android app icon"
              className="h-12 w-12 shrink-0 rounded-xl border border-[#39FF14]/50 object-cover"
            />
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#39FF14] uppercase">
                Android App &amp; Mobile PWA
              </p>
              <h2
                id="android-app-modal-title"
                className="font-display mt-0.5 text-xl font-bold text-white"
              >
                Install Shop Laptops Online
              </h2>
              <p className="mt-0.5 text-xs text-neutral-300">
                Full-screen standalone Android experience with offline browsing and home screen shortcuts.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Android app dialog"
            className="shrink-0 rounded-md p-1.5 text-neutral-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[72vh] space-y-5 overflow-y-auto px-6 py-5 text-sm">
          {isInstalled ? (
            <div className="rounded-lg border border-[#065F46] bg-[#ECFDF5] p-4 text-xs font-medium text-[#064E3B]">
              Shop Laptops Online is already installed and running in standalone app mode on this device.
            </div>
          ) : isInstallable ? (
            <div className="rounded-lg border border-[#065F46] bg-[#050806] p-4 text-white">
              <p className="text-xs font-semibold text-[#39FF14]">
                Ready for 1-Tap Android / Chrome Install
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-300">
                Add Shop Laptops Online directly to your Android home screen and app drawer with full-screen navigation and cached offline catalog support.
              </p>
              <button
                type="button"
                disabled={installing}
                onClick={handleDirectInstall}
                className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#39FF14] px-5 text-sm font-bold text-[#050806] transition-colors hover:bg-[#52FF33] disabled:opacity-60"
              >
                <Download className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
                {installing ? 'Opening Install Prompt...' : 'Install Android App Now'}
              </button>
            </div>
          ) : (
            <div className="space-y-3 rounded-lg border border-[#D8E2DC] bg-[#F3F6F4] p-4">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-[#065F46]" aria-hidden="true" />
                <h3 className="text-xs font-bold tracking-wide text-[#070B08] uppercase">
                  {isIOS ? 'Install on iPhone / iPad (Safari)' : 'Install on Android (Chrome)'}
                </h3>
              </div>
              {isIOS ? (
                <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#425249]">
                  <li>
                    Tap the <strong className="text-[#070B08]">Share</strong> icon in Safari&apos;s bottom toolbar.
                  </li>
                  <li>
                    Scroll down and select <strong className="text-[#070B08]">Add to Home Screen</strong>.
                  </li>
                  <li>
                    Tap <strong className="text-[#070B08]">Add</strong> to launch Shop Laptops Online full-screen.
                  </li>
                </ol>
              ) : (
                <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#425249]">
                  <li>
                    Open this store URL in <strong className="text-[#070B08]">Google Chrome on Android</strong>.
                  </li>
                  <li>
                    Tap the <strong className="text-[#070B08]">Install App</strong> banner or tap the <strong className="text-[#070B08]">⋮ menu</strong> in the top-right corner.
                  </li>
                  <li>
                    Tap <strong className="text-[#070B08]">Add to Home screen → Install</strong> for the full standalone app with launcher shortcuts.
                  </li>
                </ol>
              )}
            </div>
          )}

          {/* Google Play Store / APK Trusted Web Activity (TWA) readiness */}
          <div className="space-y-2.5 border-t border-[#D8E2DC] pt-4">
            <h3 className="text-xs font-bold tracking-wide text-[#070B08] uppercase">
              Google Play Store (TWA / APK) Configuration
            </h3>
            <p className="text-xs leading-relaxed text-[#425249]">
              Your Web App Manifest, 192px &amp; 512px adaptive maskable icons, offline Workbox Service Worker, and Digital Asset Links file (<span className="font-mono text-[#065F46]">/.well-known/assetlinks.json</span>) are configured for Android Play Store packaging.
            </p>
            <dl className="divide-y divide-[#D8E2DC] rounded-md border border-[#D8E2DC] bg-white text-xs">
              <div className="flex items-center justify-between gap-3 px-3.5 py-2">
                <dt className="text-[#5C6F64]">Android Package ID</dt>
                <dd className="font-mono font-semibold text-[#070B08]">
                  com.shoplaptopsonline.app
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-3.5 py-2">
                <dt className="text-[#5C6F64]">Display &amp; Theme</dt>
                <dd className="font-mono font-semibold text-[#065F46]">
                  standalone · #050806
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-3.5 py-2">
                <dt className="text-[#5C6F64]">Launcher Shortcuts</dt>
                <dd className="text-right font-medium text-[#070B08]">
                  Hot Top 20 · Clearance · Wholesale
                </dd>
              </div>
            </dl>

            <div>
              <p className="text-[11px] font-semibold text-[#5C6F64]">
                Build Android APK / AAB with Bubblewrap CLI:
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={bubblewrapCmd}
                  aria-label="Bubblewrap Android APK command"
                  className="font-mono h-9 flex-1 rounded-md border border-[#D8E2DC] bg-[#F3F6F4] px-3 text-[11px] text-[#070B08]"
                />
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[#050806] px-3 text-xs font-semibold text-[#39FF14] transition-colors hover:bg-[#064E3B] hover:text-white"
                >
                  {copiedCmd ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#D8E2DC] bg-[#F3F6F4] px-6 py-3.5">
          <button
            type="button"
            onClick={handleClose}
            className="h-10 rounded-md bg-[#064E3B] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#042F22]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
