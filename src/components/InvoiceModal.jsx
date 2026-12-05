import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Save,
  Download,
  Printer,
  MessageCircle,
  Plus,
  Trash2,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
  Instagram,
  Landmark,
} from 'lucide-react';
import {
  STUDIO_INFO,
  buildCustomerWhatsAppLink,
  buildWhatsAppBusinessIntentLink,
  isMobileOrWebView,
  isAndroidDevice,
} from '../data/studioData';
import { downloadInvoicePdf, numberToIndianWords } from '../lib/invoicePdf';

function addDaysIso(isoDate, days) {
  const base = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return '';
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

function CornerFlourish({ className = '' }) {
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

export default function InvoiceModal({ enquiry, customers = [], onSave, onClose }) {
  const [billNo, setBillNo] = useState('');
  const [billDate, setBillDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [items, setItems] = useState([]);
  const [advancePaid, setAdvancePaid] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [waFallbackUrl, setWaFallbackUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const prevEnquiryIdRef = useRef(null);

  const matchingCustomers = useMemo(() => {
    if (!enquiry?.isQuickDraft || !customers.length) return [];
    const nq = customerName.trim().toLowerCase();
    const pq = customerPhone.replace(/\D/g, '');
    if (!nq && !pq) return customers.slice(0, 6);
    return customers
      .filter(
        (c) =>
          (nq && c.name.toLowerCase().includes(nq)) ||
          (pq && c.phoneDigits.includes(pq))
      )
      .slice(0, 5);
  }, [enquiry?.isQuickDraft, customers, customerName, customerPhone]);

  useEffect(() => {
    if (!enquiry) {
      prevEnquiryIdRef.current = null;
      return;
    }
    const prevId = prevEnquiryIdRef.current;
    prevEnquiryIdRef.current = enquiry.id;
    // Keep live inputs & notices intact when a Quick Invoice draft upgrades to its saved DB ID
    if (prevId === '__quick__' && enquiry.id !== '__quick__') return;

    const saved = enquiry.invoice;
    const today = new Date().toISOString().slice(0, 10);
    const defaultDue =
      enquiry.eventDate && /^\d{4}-\d{2}-\d{2}$/.test(enquiry.eventDate)
        ? enquiry.eventDate
        : addDaysIso(today, 7);

    setBillNo(saved?.billNo || enquiry.orderNo?.replace('NL-', '') || '845');
    setBillDate(saved?.billDate || today);
    setDueDate(saved?.dueDate || defaultDue);
    setCustomerName(saved?.customerName || enquiry.name || '');
    setCustomerPhone(saved?.customerPhone || enquiry.phone || '');
    setItems(
      saved?.items?.length
        ? saved.items
        : [
            {
              id: `row-${Date.now()}`,
              particulars: enquiry.service || 'Custom Tailoring',
              qty: 1,
              rate: 1500,
            },
          ]
    );
    setAdvancePaid(saved?.advancePaid ?? '');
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

  const updateItem = (id, field, value) => {
    setItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: `row-${Date.now()}-${prev.length}`, particulars: '', qty: 1, rate: 0 },
    ]);
  };

  const removeItem = (id) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const computeRowAmount = (row) => {
    const qty = Number(row.qty) || 0;
    const rate = Number(row.rate) || 0;
    const total = Math.max(0, qty * rate);
    return { total, rs: Math.floor(total) };
  };

  const grandTotal = items.reduce((sum, r) => sum + computeRowAmount(r).total, 0);
  const grandRs = Math.floor(grandTotal);
  const advNum = Number(advancePaid) || 0;
  const balanceDue = Math.max(0, grandTotal - advNum);

  const buildInvoicePayload = () => {
    const cleanItems = items
      .filter((r) => String(r.particulars || '').trim() || Number(r.rate) > 0)
      .map((r) => ({
        ...r,
        particulars: String(r.particulars || '').trim() || enquiry.service || 'Custom Tailoring',
        qty: Math.max(1, Number(r.qty) || 1),
        rate: Math.max(0, Number(r.rate) || 0),
      }));

    return {
      billNo: billNo.trim() || '845',
      billDate,
      dueDate,
      customerName: customerName.trim() || enquiry.name || 'Customer',
      customerPhone: customerPhone.trim() || enquiry.phone || '',
      items: cleanItems.length ? cleanItems : items,
      advancePaid: advNum,
      grandTotal,
    };
  };

  const showSavedBanner = (msg) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 3500);
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSave(enquiry.id, { invoice: buildInvoicePayload() });
    showSavedBanner('Invoice Saved in Admin!');
  };

  const handleSaveAndDownload = async () => {
    const payload = buildInvoicePayload();
    onSave(enquiry.id, { invoice: payload });
    setDownloading(true);
    try {
      const filename = await downloadInvoicePdf(payload, STUDIO_INFO);
      showSavedBanner(`Saved & Downloaded: ${filename}`);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    onSave(enquiry.id, { invoice: buildInvoicePayload() });
    setTimeout(() => window.print(), 120);
  };

  const handleSendWhatsApp = () => {
    const payload = buildInvoicePayload();
    onSave(enquiry.id, { invoice: payload });

    const lines = items
      .filter((r) => r.particulars.trim())
      .map(
        (r, i) =>
          `${i + 1}. ${r.particulars} (${r.qty} × ₹${r.rate}) = ₹${computeRowAmount(r).total.toLocaleString('en-IN')}`
      )
      .join('\n');

    const msg = [
      `*New Look Designer Studio — Cash Bill / Invoice*`,
      `Invoice No: #${payload.billNo} | Date: ${payload.billDate}`,
      payload.dueDate ? `Due Date: ${payload.dueDate}` : null,
      `Customer: ${payload.customerName} (${payload.customerPhone})`,
      ``,
      lines,
      ``,
      `*Total Amount: ₹${grandRs.toLocaleString('en-IN')}*`,
      advNum > 0 ? `Received Amount: ₹${advNum.toLocaleString('en-IN')}` : null,
      advNum > 0 ? `Balance Due: ₹${Math.floor(balanceDue).toLocaleString('en-IN')}` : null,
      ``,
      `Thank you for choosing New Look Designer Studio!`,
      `Instagram: ${STUDIO_INFO.instagramHandle} | Ph: ${STUDIO_INFO.phoneDisplay}`,
    ]
      .filter((x) => x !== null)
      .join('\n');

    const waUrl = buildCustomerWhatsAppLink(payload.customerPhone, msg);
    const waBizUrl = isAndroidDevice()
      ? buildWhatsAppBusinessIntentLink(payload.customerPhone, msg)
      : waUrl;
    navigator.clipboard?.writeText(msg);
    setWaFallbackUrl(waBizUrl);
    if (isMobileOrWebView()) {
      showSavedBanner('Bill Copied! Open WhatsApp Business.');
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
        className="printable-invoice bg-[#111115] rounded-2xl max-w-4xl w-full border border-[#C89B3C]/70 shadow-2xl my-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Dark Gold Action Toolbar */}
        <div className="no-print bg-[#09090C] border-b border-[#C89B3C]/35 px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-crest text-xs uppercase tracking-[0.2em] text-[#F1D58A] font-bold">
              Customer Invoice / Cash Bill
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
              onClick={handleSaveAndDownload}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] text-[#070709] hover:brightness-105 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading ? 'Preparing PDF...' : 'Download PDF'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#1E1E24] border border-[#C89B3C]/45 text-[#F1D58A] hover:bg-[#2A2A33] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#1E1E24] border border-[#48BB78]/45 text-[#9AE6B4] hover:bg-[#2A2A33] cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Copy / WhatsApp Bill</span>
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
              aria-label="Close invoice modal"
              onClick={onClose}
              className="w-9 h-9 rounded-full border border-[#C89B3C]/45 flex items-center justify-center text-[#F1D58A] hover:bg-[#D4AF37] hover:text-[#070709] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Ornate Gold-Framed Bill Pattern Styled in Client Midnight Navy (#0B1548) & Gold */}
        <form onSubmit={handleSave} className="p-2.5 sm:p-7">
          <div className="relative bg-[#FFFDF9] text-[#0B1548] rounded-xl border-2 border-[#C89B3C] p-4 sm:p-8 shadow-inner overflow-hidden">
            {/* Ornate Gold Corner Flourishes */}
            <CornerFlourish className="absolute top-1.5 left-1.5" />
            <CornerFlourish className="absolute top-1.5 right-1.5 -scale-x-100" />
            <CornerFlourish className="absolute bottom-1.5 left-1.5 -scale-y-100" />
            <CornerFlourish className="absolute bottom-1.5 right-1.5 scale-x-[-1] scale-y-[-1]" />

            {/* Top Brand Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-[#C89B3C]/70">
              <div className="flex items-start gap-3.5 sm:gap-5">
                {/* Midnight Navy & Gold N Emblem Card */}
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
                      <span>{STUDIO_INFO.instagramHandle}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#C89B3C]" />
                      <span className="break-all">{STUDIO_INFO.email}</span>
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

            {/* Invoice No, Invoice Date & Due Date Strip */}
            <div className="py-3.5 border-b border-[#C89B3C]/65 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
              <div>
                <span className="block text-[11px] font-semibold text-[#4A5568]">Invoice No.</span>
                <input
                  type="text"
                  value={billNo}
                  onChange={(e) => setBillNo(e.target.value)}
                  className="w-full max-w-[140px] border-b border-[#C89B3C]/50 bg-transparent py-0.5 font-bold text-[#0B1548] focus:outline-none focus:border-[#0B1548]"
                />
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-[#4A5568]">Invoice Date</span>
                <input
                  type="date"
                  value={billDate}
                  onChange={(e) => setBillDate(e.target.value)}
                  className="w-full max-w-[160px] border-b border-[#C89B3C]/50 bg-transparent py-0.5 font-bold text-[#0B1548] focus:outline-none focus:border-[#0B1548]"
                />
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-[#4A5568]">Due Date</span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full max-w-[160px] border-b border-[#C89B3C]/50 bg-transparent py-0.5 font-bold text-[#0B1548] focus:outline-none focus:border-[#0B1548]"
                />
              </div>
            </div>

            {/* Bill To Block */}
            <div className="py-4 space-y-2 text-xs sm:text-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A5568]">
                Bill To
              </p>
              {enquiry.isQuickDraft && matchingCustomers.length > 0 && (
                <div className="no-print flex flex-wrap items-center gap-1.5 pb-1">
                  <span className="text-[10.5px] font-semibold text-[#4A5568]">
                    Quick Pick Existing:
                  </span>
                  {matchingCustomers.map((cust) => (
                    <button
                      key={cust.key}
                      type="button"
                      onClick={() => {
                        setCustomerName(cust.name);
                        setCustomerPhone(cust.phone);
                      }}
                      className="px-2.5 py-0.5 rounded-full bg-[#EEF1F8] hover:bg-[#D4AF37]/30 border border-[#C89B3C]/60 text-[11px] font-semibold text-[#0B1548] cursor-pointer"
                    >
                      {cust.name} ({cust.orderCount})
                    </button>
                  ))}
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-2 max-w-xl">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Customer Name"
                  className="border-b border-[#C89B3C]/45 bg-transparent py-0.5 text-base font-bold text-[#0B1548] focus:outline-none focus:border-[#0B1548]"
                />
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-[#4A5568] shrink-0">Mobile</span>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full border-b border-[#C89B3C]/45 bg-transparent py-0.5 font-semibold text-[#0B1548] focus:outline-none focus:border-[#0B1548]"
                  />
                </div>
              </div>
            </div>

            {/* Navy & Gold Services Table (No | SERVICES | Qty. | Rate | Total) */}
            <div className="mt-1">
              <table className="w-full table-fixed sm:table-auto border-collapse text-[11px] sm:text-sm">
                <thead>
                  <tr className="bg-[#0B1548] text-[#F1D58A] text-[10px] sm:text-xs uppercase tracking-wider">
                    <th className="py-2.5 px-1 sm:px-3 w-7 sm:w-12 text-center font-bold">
                      No
                    </th>
                    <th className="py-2.5 px-1.5 sm:px-3 text-left font-bold">
                      SERVICES
                    </th>
                    <th className="py-2.5 px-1 sm:px-3 w-9 sm:w-20 text-center font-bold">
                      Qty.
                    </th>
                    <th className="py-2.5 px-1 sm:px-3 w-14 sm:w-28 text-right font-bold">
                      Rate
                    </th>
                    <th className="py-2.5 px-1.5 sm:px-3 w-15 sm:w-28 text-right font-bold">
                      Total
                    </th>
                    <th className="no-print py-2.5 px-1 w-6 sm:w-10" />
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#C89B3C]/25">
                  {items.map((row, idx) => {
                    const { rs } = computeRowAmount(row);
                    return (
                      <tr key={row.id} className="hover:bg-[#F6F7FB]">
                        <td className="py-2.5 px-1 sm:px-3 text-center font-semibold text-[#0B1548]">
                          {idx + 1}
                        </td>
                        <td className="py-1.5 px-1 sm:px-3">
                          <input
                            type="text"
                            value={row.particulars}
                            onChange={(e) => updateItem(row.id, 'particulars', e.target.value)}
                            placeholder="Item / Stitching..."
                            className="w-full min-w-0 bg-transparent px-1 py-1 font-medium text-[#0B1548] focus:outline-none focus:bg-[#EEF1F8] rounded"
                          />
                        </td>
                        <td className="py-1.5 px-0.5 sm:px-3">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={row.qty}
                            onChange={(e) => updateItem(row.id, 'qty', e.target.value)}
                            className="w-full min-w-0 bg-transparent px-0.5 sm:px-1 py-1 text-center font-semibold text-[#0B1548] focus:outline-none focus:bg-[#EEF1F8] rounded [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                        </td>
                        <td className="py-1.5 px-0.5 sm:px-3">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={row.rate}
                            onChange={(e) => updateItem(row.id, 'rate', e.target.value)}
                            className="w-full min-w-0 bg-transparent px-0.5 sm:px-1 py-1 text-right font-semibold text-[#0B1548] focus:outline-none focus:bg-[#EEF1F8] rounded [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                        </td>
                        <td className="py-2.5 px-1 sm:px-3 text-right font-bold text-[#0B1548]">
                          ₹{rs.toLocaleString('en-IN')}
                        </td>
                        <td className="no-print py-1.5 px-0.5 text-center">
                          <button
                            type="button"
                            aria-label="Remove bill row"
                            onClick={() => removeItem(row.id)}
                            className="p-0.5 sm:p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  <tr className="no-print bg-[#FAFBFD]">
                    <td colSpan={6} className="px-2 sm:px-3 py-2">
                      <button
                        type="button"
                        onClick={addItem}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1548] hover:text-[#C89B3C] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Line Item</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* SUBTOTAL Bar */}
              <div className="bg-[#EEF1F8] border-y border-[#C89B3C]/45 px-3 sm:px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm font-bold text-[#0B1548]">
                <span>SUBTOTAL</span>
                <span>₹{grandRs.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Bottom Summary + Bank Details + Alteration Policy + Signature Box */}
            <div className="pt-5 grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 space-y-3.5 order-2 lg:order-1">
                {/* Bank Account & UPI Details */}
                <div className="rounded-xl border border-[#C89B3C]/60 bg-[#FAF6EC]/70 p-3.5 sm:p-4 text-[11px] sm:text-xs space-y-1.5">
                  <p className="inline-flex items-center gap-1.5 font-crest text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B1548] pb-1 border-b border-[#C89B3C]/40 w-full">
                    <Landmark className="w-3.5 h-3.5 text-[#C89B3C]" />
                    <span>Bank &amp; UPI Payment Details</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-[#0B1548] pt-0.5">
                    <p>
                      <span className="text-[#4A5568]">Account Name:</span>{' '}
                      <strong className="font-bold">H Safi Ullah</strong>
                    </p>
                    <p>
                      <span className="text-[#4A5568]">Bank:</span>{' '}
                      <strong className="font-bold">Union Bank of India</strong>
                    </p>
                    <p>
                      <span className="text-[#4A5568]">A/C No:</span>{' '}
                      <strong className="font-bold">11981 00110 05542</strong>
                    </p>
                    <p>
                      <span className="text-[#4A5568]">IFSC:</span>{' '}
                      <strong className="font-bold">UBIN0811980</strong>
                    </p>
                    <p className="sm:col-span-2">
                      <span className="text-[#4A5568]">Branch:</span>{' '}
                      <span className="font-semibold">Medavakkam Perumbakkam Main Road</span>
                    </p>
                    <p className="sm:col-span-2">
                      <span className="text-[#4A5568]">UPI ID:</span>{' '}
                      <strong className="font-bold">hsafiullah84@uboi</strong>
                    </p>
                  </div>
                </div>

                {/* Alteration Policy */}
                <div className="rounded-xl border border-[#C89B3C]/40 bg-[#FFFDF9] p-3.5 text-[10.5px] sm:text-[11px] text-[#4A5568] space-y-1.5 leading-snug">
                  <p className="font-crest text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#0B1548]">
                    Alteration Policy
                  </p>
                  <p>
                    <strong className="text-[#0B1548]">7-Day Window:</strong> Customers must inform us of any required alterations within 7 days of delivery or pickup. Requests made after 7 days will be treated as a new alteration order and charged accordingly.
                  </p>
                  <p>
                    <strong className="text-[#0B1548]">Scope of Alterations:</strong> Minor fit adjustments requested within 7 days are complimentary; design changes or added materials will incur extra charges.
                  </p>
                  <p>
                    <strong className="text-[#0B1548]">Pickup &amp; Delivery:</strong> Customers may bring the dress directly to our studio, or request doorstep pickup and delivery at an additional courier charge.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4 order-1 lg:order-2">
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex items-center justify-between font-bold text-[#0B1548] pb-2 border-b-2 border-[#C89B3C]">
                    <span className="text-sm sm:text-base">Total Amount</span>
                    <span className="text-base sm:text-lg">₹{grandRs.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex items-center justify-between text-[#4A5568]">
                    <span>Received Amount</span>
                    <div className="flex items-center gap-1 font-semibold text-[#0B1548]">
                      <span>₹</span>
                      <input
                        type="number"
                        min="0"
                        value={advancePaid}
                        onChange={(e) => setAdvancePaid(e.target.value)}
                        placeholder="0"
                        className="w-20 sm:w-24 border-b border-[#C89B3C]/60 bg-transparent text-right font-bold text-[#0B1548] px-1 py-0.5 focus:outline-none focus:border-[#0B1548] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                  </div>

                  {advNum > 0 && (
                    <div className="flex items-center justify-between font-bold text-[#0B1548]">
                      <span>Balance Due</span>
                      <span>₹{Math.floor(balanceDue).toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  <div className="pt-1.5">
                    <p className="text-xs font-bold text-[#0B1548]">Total Amount (in words)</p>
                    <p className="text-xs text-[#4A5568] mt-0.5">
                      {numberToIndianWords(grandTotal)}
                    </p>
                  </div>
                </div>

                {/* Gold-Bordered Signature Card */}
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
              </div>
            </div>

            {/* Dual QR Code Footer Band: Bank UPI Payment QR + Google Review QR */}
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
                  <p className="font-bold text-[#0B1548] truncate">H Safi Ullah</p>
                  <p className="text-[11px] text-[#4A5568] truncate">Union Bank of India</p>
                  <p className="text-[11px] font-semibold text-[#0B1548] break-all">
                    hsafiullah84@uboi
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
                  <p className="font-semibold text-[#0B1548] leading-snug">
                    Loved your custom fit?
                  </p>
                  <p className="text-[11px] text-[#4A5568] leading-snug">
                    Scan the QR code to share your 5★ Google review!
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3.5 pt-2.5 border-t border-[#C89B3C]/25 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#4A5568]">
              <span>Goods once sold cannot be taken or exchanged. · <strong className="text-[#0B1548]">E.&amp;O.E.</strong></span>
              <span>New Look Designer Studio · Est. 1993 · Customized Designer</span>
            </div>
          </div>

          {/* Save & Download PDF Button Row */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-5">
            <div>
              {savedNotice && (
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#25D366]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{savedNotice}</span>
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2.5 sm:gap-3 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-full border border-[#C89B3C]/45 text-xs uppercase tracking-wider font-semibold text-[#DED6C6] hover:bg-[#1E1E24] cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-full border text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors ${
                  savedNotice === 'Invoice Saved in Admin!'
                    ? 'bg-[#25D366] text-[#070709] border-[#25D366] font-bold'
                    : 'border-[#C89B3C]/55 bg-[#1E1E24] hover:bg-[#2A2A33] text-[#F1D58A]'
                }`}
              >
                {savedNotice === 'Invoice Saved in Admin!' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{savedNotice === 'Invoice Saved in Admin!' ? 'Saved!' : 'Save Only'}</span>
              </button>
              <button
                type="button"
                onClick={handleSaveAndDownload}
                disabled={downloading}
                style={
                  savedNotice.startsWith('Saved & Downloaded')
                    ? { backgroundColor: '#25D366', backgroundImage: 'none', color: '#070709' }
                    : undefined
                }
                className={`inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs uppercase tracking-[0.14em] font-bold shadow-lg cursor-pointer transition-all disabled:opacity-60 ${
                  savedNotice.startsWith('Saved & Downloaded')
                    ? 'bg-[#25D366] text-[#070709]'
                    : 'bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709]'
                }`}
              >
                {savedNotice.startsWith('Saved & Downloaded') ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>
                  {downloading
                    ? 'Downloading...'
                    : savedNotice.startsWith('Saved & Downloaded')
                    ? 'PDF Downloaded!'
                    : 'Save & Download PDF'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
