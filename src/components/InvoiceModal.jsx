import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Save,
  Download,
  Printer,
  MessageCircle,
  Plus,
  Trash2,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import {
  STUDIO_INFO,
  ALL_DRESS_OPTIONS,
  buildCustomerWhatsAppLink,
  buildWhatsAppBusinessIntentLink,
  isMobileOrWebView,
  isAndroidDevice,
} from '../data/studioData';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  downloadInvoicePdf,
  generateInvoicePdfAsset,
  triggerPdfDownload,
  encodeInvoiceShareParam,
  buildWhatsAppInvoiceMessage,
  numberToIndianWords,
} from '../lib/invoicePdf';
import {
  CornerFlourish,
  InvoiceStudioHeader,
  InvoiceBankAndPolicy,
  InvoiceSignatureCard,
  InvoiceQrAndFooter,
} from './InvoiceReceiptSections';

function addDaysIso(isoDate, days) {
  const base = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return '';
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

export default function InvoiceModal({ enquiry, onSave, onClose }) {
  const [billNo, setBillNo] = useState('');
  const [billDate, setBillDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [items, setItems] = useState([]);
  const [advancePaid, setAdvancePaid] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [waFallbackUrl, setWaFallbackUrl] = useState('');
  const [readyPdfShare, setReadyPdfShare] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [sendingWa, setSendingWa] = useState(false);
  const prevEnquiryIdRef = useRef(null);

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
    setReadyPdfShare(null);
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

  const handleSendWhatsApp = async () => {
    const payload = buildInvoicePayload();
    const savedId = onSave(enquiry.id, { invoice: payload }) || enquiry.id;
    setSendingWa(true);

    try {
      const { pdfBlob, pdfFile, filename } = await generateInvoicePdfAsset(payload, STUDIO_INFO);
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const needsSnapshot =
        !isSupabaseConfigured ||
        !savedId ||
        String(savedId).startsWith('enq-') ||
        savedId === '__quick__';
      const fallbackToken = needsSnapshot ? encodeInvoiceShareParam(payload) : '';
      const invoiceUrl = origin
        ? `${origin}/invoice/${savedId}${fallbackToken ? `?b=${fallbackToken}` : ''}`
        : '';

      const msg = buildWhatsAppInvoiceMessage({
        payload,
        invoiceUrl,
        studioInfo: STUDIO_INFO,
      });

      const waUrl = buildCustomerWhatsAppLink(payload.customerPhone, msg);
      const waBizUrl = isAndroidDevice()
        ? buildWhatsAppBusinessIntentLink(payload.customerPhone, msg)
        : waUrl;

      navigator.clipboard?.writeText(msg);
      triggerPdfDownload(pdfBlob, filename);
      setWaFallbackUrl(waBizUrl);

      const canSharePdfFile =
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        pdfFile &&
        navigator.canShare({ files: [pdfFile] });

      setReadyPdfShare(
        canSharePdfFile
          ? {
              file: pdfFile,
              filename,
              title: `Invoice #${payload.billNo} — ${payload.customerName}`,
              text: msg,
            }
          : null
      );

      if (isMobileOrWebView()) {
        showSavedBanner(`PDF Ready (${filename})! Tap Share PDF or Open WhatsApp.`);
      } else {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
        showSavedBanner(`PDF Downloaded (${filename}) & WhatsApp Opened!`);
      }
    } finally {
      setSendingWa(false);
    }
  };

  const handleNativeSharePdf = async () => {
    if (!readyPdfShare?.file || typeof navigator?.share !== 'function') return;
    try {
      await navigator.share({
        files: [readyPdfShare.file],
        title: readyPdfShare.title,
        text: readyPdfShare.text,
      });
      showSavedBanner(`Shared PDF: ${readyPdfShare.filename}`);
    } catch {
      // User dismissed share sheet cleanly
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
              disabled={sendingWa}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#1E1E24] border border-[#48BB78]/55 text-[#9AE6B4] hover:bg-[#2A2A33] cursor-pointer disabled:opacity-60"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>{sendingWa ? 'Preparing PDF...' : 'Send PDF to WhatsApp'}</span>
            </button>
            {readyPdfShare && (
              <button
                type="button"
                onClick={handleNativeSharePdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#25D366] text-[#070709] hover:brightness-105 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share PDF File</span>
              </button>
            )}
            {waFallbackUrl && (
              <a
                href={waFallbackUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#1B4332] border border-[#25D366]/65 text-[#B7F4CE] hover:brightness-110"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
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

            <InvoiceStudioHeader studioInfo={STUDIO_INFO} />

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
                  <datalist id="studio-dresses-datalist">
                    {ALL_DRESS_OPTIONS.map((dress) => (
                      <option key={dress} value={dress} />
                    ))}
                  </datalist>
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
                            list="studio-dresses-datalist"
                            value={row.particulars}
                            onChange={(e) => updateItem(row.id, 'particulars', e.target.value)}
                            placeholder="Item / Dress..."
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
              <InvoiceBankAndPolicy />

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

                <InvoiceSignatureCard />
              </div>
            </div>

            <InvoiceQrAndFooter />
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
