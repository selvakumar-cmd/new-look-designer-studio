import React from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  Sparkles,
  MessageCircle,
  ArrowRight,
  CalendarCheck,
  Scissors,
  ShieldCheck,
  Quote,
} from 'lucide-react';
import { STUDIO_INFO, buildWhatsAppLink } from '../data/studioData';
import { useStudio } from '../context/StudioContext';
import ServicesSection from '../components/ServicesSection';
import LookbookSection from '../components/LookbookSection';
import CoutureDivider from '../components/CoutureDivider';
import ReviewerAvatar, { GoogleGIcon } from '../components/ReviewerAvatar';

const MARQUEE_ITEMS = [
  'Bespoke Bridal Couture',
  'Hand-Worked Aari & Zardozi',
  'Kanjeevaram Bridal Blouses',
  '18-Point Pattern Drafting',
  "Sovereign Men's Bandhgalas",
  'Est. 1993 · Medavakkam, Chennai',
];

export default function HomePage({ onOpenBooking }) {
  const { reviews, occasionWish } = useStudio();
  const featuredReviews = reviews.slice(0, 3);

  return (
    <div>
      {/* Jet Charcoal Black-Label Couture Hero */}
      <section className="relative overflow-hidden bg-noir-royal text-[#F3EBD9] pt-8 pb-16 sm:pt-12 sm:pb-24 border-b border-[#C89B3C]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {occasionWish?.enabled && (
            <div
              id="occasion-wishes-banner"
              className="mb-8 sm:mb-10 rounded-2xl bg-gradient-to-r from-[#181510] via-[#211C13] to-[#181510] border border-[#C89B3C]/70 px-5 py-4 sm:px-7 sm:py-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-up"
            >
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#C89B3C] via-[#F1D58A] to-[#8A6118] text-[#070709] flex items-center justify-center shrink-0 shadow-md">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-crest text-[9.5px] uppercase tracking-[0.22em] text-[#F1D58A] font-bold">
                    {occasionWish.tag}
                  </p>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#FFFDF9] leading-snug">
                    {occasionWish.headline}
                  </h2>
                  {occasionWish.subtext && (
                    <p className="text-xs sm:text-sm text-[#D6CFC2]/90 mt-0.5 leading-relaxed">
                      {occasionWish.subtext}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenBooking(occasionWish.headline)}
                className="shrink-0 self-start md:self-center inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] px-5 py-2.5 rounded-full text-[11px] uppercase tracking-[0.14em] font-bold shadow-md transition-all cursor-pointer"
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>{occasionWish.ctaLabel || 'Book Festive Fitting'}</span>
              </button>
            </div>
          )}

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-7 animate-fade-up">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#141418] border border-[#C89B3C]/50 text-[#F1D58A] font-crest text-[10px] font-semibold tracking-[0.22em] uppercase">
                <Sparkles className="w-3.5 h-3.5 text-[#F1D58A] animate-spark" />
                <span>Bespoke Couture Tailoring · Est. 1993</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[64px] font-semibold text-[#FFFDF9] leading-[1.05] tracking-tight">
                Bespoke Tailoring Crafted{' '}
                <span className="italic font-medium text-gold-foil">To Perfection</span>
              </h1>

              <p className="text-base sm:text-lg text-[#D6CFC2]/90 leading-relaxed max-w-xl">
                On MGR Road, Medavakkam since <strong className="text-[#F1D58A]">1993</strong>, New Look Designer Studio crafts heirloom Kanjeevaram bridal blouses, hand-worked Aari &amp; zardozi artistry, sovereign bandhgalas, and timeless family ensembles—each drafted from a bespoke pattern solely for you.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenBooking('Bridal / Custom Outfit Consultation')}
                  className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] px-7 py-4 rounded-full text-xs uppercase tracking-[0.18em] font-bold shadow-xl shadow-black/50 transition-all cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Book Private Fitting</span>
                </button>

                <a
                  href={buildWhatsAppLink(
                    'Hello New Look Designer Studio, I found your website and would like to book a bespoke consultation.'
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 bg-[#141418] hover:bg-[#1E1E24] text-[#FFFDF9] px-6 py-4 rounded-full text-xs uppercase tracking-[0.16em] font-semibold border border-[#C89B3C]/50 transition-all"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-7 border-t border-[#C89B3C]/25 max-w-lg">
                <div>
                  <div className="font-crest text-2xl sm:text-3xl font-bold text-[#F1D58A]">
                    1993
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-[#C9C1B2]/80 mt-1">
                    Chennai Heritage
                  </div>
                </div>
                <div>
                  <div className="font-crest text-2xl sm:text-3xl font-bold text-[#F1D58A] flex items-center gap-1.5">
                    <span>{STUDIO_INFO.rating}</span>
                    <Star className="w-4 h-4 fill-[#F1D58A] text-[#F1D58A]" />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-[#C9C1B2]/80 mt-1">
                    {STUDIO_INFO.reviewCount} Google Reviews
                  </div>
                </div>
                <div>
                  <div className="font-crest text-2xl sm:text-3xl font-bold text-[#F1D58A]">
                    {STUDIO_INFO.photoCount}
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-[#C9C1B2]/80 mt-1">
                    Bespoke Pieces
                  </div>
                </div>
              </div>
            </div>

            {/* Layered Bridal & Aari Visual Showcase */}
            <div className="lg:col-span-5 relative pb-8 sm:pb-10 lg:pb-6">
              <div className="relative rounded-2xl p-2 border border-[#C89B3C]/60 bg-[#141418] shadow-2xl">
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden">
                  <img
                    src="/images/hero-bridal.jpg"
                    alt="Emerald Kanjeevaram bridal saree and antique gold Aari bridal blouse crafted by New Look Designer Studio"
                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/92 via-transparent to-transparent" />

                  <div className="absolute top-4 right-4 w-13 h-13 rounded-full wax-seal border border-[#F1D58A]/80 flex items-center justify-center">
                    <span className="font-crest text-[10px] font-bold text-[#FAF0D7] text-center leading-tight">
                      EST
                      <br />
                      93
                    </span>
                  </div>

                  <div className="absolute bottom-5 left-5 right-5 sm:left-44 sm:text-right">
                    <p className="font-crest text-[10px] uppercase tracking-[0.22em] text-[#F1D58A] font-semibold">
                      Signature Bridal Couture
                    </p>
                    <p className="font-editorial text-2xl font-semibold text-white mt-0.5">
                      Hand-Worked Zari &amp; Kanjeevaram
                    </p>
                  </div>
                </div>
              </div>

              <div className="hidden sm:block absolute -bottom-2 -left-6 w-44 rounded-xl p-1.5 bg-[#0D0D10] border border-[#C89B3C]/65 shadow-2xl">
                <div className="aspect-[4/3] rounded-lg overflow-hidden">
                  <img
                    src="/images/aari-craft.jpg"
                    alt="Macro Aari zardozi embroidery detail"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="font-crest text-[9px] uppercase tracking-[0.18em] text-[#F1D58A] text-center py-1.5">
                  Hand-Crafted Aari
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gold-Trimmed Onyx Marquee Ticker */}
      <div className="bg-[#141418] text-[#FAF0D7] py-3 border-b border-[#C89B3C]/35 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-8 font-crest text-[11px] uppercase tracking-[0.24em] whitespace-nowrap"
            >
              <span>{item}</span>
              <span className="text-[#F1D58A]">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Chapter Navigation Cards */}
      <section className="py-12 bg-[#09090C] text-[#F3EBD9] border-b border-[#C89B3C]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-6">
          <Link
            to="/about"
            className="group rounded-2xl bg-[#141418] border border-[#C89B3C]/30 hover:border-[#F1D58A] p-6 transition-all shadow-lg"
          >
            <Scissors className="w-6 h-6 text-[#F1D58A] mb-3" />
            <h2 className="font-editorial text-2xl font-semibold text-[#FFFDF9] mb-1 flex items-center justify-between">
              <span>Our 1993 Heritage</span>
              <ArrowRight className="w-4 h-4 text-[#F1D58A] group-hover:translate-x-1 transition-transform" />
            </h2>
            <p className="text-sm text-[#C9C1B2]/85">
              Explore our 4 Craft Specialties, 18-point pattern drafting &amp; bespoke tailoring.
            </p>
          </Link>

          <Link
            to="/reviews"
            className="group rounded-2xl bg-[#141418] border border-[#C89B3C]/30 hover:border-[#F1D58A] p-6 transition-all shadow-lg"
          >
            <Star className="w-6 h-6 text-[#F1D58A] mb-3" />
            <h2 className="font-editorial text-2xl font-semibold text-[#FFFDF9] mb-1 flex items-center justify-between">
              <span>{STUDIO_INFO.rating}★ Google Reviews</span>
              <ArrowRight className="w-4 h-4 text-[#F1D58A] group-hover:translate-x-1 transition-transform" />
            </h2>
            <p className="text-sm text-[#C9C1B2]/85">
              Read {STUDIO_INFO.reviewCount} verified bride &amp; family stories praising our precision fit.
            </p>
          </Link>

          <Link
            to="/contact"
            className="group rounded-2xl bg-[#141418] border border-[#C89B3C]/30 hover:border-[#F1D58A] p-6 transition-all shadow-lg"
          >
            <ShieldCheck className="w-6 h-6 text-[#F1D58A] mb-3" />
            <h2 className="font-editorial text-2xl font-semibold text-[#FFFDF9] mb-1 flex items-center justify-between">
              <span>Visit Medavakkam Studio</span>
              <ArrowRight className="w-4 h-4 text-[#F1D58A] group-hover:translate-x-1 transition-transform" />
            </h2>
            <p className="text-sm text-[#C9C1B2]/85">
              Book your fitting appointment, view studio directions, and explore FAQs.
            </p>
          </Link>
        </div>
      </section>

      <ServicesSection onOpenBooking={onOpenBooking} />
      <LookbookSection />

      {/* Customer Reviews Preview */}
      <section className="py-22 bg-noir-royal text-[#F3EBD9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3">
              <CoutureDivider label="Client Reviews" />
              <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#FFFDF9]">
                Loved Across Chennai ({STUDIO_INFO.rating}★)
              </h2>
            </div>
            <Link
              to="/reviews"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold text-[#F1D58A] hover:text-white border-b border-[#C89B3C] pb-1.5 self-start md:self-auto"
            >
              <span>Read All Verified Reviews</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-7">
            {featuredReviews.map((review) => (
              <div
                key={review.id}
                className="min-w-0 couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#F1D58A] text-[#F1D58A]" />
                      ))}
                    </div>
                    <Quote className="w-5 h-5 text-[#C89B3C]/45" />
                  </div>
                  <p className="font-editorial text-xl italic text-[#F3EBD9]/95 leading-relaxed mb-6">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-[#C89B3C]/20 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ReviewerAvatar name={review.name} avatar={review.avatar} size="md" />
                    <div className="min-w-0">
                      <p className="font-editorial text-2xl font-semibold text-[#FFFDF9] truncate">{review.name}</p>
                      <p className="font-crest text-[10px] uppercase tracking-[0.16em] text-[#F1D58A] mt-0.5 truncate">
                        {review.tag}
                      </p>
                    </div>
                  </div>
                  <GoogleGIcon className="w-4 h-4 shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
