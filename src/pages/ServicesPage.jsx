import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, MessageCircle, Images, ShieldCheck, Scissors, Clock } from 'lucide-react';
import { STUDIO_INFO, buildWhatsAppLink } from '../data/studioData';
import ServicesSection from '../components/ServicesSection';

export default function ServicesPage({ onOpenBooking }) {
  return (
    <div>
      {/* Services Hero Banner */}
      <section className="bg-noir-royal text-[#F3EBD9] py-16 sm:py-22 border-b border-[#C89B3C]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5 animate-fade-up">
            <p className="font-crest text-xs uppercase tracking-[0.26em] text-[#F1D58A] font-semibold">
              Bespoke Tailoring Menu · Est. {STUDIO_INFO.established}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[58px] font-semibold text-[#FFFDF9] leading-[1.06]">
              Our Tailoring &amp;{' '}
              <span className="italic text-gold-foil font-medium">Couture Services</span>
            </h1>
            <p className="text-base sm:text-lg text-[#D6CFC2]/90 leading-relaxed max-w-2xl">
              From bridal Kanjeevaram blouses and hand-worked Aari embroidery to men&apos;s bandhgalas, kids&apos; outfits, and precision alterations — crafted to your exact measurements in Medavakkam, Chennai.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenBooking('Bridal / Custom Outfit Consultation')}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.15em] font-bold shadow-lg cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>Book Private Fitting</span>
              </button>
              <a
                href={buildWhatsAppLink(
                  'Hello New Look Designer Studio, I would like to enquire about your tailoring services & pricing.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-[#C89B3C]/60 bg-[#141418] text-[#FFFDF9] hover:bg-[#1E1E24] px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.15em] font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl p-2 bg-[#141418] border border-[#C89B3C]/60 shadow-2xl">
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden">
                <img
                  src="/images/services-showcase.jpg"
                  alt="Bespoke pattern drafting, brass shears, Kanjeevaram silk, and hand-worked Aari embroidery at New Look Designer Studio"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="font-crest text-[10px] uppercase tracking-[0.2em] text-[#F1D58A] font-semibold">
                    18-Point Custom Fit · Est. 1993
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full Interactive Services Catalog with Category Filters */}
      <ServicesSection onOpenBooking={onOpenBooking} />

      {/* Studio Guarantees Strip */}
      <section className="py-16 bg-[#09090C] border-t border-[#C89B3C]/25 text-[#F3EBD9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-6">
          <div className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-6 space-y-2">
            <Scissors className="w-5 h-5 text-[#F1D58A]" />
            <h3 className="font-editorial text-2xl font-semibold text-[#FFFDF9]">
              Custom Paper Pattern
            </h3>
            <p className="text-sm text-[#C9C1B2]/90">
              Every customer gets an individualized 18+ point pattern drafted for exact posture and effortless fit.
            </p>
          </div>
          <div className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-6 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[#F1D58A]" />
            <h3 className="font-editorial text-2xl font-semibold text-[#FFFDF9]">
              Complimentary Fit Check
            </h3>
            <p className="text-sm text-[#C9C1B2]/90">
              Zero-hesitation trial fittings and fine adjustments until every seam and neckline sits cleanly.
            </p>
          </div>
          <div className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <Clock className="w-5 h-5 text-[#F1D58A]" />
              <h3 className="font-editorial text-2xl font-semibold text-[#FFFDF9]">
                See Finished Creations
              </h3>
              <p className="text-sm text-[#C9C1B2]/90">
                Browse {STUDIO_INFO.photoCount} real garments stitched by our studio before choosing your style.
              </p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] font-bold text-[#F1D58A] hover:text-white"
            >
              <Images className="w-4 h-4" />
              <span>Open Studio Gallery →</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
