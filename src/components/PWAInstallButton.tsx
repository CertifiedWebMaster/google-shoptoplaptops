import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onOpenGuide: () => void;
  variant?: 'compact' | 'hero';
}

export function PWAInstallButton({
  onOpenGuide,
  variant = 'compact',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  // Hide automatically when already launched as an installed standalone Android/iOS app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    onOpenGuide();
  };

  if (variant === 'hero') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-md border border-[#39FF14]/60 bg-[#062818]/90 px-4 text-sm font-semibold text-[#39FF14] transition-colors hover:border-[#39FF14] hover:bg-[#064E3B] hover:text-white"
      >
        {isInstallable ? (
          <Download className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Smartphone className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{isInstallable ? 'Install Android App' : isIOS ? 'Install Mobile App' : 'Get Android App'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#065F46] bg-[#050806] px-2.5 text-xs font-semibold text-[#39FF14] transition-colors hover:bg-[#064E3B] hover:text-white"
    >
      {isInstallable ? (
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{isInstallable ? 'Install App' : 'Android App'}</span>
    </button>
  );
}
