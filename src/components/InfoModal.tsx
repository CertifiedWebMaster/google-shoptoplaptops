import { X } from 'lucide-react';
import { INFO_MODAL_CONTENT } from '../data/catalog';
import { InfoModalType } from '../types/store';
import { playPanelClose } from '../utils/soundEffects';

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

export function InfoModal({ type, onClose }: InfoModalProps) {
  if (!type) return null;
  const content = INFO_MODAL_CONTENT[type];
  const handleClose = () => {
    playPanelClose();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[#14532D] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#14532D] bg-[#050806] px-6 py-5 text-white">
          <div>
            <h2
              id="info-modal-title"
              className="font-display text-xl font-bold text-white"
            >
              {content.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4ADE80]">
              {content.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close policy dialog"
            className="shrink-0 rounded-md p-1.5 text-neutral-300 hover:bg-white/10 hover:text-[#39FF14]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] divide-y divide-[#D8E2DC] overflow-y-auto px-6 py-2">
          {content.sections.map((section) => (
            <div key={section.heading} className="py-4">
              <h3 className="text-sm font-semibold text-[#070B08]">
                {section.heading}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#425249]">
                {section.body}
              </p>
            </div>
          ))}
        </div>

        <div className="flex justify-end border-t border-[#D8E2DC] bg-[#F3F6F4] px-6 py-4">
          <button
            type="button"
            onClick={handleClose}
            className="h-9 rounded-md bg-[#064E3B] px-5 text-xs font-semibold text-white hover:bg-[#042F22]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
