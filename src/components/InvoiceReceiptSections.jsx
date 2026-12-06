import React from 'react';
import { MapPin, Mail, Phone, Instagram, Landmark } from 'lucide-react';
import { STUDIO_BANK_DETAILS, ALTERATION_POLICY_CLAUSES } from '../lib/invoicePdf';

export function CornerFlourish({ className = '' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={`w-7 h-7 sm:w-9 sm:h-9 text-[#C89B3C] pointer-events-none ${className}`}
      fill="none"
    >
      <path d="M2 42 C6 18, 18 6, 42 2" stroke="currentColor" strokeWidth="2.2" />
      <path d="M2 26 Q18 22 26 2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="13" cy="13" r="3" fill="currentColor" />
      <circle cx="44" cy="4" r="2" fill="currentColor" />
      <circle cx="4" cy="44" r="2" fill="currentColor" />
    </svg>
  );
}

export function InvoiceStudioHeader({ studioInfo }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-[#C89B3C]/70">
      <div className="flex items-start gap-3.5 sm:gap-5">
        <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-xl bg-[#0B1548] border-2 border-[#C89B3C] p-2 flex items-center justify-center shadow-md shrink-0">
          <img
            src="/images/logo-n-gold.jpg"
            alt="New Look Designer Studio Gold N Logo"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="space-y-1.5 min-w-0">
          <h4 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B1548] leading-tight">
            New Look Designer Studio
          </h4>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#0B1548]">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#C89B3C]" />
              <span>97911 35987</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Instagram className="w-3.5 h-3.5 text-[#C89B3C]" />
              <span>{studioInfo.instagramHandle}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#C89B3C]" />
              <span className="break-all">{studioInfo.email}</span>
            </span>
          </div>
          <p className="flex items-start gap-1.5 text-[11px] sm:text-xs text-[#4A5568] leading-snug">
            <MapPin className="w-3.5 h-3.5 text-[#C89B3C] shrink-0 mt-0.5" />
            <span>
              8/352, MGR Street, Vijaya Nagaram, Medavakkam, Chennai, Tamil Nadu - 600100
            </span>
          </p>
        </div>
      </div>

      <div className="sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2">
        <p className="font-crest text-sm sm:text-base font-bold tracking-[0.14em] text-[#0B1548]">
          CASH BILL / INVOICE
        </p>
        <span className="inline-block px-3 py-1 rounded bg-[#0B1548] border border-[#C89B3C] text-[#F1D58A] font-crest text-[9px] font-bold tracking-[0.16em] uppercase">
          ORIGINAL FOR RECIPIENT
        </span>
      </div>
    </div>
  );
}

export function InvoiceBankAndPolicy() {
  return (
    <div className="lg:col-span-6 space-y-3.5 order-2 lg:order-1">
      <div className="rounded-xl border border-[#C89B3C]/60 bg-[#FAF6EC]/70 p-3.5 sm:p-4 text-[11px] sm:text-xs space-y-1.5">
        <p className="inline-flex items-center gap-1.5 font-crest text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B1548] pb-1 border-b border-[#C89B3C]/40 w-full">
          <Landmark className="w-3.5 h-3.5 text-[#C89B3C]" />
          <span>Bank &amp; UPI Payment Details</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-[#0B1548] pt-0.5">
          <p>
            <span className="text-[#4A5568]">Account Name:</span>{' '}
            <strong className="font-bold">{STUDIO_BANK_DETAILS.accountName}</strong>
          </p>
          <p>
            <span className="text-[#4A5568]">Bank:</span>{' '}
            <strong className="font-bold">{STUDIO_BANK_DETAILS.bankName}</strong>
          </p>
          <p>
            <span className="text-[#4A5568]">A/C No:</span>{' '}
            <strong className="font-bold">{STUDIO_BANK_DETAILS.accountNumber}</strong>
          </p>
          <p>
            <span className="text-[#4A5568]">IFSC:</span>{' '}
            <strong className="font-bold">{STUDIO_BANK_DETAILS.ifsc}</strong>
          </p>
          <p className="sm:col-span-2">
            <span className="text-[#4A5568]">Branch:</span>{' '}
            <span className="font-semibold">{STUDIO_BANK_DETAILS.branch}</span>
          </p>
          <p className="sm:col-span-2">
            <span className="text-[#4A5568]">UPI ID:</span>{' '}
            <strong className="font-bold">{STUDIO_BANK_DETAILS.upiId}</strong>
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#C89B3C]/40 bg-[#FFFDF9] p-3.5 text-[10.5px] sm:text-[11px] text-[#4A5568] space-y-1.5 leading-snug">
        <p className="font-crest text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#0B1548]">
          Alteration Policy
        </p>
        {ALTERATION_POLICY_CLAUSES.map((clause) => (
          <p key={clause.title}>
            <strong className="text-[#0B1548]">{clause.title}:</strong> {clause.body}
          </p>
        ))}
      </div>
    </div>
  );
}

export function InvoiceSignatureCard() {
  return (
    <div className="rounded-xl border-2 border-[#C89B3C] bg-[#FFFDF9] px-6 py-4 text-center space-y-1">
      <p className="font-editorial italic text-2xl font-bold text-[#0B1548] leading-tight">
        Safiullah Hussain
      </p>
      <p className="font-crest text-[8.5px] font-bold tracking-[0.28em] text-[#C89B3C] uppercase pb-1">
        FASHION DESIGNER
      </p>
      <p className="text-xs font-bold text-[#0B1548]">Signature</p>
      <p className="text-xs text-[#4A5568]">New Look Designer Studio</p>
    </div>
  );
}

export function InvoiceQrAndFooter() {
  return (
    <>
      <div className="mt-5 pt-4 border-t border-[#C89B3C]/50 grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#C89B3C]/55 bg-[#FAF6EC]/60 p-3.5 flex items-center gap-4">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-lg bg-white border border-[#C89B3C]/45 p-1 shrink-0 overflow-hidden flex items-center justify-center">
            <img
              src="/images/upi-qr-clean.png"
              alt="Union Bank UPI QR Code - H Safi Ullah"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0 space-y-1 text-xs">
            <p className="font-crest text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B1548]">
              Scan &amp; Pay via UPI
            </p>
            <p className="font-bold text-[#0B1548] truncate">{STUDIO_BANK_DETAILS.accountName}</p>
            <p className="text-[11px] text-[#4A5568] truncate">{STUDIO_BANK_DETAILS.bankName}</p>
            <p className="text-[11px] font-semibold text-[#0B1548] break-all">
              {STUDIO_BANK_DETAILS.upiId}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#C89B3C]/55 bg-[#FAF6EC]/60 p-3.5 flex items-center gap-4">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-lg bg-white border border-[#C89B3C]/45 p-1 shrink-0 overflow-hidden flex items-center justify-center">
            <img
              src="/images/google-review-qr-clean.png"
              alt="Rate New Look Designer Studio on Google QR Code"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0 space-y-1 text-xs">
            <p className="font-crest text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B1548]">
              Rate Us on Google
            </p>
            <p className="font-semibold text-[#0B1548] leading-snug">Loved your custom fit?</p>
            <p className="text-[11px] text-[#4A5568] leading-snug">
              Scan the QR code to share your 5★ Google review!
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-[#C89B3C]/25 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#4A5568]">
        <span>
          Goods once sold cannot be taken or exchanged. ·{' '}
          <strong className="text-[#0B1548]">E.&amp;O.E.</strong>
        </span>
        <span>New Look Designer Studio · Est. 1993 · Customized Designer</span>
      </div>
    </>
  );
}
