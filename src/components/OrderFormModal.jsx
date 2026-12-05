import React, { useState, useEffect } from 'react';
import { X, Save, Printer, MessageCircle, CheckCircle2 } from 'lucide-react';
import {
  TOP_MEASUREMENT_FIELDS,
  BOTTOM_MEASUREMENT_FIELDS,
  ALL_SERVICE_GROUPS,
  buildCustomerWhatsAppLink,
  buildWhatsAppBusinessIntentLink,
  isMobileOrWebView,
  isAndroidDevice,
} from '../data/studioData';

const STATUS_OPTIONS = ['New', 'Work Started', 'Trial Ready', 'Completed'];

export default function OrderFormModal({
  enquiry,
  services,
  onSave,
  onClose,
}) {
  const [orderNo, setOrderNo] = useState('');
  const [orderDate, setOrderDate] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [service, setService] = useState('');
  const [status, setStatus] = useState('New');
  const [description, setDescription] = useState('');
  const [top, setTop] = useState({});
  const [bottom, setBottom] = useState({});
  const [savedNotice, setSavedNotice] = useState('');
  const [waFallbackUrl, setWaFallbackUrl] = useState('');

  useEffect(() => {
    if (!enquiry) return;
    setOrderNo(enquiry.orderNo || `NL-${String(enquiry.id).slice(-3)}`);
    setOrderDate(enquiry.orderDate || new Date().toISOString().slice(0, 10));
    setName(enquiry.name || '');
    setPhone(enquiry.phone || '');
    setDueDate(enquiry.eventDate && enquiry.eventDate !== 'Flexible' ? enquiry.eventDate : '');
    setService(enquiry.service || services[0]?.title || '');
    setStatus(enquiry.status || 'New');
    setDescription(enquiry.notes || '');
    setTop(enquiry.measurements?.top || {});
    setBottom(enquiry.measurements?.bottom || {});
    setSavedNotice('');
    setWaFallbackUrl('');
    // Reset form only when opening/switching customer so Save doesn't wipe savedNotice
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enquiry?.id]);

  useEffect(() => {
    if (!enquiry) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enquiry, onClose]);

  if (!enquiry) return null;

  const updateTop = (key, val) => setTop((prev) => ({ ...prev, [key]: val }));
  const updateBottom = (key, val) => setBottom((prev) => ({ ...prev, [key]: val }));

  const buildPayload = () => ({
    orderNo: orderNo.trim(),
    orderDate,
    name: name.trim() || enquiry.name,
    phone: phone.trim() || enquiry.phone,
    eventDate: dueDate || 'Flexible',
    service,
    status,
    notes: description,
    measurements: {
      ...(enquiry.measurements || {}),
      top,
      bottom,
    },
  });

  const handleSave = (e) => {
    e.preventDefault();
    onSave(enquiry.id, buildPayload());
    setSavedNotice('Saved!');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const handlePrint = () => {
    onSave(enquiry.id, buildPayload());
    setTimeout(() => window.print(), 120);
  };

  const handleWhatsAppSlip = () => {
    const payload = buildPayload();
    onSave(enquiry.id, payload);

    const topFilled = TOP_MEASUREMENT_FIELDS.filter((f) => top[f.key]?.trim())
      .map((f) => `${f.label}: ${top[f.key]}`)
      .join(', ');
    const bottomFilled = BOTTOM_MEASUREMENT_FIELDS.filter((f) => bottom[f.key]?.trim())
      .map((f) => `${f.label}: ${bottom[f.key]}`)
      .join(', ');

    const msg = [
      `*New Look Designer Studio — Order Confirmation*`,
      `Order No: ${payload.orderNo}`,
      `Customer: ${payload.name}`,
      `Service: ${payload.service}`,
      `Status: ${payload.status}`,
      payload.eventDate !== 'Flexible' ? `Due Date: ${payload.eventDate}` : null,
      topFilled ? `TOP: ${topFilled}` : null,
      bottomFilled ? `BOTTOM: ${bottomFilled}` : null,
      payload.notes ? `Notes: ${payload.notes}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = buildCustomerWhatsAppLink(payload.phone, msg);
    const waBizUrl = isAndroidDevice()
      ? buildWhatsAppBusinessIntentLink(payload.phone, msg)
      : waUrl;
    navigator.clipboard?.writeText(msg);
    setWaFallbackUrl(waBizUrl);
    if (isMobileOrWebView()) {
      setSavedNotice('Slip Copied! Open WhatsApp Business.');
      setTimeout(() => setSavedNotice(''), 3500);
    } else {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 overflow-y-auto print:static print:p-0 print:bg-white print:overflow-visible"
      onClick={onClose}
    >
      <div
        className="printable-order-slip bg-[#111115] text-[#F3EBD9] rounded-2xl max-w-6xl w-full border border-[#C89B3C]/70 shadow-2xl my-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Action Toolbar */}
        <div className="no-print bg-[#09090C] border-b border-[#C89B3C]/35 px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-crest text-xs uppercase tracking-[0.2em] text-[#F1D58A] font-bold">
              Digital Order &amp; Measurement Form
            </span>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25D366]">
                <CheckCircle2 className="w-4 h-4" />
                <span>{savedNotice}</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#1E1E24] border border-[#C89B3C]/45 text-[#F1D58A] hover:bg-[#2A2A33] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              onClick={handleWhatsAppSlip}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#1E1E24] border border-[#48BB78]/45 text-[#9AE6B4] hover:bg-[#2A2A33] cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Copy / WhatsApp Slip</span>
            </button>
            {waFallbackUrl && (
              <a
                href={waFallbackUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#25D366] text-[#070709]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Open WhatsApp</span>
              </a>
            )}
            <button
              type="button"
              aria-label="Close order form"
              onClick={onClose}
              className="w-9 h-9 rounded-full border border-[#C89B3C]/45 flex items-center justify-center text-[#F1D58A] hover:bg-[#D4AF37] hover:text-[#070709] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Exact Two-Panel Digital Order Slip */}
        <form onSubmit={handleSave} className="p-5 sm:p-7 space-y-6">
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* LEFT PANEL: Studio Masthead + TOP & BOTTOM Measurement Tables */}
            <div className="lg:col-span-7 border border-[#C89B3C]/45 rounded-xl overflow-hidden bg-[#0B0B0E]">
              {/* Slip Header */}
              <div className="p-4 border-b border-[#C89B3C]/35 flex flex-wrap items-center justify-between gap-3 bg-[#141418]">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0B1548] border border-[#C89B3C]/75 p-1.5 flex items-center justify-center shadow-md overflow-hidden shrink-0">
                    <img
                      src="/images/logo-n-gold.jpg"
                      alt="New Look Designer Studio Logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <h2 className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 leading-none">
                      <span className="font-editorial text-3xl sm:text-4xl font-bold text-[#FFFDF9] leading-none">
                        New Look
                      </span>
                      <span className="font-crest text-xs tracking-[0.18em] text-[#F1D58A] font-semibold">
                        DESIGNER STUDIO
                      </span>
                    </h2>
                  </div>
                </div>
                <span className="px-3.5 py-1 rounded bg-[#D4AF37] text-[#070709] font-crest text-[11px] font-bold tracking-[0.18em]">
                  ORDER FORM
                </span>
              </div>

              {/* TOP & BOTTOM Dual Tables */}
              <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#C89B3C]/35">
                {/* TOP TABLE */}
                <div>
                  <div className="bg-[#1B1B22] border-b border-[#C89B3C]/35 py-2 text-center font-crest text-xs font-bold tracking-[0.24em] text-[#F1D58A]">
                    TOP
                  </div>
                  <div className="divide-y divide-[#C89B3C]/20">
                    {TOP_MEASUREMENT_FIELDS.map((field) => (
                      <div
                        key={field.key}
                        className="grid grid-cols-12 items-center"
                      >
                        <label
                          htmlFor={`top-${field.key}`}
                          className="col-span-7 px-3 py-1.5 text-xs font-medium text-[#DED6C6] border-r border-[#C89B3C]/20"
                        >
                          {field.label}
                        </label>
                        <div className="col-span-5 px-2 py-1">
                          <input
                            id={`top-${field.key}`}
                            type="text"
                            value={top[field.key] || ''}
                            onChange={(e) => updateTop(field.key, e.target.value)}
                            placeholder="—"
                            className="w-full bg-transparent text-xs sm:text-sm font-semibold text-[#FFFDF9] placeholder:text-[#C9C1B2]/35 focus:outline-none focus:bg-[#18181F] px-1.5 py-0.5 rounded"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* BOTTOM TABLE */}
                <div>
                  <div className="bg-[#1B1B22] border-b border-[#C89B3C]/35 py-2 text-center font-crest text-xs font-bold tracking-[0.24em] text-[#F1D58A]">
                    BOTTOM
                  </div>
                  <div className="divide-y divide-[#C89B3C]/20">
                    {BOTTOM_MEASUREMENT_FIELDS.map((field) => (
                      <div
                        key={field.key}
                        className="grid grid-cols-12 items-center"
                      >
                        <label
                          htmlFor={`bottom-${field.key}`}
                          className="col-span-7 px-3 py-1.5 text-xs font-medium text-[#DED6C6] border-r border-[#C89B3C]/20"
                        >
                          {field.label}
                        </label>
                        <div className="col-span-5 px-2 py-1">
                          <input
                            id={`bottom-${field.key}`}
                            type="text"
                            value={bottom[field.key] || ''}
                            onChange={(e) => updateBottom(field.key, e.target.value)}
                            placeholder="—"
                            className="w-full bg-transparent text-xs sm:text-sm font-semibold text-[#FFFDF9] placeholder:text-[#C9C1B2]/35 focus:outline-none focus:bg-[#18181F] px-1.5 py-0.5 rounded"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: Order Meta + DESCRIPTION */}
            <div className="lg:col-span-5 border border-[#C89B3C]/45 rounded-xl overflow-hidden bg-[#0B0B0E] flex flex-col">
              {/* Order Header Fields */}
              <div className="p-4 sm:p-5 space-y-3 border-b border-[#C89B3C]/35 bg-[#141418]">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-crest text-[9.5px] uppercase tracking-wider text-[#C9C1B2] mb-1">
                      Order No :
                    </label>
                    <input
                      type="text"
                      value={orderNo}
                      onChange={(e) => setOrderNo(e.target.value)}
                      className="w-full rounded-lg border border-[#C89B3C]/35 bg-[#09090C] px-3 py-2 text-sm font-semibold text-[#F1D58A] focus:outline-none focus:border-[#F1D58A]"
                    />
                  </div>
                  <div>
                    <label className="block font-crest text-[9.5px] uppercase tracking-wider text-[#C9C1B2] mb-1">
                      Date :
                    </label>
                    <input
                      type="date"
                      value={orderDate}
                      onChange={(e) => setOrderDate(e.target.value)}
                      className="w-full rounded-lg border border-[#C89B3C]/35 bg-[#09090C] px-3 py-2 text-sm text-[#FFFDF9] focus:outline-none focus:border-[#F1D58A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-crest text-[9.5px] uppercase tracking-wider text-[#C9C1B2] mb-1">
                    To. Mr. / Ms. / Mrs.
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-[#C89B3C]/35 bg-[#09090C] px-3 py-2 text-sm font-semibold text-[#FFFDF9] focus:outline-none focus:border-[#F1D58A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-crest text-[9.5px] uppercase tracking-wider text-[#C9C1B2] mb-1">
                      Ph.
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-lg border border-[#C89B3C]/35 bg-[#09090C] px-3 py-2 text-sm font-semibold text-[#F1D58A] focus:outline-none focus:border-[#F1D58A]"
                    />
                  </div>
                  <div>
                    <label className="block font-crest text-[9.5px] uppercase tracking-wider text-[#C9C1B2] mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full rounded-lg border border-[#C89B3C]/35 bg-[#09090C] px-3 py-2 text-sm text-[#FFFDF9] focus:outline-none focus:border-[#F1D58A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 no-print">
                  <div>
                    <label className="block font-crest text-[9.5px] uppercase tracking-wider text-[#C9C1B2] mb-1">
                      Outfit / Service
                    </label>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full rounded-lg border border-[#C89B3C]/35 bg-[#09090C] px-2.5 py-2 text-xs text-[#FFFDF9]"
                    >
                      {service &&
                        !ALL_SERVICE_GROUPS.some((g) => g.options.includes(service)) &&
                        !services.some((s) => s.title === service) && (
                          <option value={service}>{service}</option>
                        )}
                      {ALL_SERVICE_GROUPS.map((grp) => (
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
                    <label className="block font-crest text-[9.5px] uppercase tracking-wider text-[#C9C1B2] mb-1">
                      Work Stage
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full rounded-lg border border-[#C89B3C]/35 bg-[#09090C] px-2.5 py-2 text-xs font-semibold text-[#F1D58A]"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* DESCRIPTION Box */}
              <div className="bg-[#1B1B22] border-b border-[#C89B3C]/35 py-2 text-center font-crest text-xs font-bold tracking-[0.24em] text-[#F1D58A]">
                DESCRIPTION
              </div>
              <div className="p-4 flex-1">
                <textarea
                  rows={14}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter design sketch notes, neckline cut, Aari embroidery motifs, saree lining/tassels, hook/zip side, and fitting instructions..."
                  className="w-full h-full min-h-[290px] rounded-xl border border-[#C89B3C]/25 bg-[#09090C] p-4 text-sm text-[#FFFDF9] placeholder:text-[#C9C1B2]/40 leading-relaxed focus:outline-none focus:border-[#F1D58A]"
                />
              </div>
            </div>
          </div>

          {/* Save Button Row */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#C89B3C]/25">
            <div>
              {savedNotice && (
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#25D366]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Order Form Saved Successfully!</span>
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 rounded-full border border-[#C89B3C]/45 text-xs uppercase tracking-wider font-semibold text-[#DED6C6] hover:bg-[#1E1E24] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`inline-flex items-center gap-2 px-8 py-3 rounded-full text-xs uppercase tracking-[0.16em] font-bold shadow-lg cursor-pointer transition-all ${
                  savedNotice
                    ? 'bg-[#25D366] text-[#070709]'
                    : 'bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709]'
                }`}
              >
                {savedNotice ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>{savedNotice ? 'Order Saved!' : 'Save Order Form'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
