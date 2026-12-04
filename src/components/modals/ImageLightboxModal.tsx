'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { HistoryImage } from '@/types/history';
import { MuseumSafeImage } from '@/components/ui/museum-safe-image';

interface ImageLightboxModalProps {
  images: HistoryImage[];
  initialIndex?: number;
  title: string;
  year: number;
  open: boolean;
  onClose: () => void;
}

export function ImageLightboxModal({
  images,
  initialIndex = 0,
  title,
  year,
  open,
  onClose,
}: ImageLightboxModalProps) {
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setIndex(initialIndex);
    setZoomed(false);
  }, [initialIndex, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && images.length > 1) {
        setIndex((i) => (i + 1) % images.length);
        setZoomed(false);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        setIndex((i) => (i - 1 + images.length) % images.length);
        setZoomed(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, images.length, onClose]);

  if (!open || images.length === 0) return null;
  const current = images[index] ?? images[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Galerie haute définition : ${title}`}
      className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#090706]/95 p-4 text-[#faf6ef] backdrop-blur-xl sm:p-6"
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#fbbf24]">
            ARCHIVE ICONOGRAPHIQUE · {year} · {index + 1} / {images.length}
          </div>
          <h3 className="truncate font-display text-base font-semibold text-white sm:text-lg">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#c59b45]/50 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#fef3c7] hover:bg-white/20"
            aria-label={zoomed ? 'Dézoomer' : 'Zoomer'}
          >
            {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            <span className="hidden sm:inline">{zoomed ? 'Taille normale' : 'Zoom'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la visionneuse"
            className="rounded-full border border-white/20 bg-white/10 p-2 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Uncropped Gold Passe-Partout Stage */}
      <div className="relative mx-auto my-3 flex w-full max-w-6xl flex-1 items-center justify-center overflow-hidden rounded-3xl border-2 border-[#c59b45]/60 bg-[#14110f] p-3">
        <div
          onClick={() => setZoomed((z) => !z)}
          className={`flex h-full max-h-[68vh] w-full cursor-zoom-in items-center justify-center transition-transform duration-300 ${
            zoomed ? 'scale-125 cursor-zoom-out' : 'scale-100'
          }`}
        >
          <MuseumSafeImage
            src={current.url}
            alt={current.alt}
            year={year}
            sourceName={current.credit}
            className="max-h-[65vh] max-w-full object-contain"
          />
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                setIndex((i) => (i - 1 + images.length) % images.length);
                setZoomed(false);
              }}
              aria-label="Image précédente"
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-[#c59b45]/60 bg-[#14110f]/90 p-2.5 text-[#fef3c7] shadow-xl hover:bg-[#c59b45] hover:text-[#14110f]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIndex((i) => (i + 1) % images.length);
                setZoomed(false);
              }}
              aria-label="Image suivante"
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-[#c59b45]/60 bg-[#14110f]/90 p-2.5 text-[#fef3c7] shadow-xl hover:bg-[#c59b45] hover:text-[#14110f]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Mandatory Visible Caption: Crédit · Licence · Source */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#c59b45]/40 bg-[#1c1613]/90 px-4 py-3 text-xs">
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="line-clamp-2 font-medium text-[#faf6ef]">{current.alt}</p>
          <p className="font-mono-tech text-[11px] text-[#e5d5b5]">
            Crédit : {current.credit} · Licence : {current.license}
          </p>
        </div>
        <a
          href={current.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#c59b45]/60 bg-[#d4af37]/15 px-3.5 py-1.5 font-mono-tech text-[11px] font-bold text-[#fbbf24] hover:bg-[#d4af37] hover:text-[#14110f]"
        >
          Source officielle <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
