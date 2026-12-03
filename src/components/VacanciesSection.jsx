import React from 'react';
import { Briefcase, Clock, UserCheck, MessageCircle, Phone, Check } from 'lucide-react';
import { VACANCIES, STUDIO_INFO, buildWhatsAppLink } from '../data/studioData';
import CoutureDivider from './CoutureDivider';

/**
 * Reusable Atelier Careers / Vacancies showcase displaying open studio positions
 * (Master 10+ yrs, Tailor 5+ yrs, Helper Fresher — Male Required) with 1-click WhatsApp apply.
 */
export default function VacanciesSection({ bgClass = 'bg-[#0A0A0D]' }) {
  return (
    <section
      id="vacancies"
      className={`scroll-mt-24 py-20 sm:py-24 border-y border-[#C89B3C]/25 text-[#F3EBD9] ${bgClass}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-14">
          <CoutureDivider label="Careers · Studio Hiring" />
          <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#FFFDF9] leading-tight">
            Current Atelier{' '}
            <span className="italic text-gold-foil font-medium">Vacancies</span>
          </h2>
          <p className="text-sm sm:text-base text-[#C9C1B2]">
            Join our Medavakkam craftsmanship team (Est. {STUDIO_INFO.established}). Three open full-time positions — <strong className="text-[#F1D58A]">Male candidates required</strong>.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-7">
          {VACANCIES.map((job) => (
            <article
              key={job.id}
              className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/35 hover:border-[#F1D58A] p-7 flex flex-col justify-between transition-all relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#C89B3C]/10 to-transparent pointer-events-none" />

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="font-crest text-xs font-bold text-[#F1D58A]">
                      {job.code}
                    </span>
                    <span className="h-3 w-px bg-[#C89B3C]/45" />
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-crest text-[9.5px] uppercase tracking-[0.14em] font-bold bg-[#D4AF37]/20 text-[#F1D58A] border border-[#F1D58A]/55">
                      <UserCheck className="w-3 h-3" />
                      <span>{job.requirement}</span>
                    </span>
                  </div>
                </div>

                <h3 className="font-editorial text-3xl font-semibold text-[#FFFDF9] leading-tight">
                  {job.title}
                </h3>
                <p className="font-crest text-[10.5px] uppercase tracking-[0.18em] text-[#F1D58A] font-semibold mt-1 mb-4">
                  {job.roleSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-2 mb-5 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#09090C] border border-[#C89B3C]/40 text-[#FFFDF9] font-semibold">
                    <Clock className="w-3.5 h-3.5 text-[#F1D58A]" />
                    <span>{job.experience}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#09090C] border border-[#C89B3C]/25 text-[#C9C1B2]">
                    <Briefcase className="w-3.5 h-3.5 text-[#C89B3C]" />
                    <span>{job.type}</span>
                  </span>
                </div>

                <p className="text-sm text-[#C9C1B2]/90 leading-relaxed mb-5">
                  {job.description}
                </p>

                <ul className="space-y-2 mb-7">
                  {job.skills.map((skill) => (
                    <li key={skill} className="flex items-center gap-2.5 text-sm text-[#F3EBD9]">
                      <span className="w-5 h-5 rounded-full bg-[#1E1E24] border border-[#C89B3C]/45 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-[#F1D58A]" />
                      </span>
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-[#C89B3C]/20 flex flex-wrap items-center gap-2.5">
                <a
                  href={buildWhatsAppLink(
                    `Hello New Look Designer Studio, I would like to apply for the "${job.title} (${job.experience}, ${job.requirement})" vacancy.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] px-5 py-2.5 rounded-full text-[11px] uppercase tracking-[0.14em] font-bold transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Apply WhatsApp</span>
                </a>
                <a
                  href={`tel:+91${STUDIO_INFO.phoneRaw}`}
                  className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] font-semibold text-[#F1D58A] hover:text-white px-4 py-2.5 rounded-full border border-[#C89B3C]/45 hover:border-[#F1D58A] bg-[#09090C]/70 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Studio</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
