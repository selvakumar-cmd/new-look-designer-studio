import React, { useState, useEffect } from 'react';
import { X, Send, Phone, Sparkles, CheckCircle2 } from 'lucide-react';
import {
  STUDIO_INFO,
  ALL_SERVICE_GROUPS,
  inferGenderFromTopic,
  getDefaultTitleForCategory,
  formatNameWithTitle,
  getServiceGroupsForGender,
  resolveServiceForCategorySwitch,
} from '../data/studioData';
import { useStudio } from '../context/StudioContext';
import { triggerAutoWhatsApp } from '../lib/whatsappApi';
import GenderToggle from './GenderToggle';
import TitleToggle from './TitleToggle';

export default function BookingModal({ isOpen, initialTopic, onClose }) {
  const { addEnquiry, services } = useStudio();
  const [title, setTitle] = useState(() =>
    getDefaultTitleForCategory(inferGenderFromTopic(initialTopic))
  );
  const [titleTouched, setTitleTouched] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState(() => inferGenderFromTopic(initialTopic));
  const [topic, setTopic] = useState(
    initialTopic || ALL_SERVICE_GROUPS[0].options[0]
  );
  const [customTopic, setCustomTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(null);
  const [sending, setSending] = useState(false);

  const orderedGroups = getServiceGroupsForGender(gender, true);
  const allGroupedNames = ALL_SERVICE_GROUPS.flatMap((g) => g.options);
  const extraDynamicServices = services
    .map((s) => s.title)
    .filter((t) => !allGroupedNames.includes(t));

  useEffect(() => {
    const inferred = inferGenderFromTopic(initialTopic);
    setGender(inferred);
    setTitle(getDefaultTitleForCategory(inferred));
    setTitleTouched(false);
    if (initialTopic) {
      setTopic(initialTopic);
    } else {
      setTopic(ALL_SERVICE_GROUPS[0].options[0]);
    }
  }, [initialTopic]);

  const handleGenderChange = (nextGender) => {
    setGender(nextGender);
    if (!titleTouched) {
      setTitle(getDefaultTitleForCategory(nextGender));
    }
    setTopic((prev) => resolveServiceForCategorySwitch(prev, nextGender));
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!isOpen) return null;

  const resolvedService =
    topic === 'Other Custom Requirement' && customTopic.trim()
      ? customTopic.trim()
      : topic;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSending(true);

    const record = addEnquiry({
      name: formatNameWithTitle(title, name),
      phone: phone.trim(),
      gender,
      service: resolvedService,
      eventDate: 'Flexible',
      notes: notes.trim() || 'Requested fitting consultation via Private Fitting form.',
    });

    const autoGreetingText = `Hello ${record.name}, thank you for contacting New Look Designer Studio (Est. 1993), Medavakkam! ✨ We received your ${gender} fitting enquiry for "${record.service}". Our master designer will reach out shortly. Call ${STUDIO_INFO.phoneDisplay} anytime.`;

    const apiResult = await triggerAutoWhatsApp({
      to: record.phone,
      customerName: record.name,
      serviceName: record.service,
      message: autoGreetingText,
    });

    setConfirmed({
      ...record,
      autoSent: Boolean(apiResult?.ok),
    });
    setSending(false);
    setTitle(getDefaultTitleForCategory(gender));
    setTitleTouched(false);
    setName('');
    setPhone('');
    setCustomTopic('');
    setNotes('');
  };

  const handleClose = () => {
    setConfirmed(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={handleClose}
    >
      <div
        className="bg-[#111115] text-[#F3EBD9] rounded-2xl max-w-lg w-full p-7 sm:p-9 shadow-2xl border border-[#C89B3C]/70 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="font-crest text-[10.5px] uppercase tracking-[0.22em] text-[#F1D58A] font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#F1D58A]" />
              <span>Book Appointment</span>
            </p>
            <h3 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#FFFDF9] mt-1">
              {confirmed ? 'Thank You for Reaching Out' : 'Book a Private Fitting'}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close booking modal"
            onClick={handleClose}
            className="w-9 h-9 rounded-full border border-[#C89B3C]/45 flex items-center justify-center text-[#F1D58A] hover:bg-[#D4AF37] hover:text-[#070709] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmed ? (
          <div className="space-y-5 py-2">
            <div className="rounded-2xl bg-[#18181F] border border-[#C89B3C]/50 p-5 space-y-2.5">
              <div className="flex items-center gap-2.5 text-[#25D366] font-semibold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {confirmed.autoSent
                    ? 'Sent to Studio & WhatsApp Thank You Dispatched!'
                    : 'Sent Successfully to Studio Admin!'}
                </span>
              </div>
              <p className="text-sm text-[#DED6C6] leading-relaxed">
                Thank you <strong className="text-[#FFFDF9]">{confirmed.name}</strong>! Your request for <strong className="text-[#F1D58A]">{confirmed.service}</strong> (Mobile: <strong className="text-white">{confirmed.phone}</strong>) is saved in our studio dashboard. You will receive your confirmation &amp; tailoring updates from <strong className="text-[#F1D58A]">{STUDIO_INFO.phoneDisplay}</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] text-xs uppercase tracking-[0.16em] font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <TitleToggle
              value={title}
              onChange={(nextTitle) => {
                setTitle(nextTitle);
                setTitleTouched(true);
              }}
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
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

            <div>
              <label
                htmlFor="booking-service-select"
                className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5"
              >
                Service / Occasion
              </label>
              <select
                id="booking-service-select"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] px-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
              >
                {topic &&
                  !allGroupedNames.includes(topic) &&
                  !extraDynamicServices.includes(topic) && (
                    <option value={topic}>{topic}</option>
                  )}
                {extraDynamicServices.length > 0 && (
                  <optgroup label="Recently Added Studio Services">
                    {extraDynamicServices.map((srv) => (
                      <option key={srv} value={srv}>
                        {srv}
                      </option>
                    ))}
                  </optgroup>
                )}
                {orderedGroups.map((grp) => (
                  <optgroup key={grp.group} label={grp.group}>
                    {grp.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {topic === 'Other Custom Requirement' && (
              <div>
                <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                  Specify Custom Service
                </label>
                <input
                  type="text"
                  required
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="Enter your custom garment / tailoring need"
                  className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45 px-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
                />
              </div>
            )}

            <div>
              <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                Preferred Day &amp; Design Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Looking for bridal Aari blouse stitching for next month..."
                className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45 px-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] py-3.5 rounded-full text-xs uppercase tracking-[0.18em] font-bold cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Sending...' : 'Send'}</span>
            </button>
          </form>
        )}

        <div className="mt-4 pt-4 border-t border-[#C89B3C]/20 text-center">
          <a
            href={`tel:+91${STUDIO_INFO.phoneRaw}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C9C1B2] hover:text-[#F1D58A]"
          >
            <Phone className="w-3.5 h-3.5 text-[#C89B3C]" />
            <span>Prefer a direct call? Dial {STUDIO_INFO.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
