import { useState } from 'react';
import { Monitor, Laptop, Server, HardDrive } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  category?: string;
  eager?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  category = 'Hardware',
  eager = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const Icon =
      category === 'Monitors'
        ? Monitor
        : category === 'Servers'
          ? Server
          : category === 'Desktops' || category === 'Workstations'
            ? HardDrive
            : Laptop;

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF0EC] to-[#D8E2DC] text-[#064E3B] ${className}`}
      >
        <Icon className="h-10 w-10 stroke-[1.5] text-[#065F46]" />
        <span className="mt-2 text-xs font-medium tracking-wide text-[#064E3B]">
          {category}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
