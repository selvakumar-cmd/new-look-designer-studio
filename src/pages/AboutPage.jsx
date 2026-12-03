import React from 'react';
import { Link } from 'react-router-dom';
import { Scissors, Sparkles, ShieldCheck, Clock, ArrowRight, CalendarCheck, Instagram, Quote } from 'lucide-react';
import { ATELIER_HOUSES, BESPOKE_PROCESS, STUDIO_INFO } from '../data/studioData';
import CoutureDivider from '../components/CoutureDivider';
import VacanciesSection from '../components/VacanciesSection';

const PILLARS = [
  {
    icon: Scissors,
    title: 'Individual Pattern Drafting',
    detail: 'No generic templates. Every client receives a dedicated paper pattern mapped to posture and ease.',
  },
  {
    icon: Sparkles,
    title: 'Heirloom Aari & Zardozi',
    detail: 'Fine zari, zardozi, pearl, and beadwork executed in-house with clean underside finishing.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero-Hesitation Fit Promise',
    detail: 'Complimentary trial adjustments until your blouse, lehenga, or bandhgala fits like a second skin.',
  },
  {
    icon: Clock,
    title: 'Celebration-Ready Delivery',
    detail: 'Dependable timelines respected for Muhurtham dates, receptions, and family milestones.',
  },
];

