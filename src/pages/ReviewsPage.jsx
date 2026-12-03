import React, { useState } from 'react';
import { Star, Quote, ExternalLink, Sparkles, Award, QrCode } from 'lucide-react';
import { REVIEW_CATEGORIES, STUDIO_INFO } from '../data/studioData';
import { useStudio } from '../context/StudioContext';
import CoutureDivider from '../components/CoutureDivider';
import ReviewerAvatar, { GoogleGIcon } from '../components/ReviewerAvatar';

export default function ReviewsPage({ onOpenBooking }) {
  const { reviews } = useStudio();
  const [activeFilter, setActiveFilter] = useState('All Reviews');

  const spotlightReview = reviews[0];
  const filtered =
    activeFilter === 'All Reviews'
      ? reviews
      : reviews.filter((r) => r.category === activeFilter);

  return (
    <div>
      <section className="bg-noir-royal text-[#F3EBD9] py-20 sm:py-24 border-b border-[#C89B3C]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-12">
          <div className="max-w-2xl space-y-5 animate-fade-up">
            <p className="font-crest text-xs uppercase tracking-[0.26em] text-[#F1D58A] font-semibold">
              Verified Customer Reviews
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[60px] font-semibold text-[#FFFDF9] leading-[1.06]">
              Rated <span className="text-gold-foil italic font-medium">{STUDIO_INFO.rating} / 5</span> by Chennai&apos;s Brides &amp; Families
            </h1>
            <p className="text-base sm:text-lg text-[#D6CFC2]/90 leading-relaxed">
              Every review reflects real fittings, bespoke Aari bridal work, punctual deliveries, and zero-hesitation alterations at our Medavakkam atelier.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <a
                href={STUDIO_INFO.googlePlaceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.15em] font-bold shadow-lg transition-all"
              >
                <span>View All {STUDIO_INFO.reviewCount} on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="#google-review-qr"
                className="inline-flex items-center gap-2 border border-[#C89B3C]/60 bg-[#141418] text-[#F1D58A] hover:bg-[#1E1E24] px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.15em] font-semibold transition-colors"
              >
                <QrCode className="w-4 h-4" />
                <span>Scan Review QR</span>
              </a>
              <button
                type="button"
                onClick={() => onOpenBooking('Bridal / Bespoke Consultation')}
                className="inline-flex items-center gap-2 border border-[#C89B3C]/60 bg-[#141418] text-[#FFFDF9] hover:bg-[#1E1E24] px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.15em] font-semibold transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F1D58A]" />
                <span>Book Your Experience</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#141418] border border-[#C89B3C]/60 p-8 min-w-[310px] space-y-5 shadow-2xl relative">
            <div className="absolute -top-4 -right-4 w-12 h-12 rounded-full wax-seal border border-[#F1D58A]/75 flex items-center justify-center">
              <Award className="w-5 h-5 text-[#FAF0D7]" />
            </div>

            <div className="flex items-end gap-4">
              <span className="font-crest text-6xl font-bold text-gold-foil leading-none">
                {STUDIO_INFO.rating}
              </span>
              <div className="pb-1">
                <div className="flex gap-1 mb-1.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#F1D58A] text-[#F1D58A]" />
                  ))}
                </div>
                <p className="font-crest text-[10px] uppercase tracking-[0.16em] text-[#F1D58A]">
                  Based on {STUDIO_INFO.reviewCount} Google Reviews
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#C89B3C]/20 text-xs">
              {[
                { label: '5 Stars', pct: '94%' },
                { label: '4 Stars', pct: '6%' },
              ].map((bar) => (
                <div key={bar.label} className="flex items-center gap-3">
                  <span className="w-12 text-[#DED6C6]/85 font-medium">{bar.label}</span>
                  <div className="flex-1 h-2 rounded-full bg-[#070709] overflow-hidden border border-[#C89B3C]/25">
                    <div
                      className="h-full bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] rounded-full"
                      style={{ width: bar.pct }}
                    />
                  </div>
                  <span className="w-9 text-right text-[#F1D58A] font-semibold">{bar.pct}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-noir-velvet text-[#F3EBD9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {spotlightReview && (
            <div className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/50 p-8 sm:p-12 text-center max-w-4xl mx-auto relative">
              <CoutureDivider label="Featured Customer Review" />
              <p className="font-editorial italic text-2xl sm:text-3xl lg:text-[34px] text-[#FFFDF9] leading-snug mt-6 mb-6">
                &ldquo;{spotlightReview.quote}&rdquo;
              </p>
              <div className="flex flex-col items-center gap-2">
                <ReviewerAvatar
                  name={spotlightReview.name}
                  avatar={spotlightReview.avatar}
                  size="lg"
                />
                <div className="flex gap-1 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#F1D58A] text-[#F1D58A]" />
                  ))}
                </div>
                <p className="font-editorial text-2xl font-semibold text-[#FFFDF9]">
                  {spotlightReview.name}
                </p>
                <p className="font-crest text-[10px] uppercase tracking-[0.2em] text-[#F1D58A]">
                  {spotlightReview.tag} · Verified Google Review
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-2.5">
            {REVIEW_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.12em] font-semibold transition-all cursor-pointer ${
                  activeFilter === cat
                    ? 'bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] font-bold shadow-md'
                    : 'bg-[#141418] text-[#DED6C6] border border-[#C89B3C]/30 hover:border-[#F1D58A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((review) => (
              <article
                key={review.id}
                className="min-w-0 couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 hover:border-[#F1D58A] p-6 sm:p-7 flex flex-col justify-between transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex gap-1">
                      {[...Array(review.rating || 5)].map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-[#F1D58A] text-[#F1D58A]"
                        />
                      ))}
                    </div>
                    <Quote className="w-5 h-5 text-[#C89B3C]/45" />
                  </div>
                  <p className="font-editorial text-xl text-[#F3EBD9]/95 leading-relaxed mb-6">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#C89B3C]/20 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ReviewerAvatar name={review.name} avatar={review.avatar} size="md" />
                    <div className="min-w-0">
                      <h3 className="font-editorial text-2xl font-semibold text-[#FFFDF9] truncate">
                        {review.name}
                      </h3>
                      <p className="text-xs text-[#F1D58A] font-medium truncate">{review.tag}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1E1E24] border border-[#C89B3C]/40 text-[#F1D58A] font-crest text-[9px] uppercase tracking-wider font-semibold shrink-0">
                    <GoogleGIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Google</span>
                  </span>
                </div>
              </article>
            ))}
          </div>

          {/* Scan & Rate Us on Google QR Showcase */}
          <div
            id="google-review-qr"
            className="scroll-mt-24 couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/55 p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-center shadow-2xl"
          >
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E1E24] border border-[#C89B3C]/40">
                <GoogleGIcon className="w-4 h-4 shrink-0" />
                <span className="font-crest text-[10px] uppercase tracking-[0.2em] text-[#F1D58A] font-semibold">
                  Rate Us on Google
                </span>
              </div>

              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#FFFDF9] leading-tight">
                Loved Your Custom Fit?{' '}
                <span className="text-gold-foil italic font-medium">Scan to Review Us</span>
              </h2>

              <p className="text-sm sm:text-base text-[#D6CFC2]/90 leading-relaxed">
                Point your phone camera at our official Google Review QR card to share photos and feedback about your bridal blouse, Aari work, or bespoke suit fitting—or tap below directly on mobile.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={STUDIO_INFO.googlePlaceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] px-6 py-3 rounded-full text-xs uppercase tracking-[0.15em] font-bold shadow-lg transition-all"
                >
                  <GoogleGIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Write a Google Review</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => onOpenBooking('Bridal / Bespoke Consultation')}
                  className="inline-flex items-center gap-2 border border-[#C89B3C]/55 bg-[#09090C] text-[#F1D58A] hover:bg-[#1E1E24] px-5 py-3 rounded-full text-xs uppercase tracking-[0.15em] font-semibold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Book Fitting</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="w-full max-w-lg rounded-2xl p-2 bg-gradient-to-br from-[#C89B3C]/85 via-[#F1D58A]/70 to-[#8A6118]/85 shadow-2xl">
                <img
                  src="/images/google-review-qr.jpg"
                  alt="Rate New Look Designer Studio on Google — Official Review QR Code"
                  className="w-full h-auto rounded-xl bg-white object-contain block"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
