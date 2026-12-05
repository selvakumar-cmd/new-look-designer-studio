import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  ChevronDown,
  Navigation,
  Send,
  CheckCircle2,
  Mail,
  Instagram,
} from 'lucide-react';
import {
  STUDIO_INFO,
  FAQS,
  ALL_SERVICE_GROUPS,
  buildWhatsAppLink,
  getDefaultTitleForCategory,
  formatNameWithTitle,
  getServiceGroupsForGender,
  resolveServiceForCategorySwitch,
} from '../data/studioData';
import { useStudio } from '../context/StudioContext';
import { triggerAutoWhatsApp } from '../lib/whatsappApi';
import CoutureDivider from '../components/CoutureDivider';
import VacanciesSection from '../components/VacanciesSection';
import GenderToggle from '../components/GenderToggle';
import TitleToggle from '../components/TitleToggle';

export default function ContactPage() {
  const { services, addEnquiry } = useStudio();
  const [title, setTitle] = useState('Ms.');
  const [titleTouched, setTitleTouched] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Female Wears');
  const [service, setService] = useState(services[0]?.title || 'Bridal Couture');
  const [customService, setCustomService] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [notes, setNotes] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState(null);
  const [sending, setSending] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const orderedGroups = getServiceGroupsForGender(gender, false);

  const handleGenderChange = (nextGender) => {
    setGender(nextGender);
    if (!titleTouched) {
      setTitle(getDefaultTitleForCategory(nextGender));
    }
    setService((prev) => resolveServiceForCategorySwitch(prev, nextGender));
  };

  const resolvedService =
    service === 'Other Custom Requirement' && customService.trim()
      ? customService.trim()
      : service;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSending(true);
    const record = addEnquiry({
      name: formatNameWithTitle(title, name),
      phone: phone.trim(),
      gender,
      service: resolvedService,
      eventDate: eventDate || 'Flexible',
      notes: notes.trim() || 'Studio appointment enquiry',
    });

    const greetingMsg = `Hello ${record.name}, thank you for contacting New Look Designer Studio (Est. 1993), Medavakkam! ✨ We received your enquiry for "${record.service}". Our master designer will reach out shortly. Call ${STUDIO_INFO.phoneDisplay} anytime.`;

    const apiRes = await triggerAutoWhatsApp({
      to: record.phone,
      customerName: record.name,
      serviceName: record.service,
      message: greetingMsg,
    });

    setLastSubmitted({ ...record, autoSent: Boolean(apiRes?.ok) });
    setSending(false);
    setTitle(getDefaultTitleForCategory(gender));
    setTitleTouched(false);
    setName('');
    setPhone('');
    setCustomService('');
    setEventDate('');
    setNotes('');
  };

  return (
    <div>
      <section className="bg-noir-royal text-[#F3EBD9] py-18 sm:py-22 border-b border-[#C89B3C]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl animate-fade-up">
          <p className="font-crest text-xs uppercase tracking-[0.26em] text-[#F1D58A] font-semibold">
            Contact &amp; Directions
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[60px] font-semibold text-[#FFFDF9] mt-3 leading-[1.06]">
            Get in Touch or Visit Our{' '}
            <span className="italic text-gold-foil font-medium">Medavakkam Studio</span>
          </h1>
          <p className="text-base sm:text-lg text-[#D6CFC2]/90 mt-4 max-w-2xl">
            Book your private bridal or bespoke fitting, share saree measurements, or drop by our studio on MGR Road, Vijayanagaram.
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-noir-velvet text-[#F3EBD9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-22">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/40 p-7 sm:p-10">
              <div className="space-y-2 mb-7">
                <p className="font-crest text-[11px] uppercase tracking-[0.22em] text-[#F1D58A] font-semibold">
                  Book Your Appointment
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#FFFDF9]">
                  Start Your Bespoke Piece
                </h2>
                <p className="text-sm text-[#C9C1B2]">
                  Submitting saves your enquiry directly in our Studio Admin so our Medavakkam team can review your request and confirm your fitting promptly.
                </p>
              </div>

              {lastSubmitted && (
                <div className="mb-6 rounded-2xl bg-[#1E1E24] border border-[#C89B3C]/65 p-5 space-y-2 text-sm text-[#FFFDF9] shadow-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#25D366] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-editorial text-xl font-semibold text-[#F1D58A]">
                        Thank You, {lastSubmitted.name}! ✨
                      </p>
                      <p className="text-xs sm:text-sm text-[#DED6C6] mt-1 leading-relaxed">
                        {lastSubmitted.autoSent
                          ? `Your enquiry for ${lastSubmitted.service} is saved in Studio Admin and an automatic WhatsApp greeting has been sent to ${lastSubmitted.phone}!`
                          : `We've received your enquiry for ${lastSubmitted.service} and logged your mobile number (${lastSubmitted.phone}) in our Studio Admin. Our atelier (${STUDIO_INFO.phoneDisplay}) will reach out shortly!`}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <TitleToggle
                  value={title}
                  onChange={(nextTitle) => {
                    setTitle(nextTitle);
                    setTitleTouched(true);
                  }}
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Divya Krishnan"
                      className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45 px-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
                    />
                  </div>
                  <div>
                    <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45 px-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
                    />
                  </div>
                </div>

                <GenderToggle
                  label="Select Category"
                  value={gender}
                  onChange={handleGenderChange}
                />

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                      Specialty Required
                    </label>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] px-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
                    >
                      {orderedGroups.map((grp) => (
                        <optgroup key={grp.group} label={grp.group}>
                          {grp.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                      {services
                        .filter(
                          (s) =>
                            !ALL_SERVICE_GROUPS.some((g) =>
                              g.options.includes(s.title)
                            )
                        )
                        .map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                      Occasion / Target Date
                    </label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] px-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
                    />
                  </div>
                </div>

                {service === 'Other Custom Requirement' && (
                  <div>
                    <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                      Specify Custom Service
                    </label>
                    <input
                      type="text"
                      required
                      value={customService}
                      onChange={(e) => setCustomService(e.target.value)}
                      placeholder="Enter your custom garment / tailoring need"
                      className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45 px-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                    Fabric, Embroidery or Fitting Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share saree color, Aari work preference, number of outfits, or preferred fitting time..."
                    className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45 px-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] py-4 px-6 rounded-full text-xs uppercase tracking-[0.18em] font-bold shadow-lg transition-all cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{sending ? 'Sending...' : 'Send'}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/40 p-7 sm:p-9 space-y-5">
                <p className="font-crest text-[10px] uppercase tracking-[0.22em] text-[#F1D58A] font-semibold">
                  Atelier Coordinates
                </p>
                <h3 className="font-editorial text-3xl font-semibold text-[#FFFDF9]">
                  Visit New Look Designer Studio
                </h3>
                <div className="space-y-4 text-sm text-[#DED6C6]/90">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#F1D58A] shrink-0 mt-0.5" />
                    <span>{STUDIO_INFO.address}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#F1D58A] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#FFFDF9]">{STUDIO_INFO.hoursSummary}</p>
                      <p className="text-xs text-[#C9C1B2]/75 mt-0.5">{STUDIO_INFO.hoursNote}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-[#F1D58A] shrink-0" />
                    <a
                      href={`tel:+91${STUDIO_INFO.phoneRaw}`}
                      className="font-semibold text-[#FFFDF9] hover:text-[#F1D58A] transition-colors"
                    >
                      {STUDIO_INFO.phoneDisplay} (Call)
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0" />
                    <a
                      href={buildWhatsAppLink()}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[#FFFDF9] hover:text-[#F1D58A] transition-colors"
                    >
                      {STUDIO_INFO.whatsappDisplay} (WhatsApp Business)
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-[#F1D58A] shrink-0" />
                    <a
                      href={`mailto:${STUDIO_INFO.email}`}
                      className="font-medium text-[#FFFDF9] hover:text-[#F1D58A] transition-colors"
                    >
                      {STUDIO_INFO.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Instagram className="w-5 h-5 text-[#F1D58A] shrink-0" />
                    <a
                      href={STUDIO_INFO.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#FFFDF9] hover:text-[#F1D58A] transition-colors"
                    >
                      {STUDIO_INFO.instagramHandle}
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={STUDIO_INFO.googleDirectionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] text-[#070709] px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.14em] font-bold transition-all"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Get Directions</span>
                  </a>
                  <a
                    href={buildWhatsAppLink()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-[#09090C] text-[#FFFDF9] border border-[#C89B3C]/60 px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#1E1E24] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>Direct WhatsApp</span>
                  </a>
                  <a
                    href={STUDIO_INFO.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-[#09090C] text-[#F1D58A] border border-[#C89B3C]/60 px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#1E1E24] transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    <span>Instagram</span>
                  </a>
                </div>
              </div>

              <div className="couture-frame rounded-2xl overflow-hidden border border-[#C89B3C]/40 h-72 bg-[#070709]">
                <iframe
                  title="New Look Designer Studio Medavakkam Location"
                  src={STUDIO_INFO.mapEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10 space-y-2">
              <CoutureDivider label="Good To Know" />
              <h3 className="font-editorial text-4xl font-semibold text-[#FFFDF9]">
                Frequently Asked Questions
              </h3>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 font-semibold text-[#FFFDF9] hover:bg-[#1B1B21] transition-colors cursor-pointer"
                    >
                      <span className="font-editorial text-xl sm:text-2xl">{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#F1D58A] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm sm:text-base text-[#C9C1B2] leading-relaxed border-t border-[#C89B3C]/20 pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <VacanciesSection bgClass="bg-[#09090C]" />
    </div>
  );
}