export default function AboutPage({ onOpenBooking }) {
  return (
    <div>
      {/* Jet Black Heritage Hero */}
      <section className="bg-noir-royal text-[#F3EBD9] py-20 sm:py-24 border-b border-[#C89B3C]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 animate-fade-up">
            <p className="font-crest text-xs uppercase tracking-[0.26em] text-[#F1D58A] font-semibold">
              Our Studio Story · Est. {STUDIO_INFO.established}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[60px] font-semibold text-[#FFFDF9] leading-[1.06]">
              Three Decades of Precision, Heritage &amp;{' '}
              <span className="italic text-gold-foil font-medium">Timeless Fit</span>
            </h1>
            <p className="text-base sm:text-lg text-[#D6CFC2]/90 leading-relaxed">
              Established in <strong className="text-[#F1D58A]">1993</strong> in Vijayanagaram, Medavakkam and led by master designer <strong className="text-[#FFFDF9]">{STUDIO_INFO.founder}</strong>, New Look Designer Studio was founded on a simple conviction: bespoke clothing for men, women, and kids should feel timeless and effortlessly comfortable—turning every design you imagine into flawlessly fitted reality.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                type="button"
                onClick={() => onOpenBooking('Studio Heritage Consultation')}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.16em] font-bold shadow-lg cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>Book Consultation</span>
              </button>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border border-[#C89B3C]/60 bg-[#141418] text-[#FFFDF9] hover:bg-[#1E1E24] px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
              >
                <span>Visit Medavakkam Studio</span>
                <ArrowRight className="w-4 h-4 text-[#F1D58A]" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl p-2 bg-[#141418] border border-[#C89B3C]/60 shadow-2xl">
              <img
                src="/images/aari-craft.jpg"
                alt="Intricate hand-worked Aari and zardozi gold embroidery at New Look Designer Studio"
                className="w-full aspect-[4/3] object-cover rounded-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Meet the Co-Founder & Costume Designer */}
      <section className="py-18 sm:py-22 bg-[#0A0A0D] border-b border-[#C89B3C]/25 text-[#F3EBD9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/45 p-6 sm:p-10 lg:p-12 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="max-w-sm mx-auto rounded-2xl p-2 bg-[#09090C] border border-[#C89B3C]/60 shadow-2xl">
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden">
                  <img
                    src="/images/founder-safiullah.jpg"
                    alt="Safiullah Hussain — Co-Founder & Costume Designer at New Look Designer Studio"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="font-crest text-[10px] uppercase tracking-[0.2em] text-[#F1D58A] font-semibold">
                      Co-Founder &amp; Costume Designer
                    </p>
                    <p className="font-editorial text-2xl font-semibold text-[#FFFDF9] mt-0.5">
                      {STUDIO_INFO.founder}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="font-crest text-xs uppercase tracking-[0.24em] text-[#F1D58A] font-semibold">
                Carrying Forward a Father&apos;s Legacy
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[46px] font-semibold text-[#FFFDF9] leading-tight">
                Where Every Design Is Stitched Into{' '}
                <span className="italic text-gold-foil font-medium">Reality</span>
              </h2>

              <div className="space-y-4 text-sm sm:text-base text-[#D6CFC2]/90 leading-relaxed">
                <p>
                  Inspired since the age of <strong className="text-[#F1D58A]">9</strong> by my father&apos;s skillful stitches, costume and garment craft has been part of my life from childhood. After his passing, carrying forward his legacy became my mission and my passion.
                </p>
                <p>
                  At <strong className="text-[#FFFDF9]">New Look Designer Studio</strong>, we believe in storytelling through fabric—crafting each bridal blouse, men&apos;s suit, family ensemble, and stage, theater, or film costume with love, precision, and dedication.
                </p>
              </div>

              <div className="rounded-xl bg-[#09090C] border border-[#C89B3C]/35 p-4 sm:p-5 flex items-start gap-3">
                <Quote className="w-5 h-5 text-[#F1D58A] shrink-0 mt-0.5" />
                <p className="font-editorial italic text-xl sm:text-2xl text-[#FFFDF9]">
                  &ldquo;Let&apos;s create wonders together, one stitch at a time.&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenBooking('Design Consultation with Safiullah Hussain')}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] px-6 py-3 rounded-full text-xs uppercase tracking-[0.15em] font-bold shadow-lg cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Book Consultation</span>
                </button>
                <a
                  href={STUDIO_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#C89B3C]/45 bg-[#1E1E24] hover:bg-[#282832] text-xs uppercase tracking-[0.14em] font-semibold text-[#F1D58A] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  <span>{STUDIO_INFO.instagramHandle}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Craft Specialties */}
      <section className="py-22 bg-noir-velvet text-[#F3EBD9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14 space-y-3">
            <CoutureDivider label="Our Craft Specialties" />
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#FFFDF9]">
              Our 4 Tailoring Disciplines
            </h2>
            <p className="text-base text-[#C9C1B2]">
              Every garment crafted inside our Medavakkam studio belongs to one of four dedicated craft disciplines.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ATELIER_HOUSES.map((house, i) => (
              <div
                key={house.name}
                className={`rounded-2xl border p-7 shadow-xl flex flex-col justify-between relative overflow-hidden ${house.accent}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-crest text-[9.5px] uppercase tracking-[0.22em] opacity-80">
                      Specialty 0{i + 1}
                    </span>
                    <Sparkles className="w-4 h-4 opacity-75" />
                  </div>
                  <h3 className="font-editorial text-3xl font-semibold mb-1.5">{house.name}</h3>
                  <p className="text-xs font-semibold uppercase tracking-wider opacity-85 mb-4">
                    {house.subtitle}
                  </p>
                  <p className="text-sm opacity-90 leading-relaxed">{house.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="py-20 bg-[#0A0A0D] border-y border-[#C89B3C]/25 text-[#F3EBD9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-7"
              >
                <div className="w-12 h-12 rounded-xl bg-[#1E1E24] border border-[#C89B3C]/45 flex items-center justify-center mb-5">
                  <Icon className="w-5 h-5 text-[#F1D58A]" />
                </div>
                <h3 className="font-editorial text-2xl font-semibold text-[#FFFDF9] mb-2">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#C9C1B2]/90 leading-relaxed">{pillar.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-Step Bespoke Process */}
      <section className="py-22 bg-noir-velvet text-[#F3EBD9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14 space-y-3">
            <CoutureDivider label="Our Process" />
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#FFFDF9]">
              From Consultation to Final Fitting
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BESPOKE_PROCESS.map((item) => (
              <div
                key={item.step}
                className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-7"
              >
                <div className="w-11 h-11 rounded-full wax-seal border border-[#F1D58A]/70 flex items-center justify-center font-crest text-sm font-bold text-[#FAF0D7] mb-5">
                  {item.step}
                </div>
                <h3 className="font-editorial text-2xl font-semibold text-[#FFFDF9] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#C9C1B2]/90 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <VacanciesSection bgClass="bg-[#0A0A0D]" />
    </div>
  );
}
