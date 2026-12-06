import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Download, Printer, ArrowLeft, CheckCircle2, FileText } from 'lucide-react';
import { STUDIO_INFO } from '../data/studioData';
import { useStudio } from '../context/StudioContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  downloadInvoicePdf,
  decodeInvoiceShareParam,
  numberToIndianWords,
} from '../lib/invoicePdf';
import {
  CornerFlourish,
  InvoiceStudioHeader,
  InvoiceBankAndPolicy,
  InvoiceSignatureCard,
  InvoiceQrAndFooter,
} from '../components/InvoiceReceiptSections';

export default function InvoiceViewPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { enquiries } = useStudio();
  const [remoteInvoice, setRemoteInvoice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState('');

  const encodedSnapshot = useMemo(
    () => decodeInvoiceShareParam(searchParams.get('b') || ''),
    [searchParams]
  );

  const memoryEnquiry = useMemo(
    () => enquiries.find((item) => item.id === id) || null,
    [enquiries, id]
  );

  useEffect(() => {
    let active = true;
    if (!id || memoryEnquiry?.invoice || !isSupabaseConfigured || !supabase || id.startsWith('enq-')) {
      return undefined;
    }
    setLoading(true);
    supabase
      .from('enquiries')
      .select('id, order_no, order_date, name, phone, service, event_date, measurements')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        if (data) {
          const savedInv = data.measurements?.invoice;
          setRemoteInvoice(
            savedInv || {
              billNo: String(data.order_no || '').replace('NL-', '') || '845',
              billDate: data.order_date || new Date().toISOString().slice(0, 10),
              dueDate:
                data.event_date && /^\d{4}-\d{2}-\d{2}$/.test(data.event_date)
                  ? data.event_date
                  : '',
              customerName: data.name || 'Customer',
              customerPhone: data.phone || '',
              items: [
                {
                  id: 'default-1',
                  particulars: data.service || 'Custom Tailoring',
                  qty: 1,
                  rate: 1500,
                },
              ],
              advancePaid: 0,
            }
          );
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, memoryEnquiry]);

  const invoicePayload = useMemo(() => {
    if (memoryEnquiry?.invoice) return memoryEnquiry.invoice;
    if (remoteInvoice) return remoteInvoice;
    if (encodedSnapshot) return encodedSnapshot;
    if (memoryEnquiry) {
      return {
        billNo: String(memoryEnquiry.orderNo || '').replace('NL-', '') || '845',
        billDate: memoryEnquiry.orderDate || new Date().toISOString().slice(0, 10),
        dueDate:
          memoryEnquiry.eventDate && /^\d{4}-\d{2}-\d{2}$/.test(memoryEnquiry.eventDate)
            ? memoryEnquiry.eventDate
            : '',
        customerName: memoryEnquiry.name || 'Customer',
        customerPhone: memoryEnquiry.phone || '',
        items: [
          {
            id: 'mem-1',
            particulars: memoryEnquiry.service || 'Custom Tailoring',
            qty: 1,
            rate: 1500,
          },
        ],
        advancePaid: 0,
      };
    }
    return null;
  }, [memoryEnquiry, remoteInvoice, encodedSnapshot]);

  const handleDownload = async () => {
    if (!invoicePayload) return;
    setDownloading(true);
    try {
      const file = await downloadInvoicePdf(invoicePayload, STUDIO_INFO);
      setDownloadNotice(`Downloaded: ${file}`);
      setTimeout(() => setDownloadNotice(''), 4000);
    } finally {
      setDownloading(false);
    }
  };

  if (loading && !invoicePayload) {
    return (
      <section className="min-h-[65vh] bg-noir-velvet flex items-center justify-center px-4 py-16">
        <div className="text-center space-y-3">
          <FileText className="w-10 h-10 text-[#F1D58A] mx-auto animate-pulse" />
          <p className="font-editorial text-2xl text-[#FFFDF9]">Loading Your Invoice...</p>
        </div>
      </section>
    );
  }

  if (!invoicePayload) {
    return (
      <section className="min-h-[65vh] bg-noir-velvet flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl bg-[#141418] border border-[#C89B3C]/45 p-8 text-center space-y-4">
          <FileText className="w-10 h-10 text-[#F1D58A] mx-auto" />
          <h1 className="font-editorial text-3xl text-[#FFFDF9]">Invoice Not Found</h1>
          <p className="text-sm text-[#DED6C6]/80">
            This invoice link may have expired or is unavailable. Please contact New Look Designer Studio at {STUDIO_INFO.phoneDisplay}.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] text-[#070709] px-6 py-2.5 rounded-full text-xs uppercase tracking-wider font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </section>
    );
  }

  const items = invoicePayload.items || [];
  const grandTotal = items.reduce(
    (sum, r) => sum + Math.max(0, (Number(r.qty) || 0) * (Number(r.rate) || 0)),
    0
  );
  const grandRs = Math.floor(grandTotal);
  const advNum = Number(invoicePayload.advancePaid) || 0;
  const balanceDue = Math.max(0, grandTotal - advNum);

  return (
    <section className="bg-noir-velvet py-8 sm:py-12 px-3 sm:px-6 print:p-0 print:bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="printable-invoice bg-[#111115] rounded-2xl border border-[#C89B3C]/70 shadow-2xl overflow-hidden print:border-0 print:shadow-none">
          {/* Customer Action Toolbar */}
          <div className="no-print bg-[#09090C] border-b border-[#C89B3C]/35 px-4 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-crest text-xs uppercase tracking-[0.2em] text-[#F1D58A] font-bold">
                Digital Cash Bill #{invoicePayload.billNo}
              </span>
              {downloadNotice && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25D366]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{downloadNotice}</span>
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] text-[#070709] hover:brightness-105 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>{downloading ? 'Preparing PDF...' : 'Download PDF Invoice'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#1E1E24] border border-[#C89B3C]/45 text-[#F1D58A] hover:bg-[#2A2A33] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>

          <div className="p-2.5 sm:p-7 print:p-0">
            <div className="relative bg-[#FFFDF9] text-[#0B1548] rounded-xl border-2 border-[#C89B3C] p-4 sm:p-8 shadow-inner overflow-hidden">
              <CornerFlourish className="absolute top-1.5 left-1.5" />
              <CornerFlourish className="absolute top-1.5 right-1.5 -scale-x-100" />
              <CornerFlourish className="absolute bottom-1.5 left-1.5 -scale-y-100" />
              <CornerFlourish className="absolute bottom-1.5 right-1.5 scale-x-[-1] scale-y-[-1]" />

              <InvoiceStudioHeader studioInfo={STUDIO_INFO} />

              <div className="py-3.5 border-b border-[#C89B3C]/65 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div>
                  <span className="block text-[11px] font-semibold text-[#4A5568]">Invoice No.</span>
                  <span className="font-bold text-[#0B1548]">{invoicePayload.billNo}</span>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold text-[#4A5568]">Invoice Date</span>
                  <span className="font-bold text-[#0B1548]">{invoicePayload.billDate}</span>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold text-[#4A5568]">Due Date</span>
                  <span className="font-bold text-[#0B1548]">
                    {invoicePayload.dueDate || 'Flexible'}
                  </span>
                </div>
              </div>

              <div className="py-4 space-y-1.5 text-xs sm:text-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A5568]">
                  Bill To
                </p>
                <p className="text-base font-bold text-[#0B1548]">
                  {invoicePayload.customerName}
                </p>
                {invoicePayload.customerPhone && (
                  <p className="text-xs font-semibold text-[#4A5568]">
                    Mobile:{' '}
                    <span className="text-[#0B1548] font-bold">{invoicePayload.customerPhone}</span>
                  </p>
                )}
              </div>

              <div className="mt-1">
                <table className="w-full table-fixed sm:table-auto border-collapse text-[11px] sm:text-sm">
                  <thead>
                    <tr className="bg-[#0B1548] text-[#F1D58A] text-[10px] sm:text-xs uppercase tracking-wider">
                      <th className="py-2.5 px-1 sm:px-3 w-7 sm:w-12 text-center font-bold">No</th>
                      <th className="py-2.5 px-1.5 sm:px-3 text-left font-bold">SERVICES</th>
                      <th className="py-2.5 px-1 sm:px-3 w-12 sm:w-20 text-center font-bold">Qty.</th>
                      <th className="py-2.5 px-1 sm:px-3 w-16 sm:w-28 text-right font-bold">Rate</th>
                      <th className="py-2.5 px-1.5 sm:px-3 w-18 sm:w-28 text-right font-bold">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C89B3C]/25">
                    {items.map((row, idx) => {
                      const rowTotal = Math.max(0, (Number(row.qty) || 0) * (Number(row.rate) || 0));
                      return (
                        <tr key={row.id || idx}>
                          <td className="py-2.5 px-1 sm:px-3 text-center font-semibold text-[#0B1548]">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-1.5 sm:px-3 font-medium text-[#0B1548]">
                            {row.particulars || 'Custom Tailoring'}
                          </td>
                          <td className="py-2.5 px-1 sm:px-3 text-center font-semibold text-[#0B1548]">
                            {row.qty}
                          </td>
                          <td className="py-2.5 px-1 sm:px-3 text-right font-semibold text-[#0B1548]">
                            ₹{Number(row.rate || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-1.5 sm:px-3 text-right font-bold text-[#0B1548]">
                            ₹{Math.floor(rowTotal).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="bg-[#EEF1F8] border-y border-[#C89B3C]/45 px-3 sm:px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm font-bold text-[#0B1548]">
                  <span>SUBTOTAL</span>
                  <span>₹{grandRs.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="pt-5 grid lg:grid-cols-12 gap-6 items-start">
                <InvoiceBankAndPolicy />

                <div className="lg:col-span-6 space-y-4 order-1 lg:order-2">
                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="flex items-center justify-between font-bold text-[#0B1548] pb-2 border-b-2 border-[#C89B3C]">
                      <span className="text-sm sm:text-base">Total Amount</span>
                      <span className="text-base sm:text-lg">
                        ₹{grandRs.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#4A5568]">
                      <span>Received Amount</span>
                      <span className="font-bold text-[#0B1548]">
                        ₹{Math.floor(advNum).toLocaleString('en-IN')}
                      </span>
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
          </div>
        </div>
      </div>
    </section>
  );
}
