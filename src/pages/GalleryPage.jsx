import React, { useState, useEffect, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Expand,
  MessageCircle,
  ExternalLink,
  Images,
  Sparkles,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { STUDIO_INFO, buildWhatsAppLink } from '../data/studioData';
import CoutureDivider from '../components/CoutureDivider';

const PER_PAGE = 24;

export default function GalleryPage({ onOpenBooking }) {
  const { archivePhotos } = useStudio();
  const [page, setPage] = useState(1);
  const [brokenIds, setBrokenIds] = useState(() => new Set());
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const validPhotos = archivePhotos.filter((p) => !brokenIds.has(p.id));
  const totalPages = Math.max(1, Math.ceil(validPhotos.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PER_PAGE;
  const pageItems = validPhotos.slice(startIdx, startIdx + PER_PAGE);

  const handleImageError = (id) => {
    setBrokenIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handlePrev = useCallback(() => {
    if (!validPhotos.length) return;
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + validPhotos.length) % validPhotos.length
    );
  }, [validPhotos.length]);

  const handleNext = useCallback(() => {
    if (!validPhotos.length) return;
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % validPhotos.length
    );
  }, [validPhotos.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, handlePrev, handleNext]);

  const goToPage = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 320, behavior: 'smooth' });
  };

  const activePhoto = lightboxIndex !== null ? validPhotos[lightboxIndex] : null;

  return (
    <div>
      <section className="bg-noir-royal text-[#F3EBD9] py-18 sm:py-22 border-b border-[#C89B3C]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4 animate-fade-up">
            <p className="font-crest text-xs uppercase tracking-[0.26em] text-[#F1D58A] font-semibold flex items-center gap-2">
              <Images className="w-4 h-4" />
              <span>Complete Studio Portfolio</span>
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[58px] font-semibold text-[#FFFDF9] leading-[1.06]">
              The Complete Archive:{' '}
              <span className="italic text-gold-foil font-medium">
                {validPhotos.length} Real Creations
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[#D6CFC2]/90 leading-relaxed">
              Browse every stitched bridal blouse, Aari embroidery sleeve, salwar, resort blazer, and bespoke family ensemble captured directly at our Medavakkam atelier.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onOpenBooking('Custom Order Inspired by Studio Gallery')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.15em] font-bold shadow-lg cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Book Custom Fitting</span>
            </button>
            <a
              href={STUDIO_INFO.googlePlaceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-[#C89B3C]/60 bg-[#141418] text-[#FFFDF9] hover:bg-[#1E1E24] px-5 py-3.5 rounded-full text-xs uppercase tracking-[0.15em] font-semibold transition-colors"
            >
              <span>Google Profile</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#F1D58A]" />
            </a>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-22 bg-noir-velvet text-[#F3EBD9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#C89B3C]/25">
            <div>
              <CoutureDivider label={`Page ${safePage} of ${totalPages}`} />
              <p className="text-xs sm:text-sm text-[#C9C1B2] mt-1">
                Showing <strong className="text-[#FFFDF9]">{startIdx + 1}</strong> –{' '}
                <strong className="text-[#FFFDF9]">{Math.min(startIdx + PER_PAGE, validPhotos.length)}</strong> of{' '}
                <strong className="text-[#FFFDF9]">{validPhotos.length}</strong> studio photographs
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-semibold border border-[#C89B3C]/45 bg-[#141418] text-[#F1D58A] disabled:opacity-35 hover:border-[#F1D58A] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>
              <span className="font-crest text-xs font-semibold text-[#F1D58A] px-3">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-semibold border border-[#C89B3C]/45 bg-[#141418] text-[#F1D58A] disabled:opacity-35 hover:border-[#F1D58A] cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {pageItems.map((photo, idx) => {
              const globalIdx = startIdx + idx;
              return (
                <div
                  key={photo.id}
                  onClick={() => setLightboxIndex(globalIdx)}
                  className="group couture-frame rounded-2xl overflow-hidden bg-[#070709] border border-[#C89B3C]/30 hover:border-[#F1D58A] cursor-pointer relative aspect-square"
                >
                  <img
                    src={photo.url}
                    alt={photo.title}
                    loading="lazy"
                    onError={() => handleImageError(photo.id)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#09090C]/90 border border-[#C89B3C]/55 text-[#F1D58A] font-crest text-[9px] font-bold tracking-wider">
                    #{globalIdx + 1}
                  </span>
                  <button
                    type="button"
                    aria-label={`View ${photo.title}`}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#09090C]/85 border border-[#C89B3C]/50 text-[#F1D58A] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Expand className="w-3.5 h-3.5" />
                  </button>
                  <p className="absolute bottom-3 left-3 right-3 text-xs font-medium text-[#FFFDF9] opacity-0 group-hover:opacity-100 transition-opacity truncate">
                    {photo.title}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="pt-8 border-t border-[#C89B3C]/25 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => goToPage(safePage - 1)}
              className="px-4 py-2 rounded-full text-xs font-semibold border border-[#C89B3C]/45 bg-[#141418] text-[#F1D58A] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => goToPage(num)}
                className={`w-9 h-9 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  num === safePage
                    ? 'bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] font-bold shadow-md'
                    : 'bg-[#141418] text-[#DED6C6] border border-[#C89B3C]/30 hover:border-[#F1D58A]'
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => goToPage(safePage + 1)}
              className="px-4 py-2 rounded-full text-xs font-semibold border border-[#C89B3C]/45 bg-[#141418] text-[#F1D58A] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/94 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="max-w-5xl w-full bg-[#111115] border border-[#C89B3C]/70 rounded-2xl overflow-hidden shadow-2xl grid md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-8 bg-black relative flex items-center justify-center min-h-[340px]">
              <img
                src={activePhoto.url}
                alt={activePhoto.title}
                className="max-h-[78vh] w-full object-contain"
              />
              <button
                type="button"
                aria-label="Previous archive photo"
                onClick={handlePrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#111115]/90 border border-[#C89B3C]/65 text-[#F1D58A] flex items-center justify-center hover:bg-[#1E1E24] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next archive photo"
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#111115]/90 border border-[#C89B3C]/65 text-[#F1D58A] flex items-center justify-center hover:bg-[#1E1E24] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="md:col-span-4 bg-[#111115] text-[#F3EBD9] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-crest text-[10.5px] uppercase tracking-[0.2em] text-[#F1D58A] font-bold">
                    Photo {lightboxIndex + 1} / {validPhotos.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Close gallery lightbox"
                    onClick={() => setLightboxIndex(null)}
                    className="w-9 h-9 rounded-full border border-[#C89B3C]/45 flex items-center justify-center text-[#F1D58A] hover:bg-[#D4AF37] hover:text-[#070709] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-editorial text-3xl font-semibold text-[#FFFDF9] mb-3">
                  {activePhoto.title}
                </h3>
                <p className="text-sm text-[#C9C1B2] leading-relaxed">
                  Real creation from New Look Designer Studio, Medavakkam. Custom-tailorable in your chosen fabric, color palette, and Aari embroidery pattern.
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-[#C89B3C]/25 space-y-3">
                <a
                  href={buildWhatsAppLink(
                    `Hello New Look Designer Studio, I liked Studio Creation #${lightboxIndex + 1} (${activePhoto.url}) from your website gallery and want to enquire about custom stitching.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] py-3.5 rounded-full text-xs uppercase tracking-[0.15em] font-bold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire About This Piece</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
