import React, { useState } from 'react';
import { Check, Clock, MessageCircle, CalendarCheck } from 'lucide-react';
import { SERVICE_CATEGORIES, buildWhatsAppLink } from '../data/studioData';
import { useStudio } from '../context/StudioContext';
import CoutureDivider from './CoutureDivider';

export default function ServicesSection({ onOpenBooking }) {
  const { services } = useStudio();
  const [activeCategory, setActiveCategory] = useState('All Specialties');

  const filteredServices =
    activeCategory === 'All Specialties'
      ? services
      : services.filter((s) => s.category === activeCategory);

  return (
    <section id="services" className="py-22 sm:py-28 bg-noir-velvet text-[#F3EBD9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
          <CoutureDivider label="Atelier Specialties" />
          <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-semibold text-[#FFFDF9] leading-tight">
            Crafted for Every Occasion &amp; Silhouette
          </h2>
          <p className="text-base sm:text-lg text-[#C9C1B2]">
            From hand-embroidered Muhurtham blouses and bridal lehengas to tailored men&apos;s bandhgalas, kids&apos; &amp; pet wear ensembles, heirloom restyling, and upcoming franchise partnerships.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 mb-14">
          {SERVICE_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.12em] font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] shadow-lg font-bold'
                    : 'bg-[#16161B] text-[#DED6C6] border border-[#C89B3C]/30 hover:border-[#F1D58A] hover:text-[#F1D58A]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Black-Label Atelier Dossier Grid */}
        <div className="grid md:grid-cols-2 gap-7">
          {filteredServices.map((service, index) => (
            <div
              key={service.id}
              className="group couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 hover:border-[#F1D58A] p-7 sm:p-9 transition-all flex flex-col justify-between relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#C89B3C]/10 to-transparent pointer-events-none" />

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-3">
                    <span className="font-crest text-xs font-bold text-[#F1D58A]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="h-3 w-px bg-[#C89B3C]/45" />
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full font-crest text-[9.5px] uppercase tracking-[0.16em] font-semibold border ${
                        service.badge === 'Coming Soon'
                          ? 'bg-[#D4AF37]/20 text-[#F1D58A] border-[#F1D58A]/65 font-bold'
                          : 'bg-[#1E1E24] text-[#F1D58A] border-[#C89B3C]/35'
                      }`}
                    >
                      {service.badge}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#C9C1B2] font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                    {service.turnaround}
                  </span>
                </div>

                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#FFFDF9] group-hover:text-[#F1D58A] transition-colors mb-3">
                  {service.title}
                </h3>

                <p className="text-sm sm:text-base text-[#C9C1B2]/90 leading-relaxed mb-6">
                  {service.description}
                </p>

                <ul className="space-y-2.5 mb-8">
                  {service.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-[#F3EBD9]">
                      <span className="w-5 h-5 rounded-full bg-[#1E1E24] border border-[#C89B3C]/45 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-[#F1D58A]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-[#C89B3C]/20 flex flex-wrap items-center gap-3">
                <a
                  href={buildWhatsAppLink(
                    `Hello New Look Designer Studio, I would like to enquire about "${service.title}". Please share consultation availability.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] px-5 py-2.5 rounded-full text-[11px] uppercase tracking-[0.14em] font-bold transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Enquire</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpenBooking(service.title)}
                  className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] font-semibold text-[#F1D58A] hover:text-white px-4 py-2.5 rounded-full border border-[#C89B3C]/45 hover:border-[#F1D58A] bg-[#09090C]/70 transition-colors cursor-pointer"
                >
                  <CalendarCheck className="w-3.5 h-3.5" />
                  <span>Book Slot</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
