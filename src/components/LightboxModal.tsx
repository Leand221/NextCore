import { useEffect } from 'react';
import { X } from 'lucide-react';

interface LightboxModalProps {
  image: { src: string; alt: string; caption: string } | null;
  onClose: () => void;
}

export function LightboxModal({ image, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!image) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visualização ampliada"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-8 bg-[#0B1120]/90 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar visualização"
        className="absolute top-4 right-4 w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="max-w-6xl w-full flex flex-col items-center gap-4">
        <img
          src={image.src}
          alt={image.alt}
          referrerPolicy="no-referrer"
          className="max-h-[80vh] w-auto rounded-xl border border-white/15 shadow-2xl object-contain bg-white"
        />
        <p className="text-sm text-slate-200 text-center max-w-2xl">{image.caption}</p>
      </div>
    </div>
  );
}
