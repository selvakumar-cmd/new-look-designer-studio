import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, MessageCircle, Mail, Instagram, Clock } from 'lucide-react';
import { STUDIO_INFO, buildWhatsAppLink } from '../data/studioData';
import { useStudio } from '../context/StudioContext';

export default function Footer() {
  const [showFloating, setShowFloating] = useState(false);
  const { archivePhotos } = useStudio();

  useEffect(() => {
    const onScroll = () => setShowFloating(window.scrollY > 260);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <footer className="bg-[#040405] text-[#DED6C6]/85 border-t border-[#C89B3C]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-12 gap-10 pb-12 border-b border-[#C89B3C]/20">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-13 h-13 rounded-xl bg-[#0B1548] border border-[#C89B3C]/75 p-1.5 flex items-center justify-center shadow-md shrink-0 overflow-hidden">
                  <img
                    src="/images/logo-n-gold.jpg"
                    alt="New Look Designer Studio Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <span className="font-editorial text-2xl font-semibold text-[#FFF8EC] block leading-none">
                    {STUDIO_INFO.name}
                  </span>
                  <span className="font-crest text-[9.5px] uppercase tracking-[0.24em] text-[#F1D58A] mt-1 block">
                    Customized Fit · Creative Designer · 1993
                  </span>
                </div>
              </div>
              <p className="text-sm text-[#D6C2AC]/80 leading-relaxed max-w-md">
                Medavakkam&apos;s bespoke bridal &amp; couture atelier since 1993. Hand-worked Aari blouses, Kanjeevaram bridal wear, sovereign men&apos;s bandhgalas, and timeless restyling.
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h4 className="font-crest text-[11px] uppercase tracking-[0.22em] text-[#F1D58A] font-semibold">
                Quick Links
              </h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/" className="hover:text-[#F1D58A] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-[#F1D58A] transition-colors">
                    About Studio (Est. 1993)
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-[#F1D58A] transition-colors">
                    Tailoring Services
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="hover:text-[#F1D58A] transition-colors">
                    Photo Gallery ({archivePhotos.length} Works)
                  </Link>
                </li>
                <li>
                  <Link to="/reviews" className="hover:text-[#F1D58A] transition-colors">
                    Google Reviews ({STUDIO_INFO.rating}★)
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#F1D58A] transition-colors">
                    Contact &amp; Directions
                  </Link>
                </li>
                <li>
                  <Link to="/contact#vacancies" className="hover:text-[#F1D58A] transition-colors">
                    Studio Vacancies (Hiring)
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-[#F1D58A] transition-colors">
                    Admin Login
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h4 className="font-crest text-[11px] uppercase tracking-[0.22em] text-[#F1D58A] font-semibold">
                Medavakkam Studio
              </h4>
              <div className="space-y-3 text-sm">
                <p className="flex items-start gap-2.5 text-[#EADCC6]/85">
                  <MapPin className="w-4 h-4 text-[#C89B3C] shrink-0 mt-1" />
                  <span>{STUDIO_INFO.address}</span>
                </p>
                <p className="flex items-center gap-2.5 text-[#EADCC6]/85">
                  <Clock className="w-4 h-4 text-[#C89B3C] shrink-0" />
                  <span>{STUDIO_INFO.hoursSummary}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#C89B3C] shrink-0" />
                  <a
                    href={`tel:+91${STUDIO_INFO.phoneRaw}`}
                    className="hover:text-[#F1D58A] transition-colors font-semibold text-[#FFF8EC]"
                  >
                    {STUDIO_INFO.phoneDisplay}
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                  <a
                    href={buildWhatsAppLink()}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#F1D58A] transition-colors font-semibold text-[#FFF8EC]"
                  >
                    {STUDIO_INFO.whatsappDisplay} (WhatsApp Business)
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#C89B3C] shrink-0" />
                  <a
                    href={`mailto:${STUDIO_INFO.email}`}
                    className="hover:text-[#F1D58A] transition-colors"
                  >
                    {STUDIO_INFO.email}
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <Instagram className="w-4 h-4 text-[#C89B3C] shrink-0" />
                  <a
                    href={STUDIO_INFO.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#F1D58A] transition-colors"
                  >
                    {STUDIO_INFO.instagramHandle}
                  </a>
                </p>
              </div>
            </div>
          </div>

          <div className="pt-7 pb-16 sm:pb-2 sm:pr-48 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#D6C2AC]/60">
            <p>© {new Date().getFullYear()} {STUDIO_INFO.name}. All rights reserved.</p>
            <p>Medavakkam, Chennai · Crafted with care by Selvakumar Web Studio</p>
          </div>
        </div>
      </footer>

      {showFloating && (
        <a
          href={buildWhatsAppLink()}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 bg-[#141418] hover:bg-[#1E1E24] text-[#FAF6EC] px-4 py-3 rounded-full shadow-2xl border border-[#C89B3C]/80 transition-transform hover:scale-105"
        >
          <MessageCircle className="w-5 h-5 text-[#25D366]" />
          <span className="hidden sm:inline font-crest text-[10px] font-semibold tracking-[0.18em] uppercase text-[#F1D58A]">
            WhatsApp
          </span>
        </a>
      )}
    </>
  );
}
