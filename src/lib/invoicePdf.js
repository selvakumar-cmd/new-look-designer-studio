/**
 * Renders the Cash Bill / Invoice in the client's ornate Gold-Frame & Midnight Navy
 * layout onto a crisp high-resolution A4 canvas and exports a standard 1-page PDF.
 */

export function numberToIndianWords(amount) {
  const num = Math.floor(Math.max(0, Number(amount) || 0));
  if (num === 0) return 'Zero Rupees Only';

  const ones = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (n) => {
    if (n < 20) return ones[n];
    return `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ''}`;
  };

  const threeDigits = (n) => {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    const hPart = h ? `${ones[h]} Hundred` : '';
    const rPart = rem ? twoDigits(rem) : '';
    return [hPart, rPart].filter(Boolean).join(' ');
  };

  const parts = [];
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const rest = num % 1000;

  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));

  return `${parts.join(' ')} Rupees Only`;
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function formatRowTotal(row) {
  const qty = Number(row.qty) || 0;
  const rate = Number(row.rate) || 0;
  const total = Math.max(0, qty * rate);
  return { total, rs: Math.floor(total) };
}

function drawCornerFlourish(ctx, cx, cy, flipX, flipY, goldColor) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flipX, flipY);
  ctx.strokeStyle = goldColor;
  ctx.fillStyle = goldColor;
  ctx.lineWidth = 2.5;

  // Classic ornamental frame corner curves
  ctx.beginPath();
  ctx.moveTo(0, 42);
  ctx.bezierCurveTo(6, 18, 18, 6, 42, 0);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.quadraticCurveTo(18, 22, 26, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(14, 14, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(54, 4, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(4, 54, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function canvasToPdfBlob(canvas) {
  const dataUrl = canvas.toDataURL('image/jpeg', 0.98);
  const base64 = dataUrl.split(',')[1];
  const binary = atob(base64);
  const imgBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    imgBytes[i] = binary.charCodeAt(i);
  }

  // Fit cleanly inside A4 portrait (595.28 x 841.89 pt) with 18pt margin
  const pageW = 595.28;
  const pageH = 841.89;
  const margin = 18;
  const availW = pageW - margin * 2;
  const availH = pageH - margin * 2;
  const scale = Math.min(availW / canvas.width, availH / canvas.height);
  const drawW = +(canvas.width * scale).toFixed(2);
  const drawH = +(canvas.height * scale).toFixed(2);
  const drawX = +((pageW - drawW) / 2).toFixed(2);
  const drawY = +(pageH - margin - drawH).toFixed(2);

  const enc = new TextEncoder();
  const contentStream = `q\n${drawW} 0 0 ${drawH} ${drawX} ${drawY} cm\n/Im0 Do\nQ\n`;
  const contentBytes = enc.encode(contentStream);

  const parts = [];
  const offsets = [0];
  let byteLen = 0;

  const pushStr = (str) => {
    const b = enc.encode(str);
    parts.push(b);
    byteLen += b.length;
  };
  const pushBytes = (arr) => {
    parts.push(arr);
    byteLen += arr.length;
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  offsets[1] = byteLen;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets[2] = byteLen;
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  offsets[3] = byteLen;
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets[4] = byteLen;
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  pushBytes(imgBytes);
  pushStr('\nendstream\nendobj\n');

  offsets[5] = byteLen;
  pushStr(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr('endstream\nendobj\n');

  const xrefStart = byteLen;
  pushStr(`xref\n0 6\n0000000000 65535 f \n`);
  for (let i = 1; i <= 5; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

  return new Blob(parts, { type: 'application/pdf' });
}

export const STUDIO_BANK_DETAILS = {
  accountName: 'H Safi Ullah',
  bankName: 'Union Bank of India',
  accountNumber: '11981 00110 05542',
  ifsc: 'UBIN0811980',
  branch: 'Medavakkam Perumbakkam Main Road',
  upiId: 'hsafiullah84@uboi',
};

export const ALTERATION_POLICY_CLAUSES = [
  {
    title: '7-Day Window',
    body: 'Customers must inform us of any required alterations within 7 days of delivery or pickup. Requests made after 7 days will be treated as a new alteration order and charged accordingly.',
  },
  {
    title: 'Scope of Alterations',
    body: 'Minor fit adjustments requested within 7 days are complimentary; design changes or added materials will incur extra charges.',
  },
  {
    title: 'Pickup & Delivery',
    body: 'Customers may bring the dress directly to our studio, or request doorstep pickup and delivery at an additional courier charge.',
  },
];

export function encodeInvoiceShareParam(payload) {
  try {
    const minimal = {
      billNo: payload.billNo || '',
      billDate: payload.billDate || '',
      dueDate: payload.dueDate || '',
      customerName: payload.customerName || '',
      customerPhone: payload.customerPhone || '',
      advancePaid: Number(payload.advancePaid) || 0,
      items: (payload.items || []).map((r) => ({
        particulars: r.particulars || '',
        qty: Number(r.qty) || 1,
        rate: Number(r.rate) || 0,
      })),
    };
    const json = JSON.stringify(minimal);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeInvoiceShareParam(param) {
  try {
    if (!param) return null;
    const norm = param.replace(/-/g, '+').replace(/_/g, '/');
    const pad = norm + '='.repeat((4 - (norm.length % 4)) % 4);
    const bin = atob(pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      ...parsed,
      items: (parsed.items || []).map((r, i) => ({
        id: `shared-${i}`,
        particulars: r.particulars || 'Custom Tailoring',
        qty: Number(r.qty) || 1,
        rate: Number(r.rate) || 0,
      })),
    };
  } catch {
    return null;
  }
}

export function buildWhatsAppInvoiceMessage({ payload, invoiceUrl, studioInfo }) {
  const items = payload.items || [];
  const grandTotal = items.reduce((sum, r) => sum + formatRowTotal(r).total, 0);
  const grandRs = Math.floor(grandTotal);
  const advNum = Number(payload.advancePaid) || 0;
  const balanceDue = Math.max(0, grandTotal - advNum);

  const lines = items
    .filter((r) => String(r.particulars || '').trim())
    .map(
      (r, i) =>
        `${i + 1}. ${r.particulars} (${r.qty} × ₹${r.rate}) = ₹${formatRowTotal(r).total.toLocaleString('en-IN')}`
    )
    .join('\n');

  return [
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
    invoiceUrl ? `` : null,
    invoiceUrl ? `📄 *Download PDF Invoice:*\n${invoiceUrl}` : null,
    ``,
    `Thank you for choosing New Look Designer Studio!`,
    `Instagram: ${studioInfo?.instagramHandle || '@newlookdesigner_1993'} | Ph: ${studioInfo?.phoneDisplay || '+91 97911 35987'}`,
  ]
    .filter((x) => x !== null)
    .join('\n');
}

export function triggerPdfDownload(pdfBlob, filename) {
  const url = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function generateInvoicePdfAsset(payload, studioInfo) {
  const NAVY = '#0B1548';
  const GOLD = '#C89B3C';
  const GOLD_LIGHT = '#F1D58A';
  const SLATE = '#4A5568';
  const TINT = '#EEF1F8';
  const FONT = '"Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  const SERIF = '"Cormorant Garamond", Georgia, serif';

  const W = 1240;
  const outerPad = 42;
  const innerPad = 44;
  const contentX = outerPad + innerPad;
  const contentW = W - contentX * 2;
  const items = payload.items || [];

  const measCanvas = document.createElement('canvas');
  const mCtx = measCanvas.getContext('2d');
  mCtx.font = `500 22px ${FONT}`;

  const colNo = 76;
  const colQty = 110;
  const colRate = 170;
  const colTotal = 180;
  const colServices = contentW - (colNo + colQty + colRate + colTotal);

  const measuredRows = items.map((row) => {
    const lines = wrapText(mCtx, row.particulars || 'Custom Tailoring', colServices - 32);
    return { row, lines, h: Math.max(58, lines.length * 30 + 28) };
  });

  const itemsH = measuredRows.reduce((s, r) => s + r.h, 0);
  const [logoImg, upiQrImg, reviewQrImg] = await Promise.all([
    loadImage('/images/logo-n-gold.jpg'),
    loadImage('/images/upi-qr-clean.png'),
    loadImage('/images/google-review-qr-clean.png'),
  ]);

  const advNum = Number(payload.advancePaid) || 0;
  const grandTotal = items.reduce((s, r) => s + formatRowTotal(r).total, 0);
  const balanceDue = Math.max(0, grandTotal - advNum);

  const policyColW = 540;
  const policyTextW = policyColW - 32;
  mCtx.font = `500 14.5px ${FONT}`;
  const policyEntries = [
    '7-Day Window: Customers must inform us of any required alterations within 7 days of delivery or pickup. Requests made after 7 days will be treated as a new alteration order and charged accordingly.',
    'Scope of Alterations: Minor fit adjustments requested within 7 days are complimentary; design changes or added materials will incur extra charges.',
    'Pickup & Delivery: Customers may bring the dress directly to our studio, or request doorstep pickup and delivery at an additional courier charge.',
  ].map((txt) => wrapText(mCtx, txt, policyTextW));
  const policyTotalLines = policyEntries.reduce((sum, arr) => sum + arr.length, 0);
  const bankBoxH = 176;
  const policyBoxH = 54 + policyTotalLines * 19 + (policyEntries.length - 1) * 7;
  const leftColH = bankBoxH + 16 + policyBoxH;
  const rightColH = advNum > 0 ? 414 : 376;

  const headerH = 242;
  const metaH = 112;
  const billToH = 132;
  const theadH = 56;
  const subtotalH = 56;
  const summarySignatureH = Math.max(leftColH, rightColH) + 24;
  const qrBandH = 212;
  const bottomFooterH = 58;

  const minH = 1754;
  const neededH =
    outerPad * 2 +
    28 +
    headerH +
    metaH +
    billToH +
    theadH +
    Math.max(itemsH, 220) +
    subtotalH +
    summarySignatureH +
    qrBandH +
    bottomFooterH;
  const H = Math.max(minH, neededH);

  // Render at 2x DPI (2480 x 3508+) so zoomed PDF & QR codes stay razor sharp
  const SCALE = 2;
  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d');
  ctx.scale(SCALE, SCALE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Crisp ivory-white background
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, W, H);

  // Outer Gold Border + Corner Flourishes (matching reference pattern)
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(outerPad, outerPad, W - outerPad * 2, H - outerPad * 2);

  drawCornerFlourish(ctx, outerPad + 10, outerPad + 10, 1, 1, GOLD);
  drawCornerFlourish(ctx, W - outerPad - 10, outerPad + 10, -1, 1, GOLD);
  drawCornerFlourish(ctx, outerPad + 10, H - outerPad - 10, 1, -1, GOLD);
  drawCornerFlourish(ctx, W - outerPad - 10, H - outerPad - 10, -1, -1, GOLD);

  let y = outerPad + 34;

  // 1. Top Header Band (Logo Box Left, Studio Details Center, CASH BILL Badge Right)
  const logoBoxSize = 158;
  const logoX = contentX;
  const logoY = y + 10;

  // Midnight Navy rounded square badge for Gold N logo
  ctx.fillStyle = NAVY;
  ctx.beginPath();
  ctx.roundRect(logoX, logoY, logoBoxSize, logoBoxSize, 14);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(logoX, logoY, logoBoxSize, logoBoxSize, 14);
  ctx.stroke();

  if (logoImg) {
    const padIn = 18;
    const lw = logoBoxSize - padIn * 2;
    const lh = Math.round((logoImg.height / logoImg.width) * lw);
    ctx.drawImage(logoImg, logoX + padIn, logoY + (logoBoxSize - lh) / 2, lw, lh);
  }

  // Studio Name & Contact Details
  const infoX = logoX + logoBoxSize + 34;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = NAVY;
  ctx.font = `700 42px ${SERIF}`;
  ctx.fillText('New Look Designer Studio', infoX, y + 36);

  // Contact Info Order: 1st Phone, 2nd Instagram ID, 3rd Email ID
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(infoX + 9, y + 86, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 10px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('C', infoX + 9, y + 87);

  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = `600 20px ${FONT}`;
  ctx.fillText('97911 35987', infoX + 26, y + 87);

  const phoneW = ctx.measureText('97911 35987').width;
  const igIconX = infoX + 26 + phoneW + 28;
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.roundRect(igIconX, y + 77, 18, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(igIconX + 9, y + 86, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = NAVY;
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText(studioInfo?.instagramHandle || '@newlookdesigner_1993', igIconX + 26, y + 87);

  // 3rd: Email ID row
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.roundRect(infoX, y + 116, 18, 14, 3);
  ctx.fill();
  ctx.fillStyle = NAVY;
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText(studioInfo?.email || 'looknew1993@gmail.com', infoX + 26, y + 124);

  // Address lines
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(infoX + 9, y + 162, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SLATE;
  ctx.font = `500 18px ${FONT}`;
  ctx.fillText('8/352, MGR Street, Vijaya Nagaram, Medavakkam,', infoX + 26, y + 162);
  ctx.fillText('Chennai, Tamil Nadu - 600100', infoX + 26, y + 190);

  // Top-right CASH BILL / INVOICE + ORIGINAL FOR RECIPIENT
  const rightEdge = contentX + contentW;
  ctx.textAlign = 'right';
  ctx.fillStyle = NAVY;
  ctx.font = `700 25px ${FONT}`;
  ctx.fillText('CASH BILL / INVOICE', rightEdge, y + 32);

  const badgeW = 248;
  const badgeH = 34;
  ctx.fillStyle = NAVY;
  ctx.beginPath();
  ctx.roundRect(rightEdge - badgeW, y + 58, badgeW, badgeH, 6);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(rightEdge - badgeW, y + 58, badgeW, badgeH, 6);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD_LIGHT;
  ctx.font = `700 13px ${FONT}`;
  ctx.fillText('ORIGINAL FOR RECIPIENT', rightEdge - badgeW / 2, y + 76);

  y += headerH;

  // Gold horizontal divider
  ctx.fillStyle = GOLD;
  ctx.fillRect(contentX, y, contentW, 2.5);
  y += 2;

  // 2. Metadata Row (Invoice No. | Invoice Date | Due Date)
  ctx.textAlign = 'left';
  ctx.fillStyle = SLATE;
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText('Invoice No.', contentX, y + 36);
  ctx.fillText('Invoice Date', contentX + 250, y + 36);
  ctx.fillText('Due Date', contentX + 510, y + 36);

  ctx.fillStyle = NAVY;
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText(String(payload.billNo || '-'), contentX, y + 72);
  ctx.fillText(String(payload.billDate || '-'), contentX + 250, y + 72);
  ctx.fillText(String(payload.dueDate || 'On Delivery'), contentX + 510, y + 72);
  y += metaH;

  ctx.fillStyle = GOLD;
  ctx.fillRect(contentX, y, contentW, 2);
  y += 2;

  // 3. Bill To Section
  ctx.fillStyle = SLATE;
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText('Bill To', contentX, y + 36);

  ctx.fillStyle = NAVY;
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText(String(payload.customerName || 'Customer'), contentX, y + 72);

  ctx.fillStyle = SLATE;
  ctx.font = `600 20px ${FONT}`;
  ctx.fillText(`Mobile ${payload.customerPhone || '-'}`, contentX, y + 106);
  y += billToH;

  // 4. Table Header Bar (Midnight Navy #0B1548 with Gold Text)
  const xNo = contentX;
  const xSrv = xNo + colNo;
  const xQty = xSrv + colServices;
  const xRate = xQty + colQty;
  const xTot = xRate + colRate;

  ctx.fillStyle = NAVY;
  ctx.fillRect(contentX, y, contentW, theadH);

  ctx.fillStyle = GOLD_LIGHT;
  ctx.font = `700 20px ${FONT}`;
  ctx.textBaseline = 'middle';
  const thY = y + theadH / 2 + 1;

  ctx.textAlign = 'center';
  ctx.fillText('No', xNo + colNo / 2, thY);
  ctx.textAlign = 'left';
  ctx.fillText('SERVICES', xSrv + 14, thY);
  ctx.textAlign = 'center';
  ctx.fillText('Qty.', xQty + colQty / 2, thY);
  ctx.textAlign = 'right';
  ctx.fillText('Rate', xRate + colRate - 22, thY);
  ctx.fillText('Total', contentX + contentW - 18, thY);
  y += theadH;

  // 5. Service Item Rows
  const bodyAreaH = Math.max(
    itemsH,
    H - outerPad - bottomFooterH - qrBandH - summarySignatureH - subtotalH - y
  );
  const bodyStartY = y;

  measuredRows.forEach((entry, idx) => {
    const { row, lines, h } = entry;
    const { rs } = formatRowTotal(row);
    const midY = y + h / 2;

    ctx.fillStyle = NAVY;
    ctx.font = `600 20px ${FONT}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(String(idx + 1), xNo + colNo / 2, midY);

    ctx.textAlign = 'left';
    ctx.font = `500 22px ${FONT}`;
    lines.forEach((ln, li) => {
      ctx.fillText(ln, xSrv + 14, y + 30 + li * 30);
    });

    ctx.textAlign = 'center';
    ctx.font = `600 20px ${FONT}`;
    ctx.fillText(String(row.qty || 1), xQty + colQty / 2, midY);

    ctx.textAlign = 'right';
    ctx.fillText(`₹${Number(row.rate || 0).toLocaleString('en-IN')}`, xRate + colRate - 22, midY);

    ctx.font = `700 21px ${FONT}`;
    ctx.fillText(`₹${rs.toLocaleString('en-IN')}`, contentX + contentW - 18, midY);

    y += h;
    ctx.fillStyle = 'rgba(200,155,60,0.22)';
    ctx.fillRect(contentX, y, contentW, 1);
  });

  y = bodyStartY + bodyAreaH;

  // 6. SUBTOTAL Band
  ctx.fillStyle = TINT;
  ctx.fillRect(contentX, y, contentW, subtotalH);
  ctx.fillStyle = NAVY;
  ctx.font = `700 21px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('SUBTOTAL', xSrv + 14, y + subtotalH / 2);
  ctx.textAlign = 'right';
  ctx.fillText(`₹${Math.floor(grandTotal).toLocaleString('en-IN')}`, contentX + contentW - 18, y + subtotalH / 2);
  y += subtotalH + 24;

  // 7. Lower 2-Column Section:
  // Left Column: Bank Account Details + Alteration Policy
  // Right Column: Totals + Words + Gold-Bordered Signature Box
  const leftCardX = contentX;
  const leftCardW = policyColW;
  const sumLeftX = leftCardX + leftCardW + 32;

  // --- Left Card 1: Bank & UPI Payment Details ---
  ctx.fillStyle = '#FAF6EC';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(leftCardX, y, leftCardW, bankBoxH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = NAVY;
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText('BANK & UPI PAYMENT DETAILS', leftCardX + 16, y + 24);
  ctx.fillStyle = 'rgba(200,155,60,0.45)';
  ctx.fillRect(leftCardX + 16, y + 40, leftCardW - 32, 1.5);

  const bankLines = [
    ['Account Name:', 'H Safi Ullah'],
    ['Bank Name:', 'Union Bank of India'],
    ['Account No:', '11981 00110 05542   |   IFSC: UBIN0811980'],
    ['Branch:', 'Medavakkam Perumbakkam Main Road'],
    ['UPI ID:', 'hsafiullah84@uboi'],
  ];
  bankLines.forEach(([lbl, val], idx) => {
    const rowY = y + 60 + idx * 24;
    ctx.fillStyle = SLATE;
    ctx.font = `600 15px ${FONT}`;
    ctx.fillText(lbl, leftCardX + 16, rowY);
    const lblW = ctx.measureText(lbl).width;
    ctx.fillStyle = NAVY;
    ctx.font = `700 15.5px ${FONT}`;
    ctx.fillText(val, leftCardX + 24 + lblW, rowY);
  });

  // --- Left Card 2: Alteration Policy ---
  const polY = y + bankBoxH + 16;
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = 'rgba(200,155,60,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(leftCardX, polY, leftCardW, policyBoxH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = NAVY;
  ctx.font = `700 14.5px ${FONT}`;
  ctx.fillText('ALTERATION POLICY', leftCardX + 16, polY + 22);

  let polCurY = polY + 46;
  policyEntries.forEach((lines) => {
    lines.forEach((ln) => {
      ctx.fillStyle = SLATE;
      ctx.font = `500 14.5px ${FONT}`;
      ctx.fillText(ln, leftCardX + 16, polCurY);
      polCurY += 19;
    });
    polCurY += 7;
  });

  // --- Right Column: Totals + Words + Signature ---
  ctx.fillStyle = NAVY;
  ctx.font = `700 24px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Total Amount', sumLeftX, y + 20);
  ctx.textAlign = 'right';
  ctx.fillText(`₹${Math.floor(grandTotal).toLocaleString('en-IN')}`, rightEdge, y + 20);

  ctx.fillStyle = GOLD;
  ctx.fillRect(sumLeftX, y + 46, rightEdge - sumLeftX, 2);

  ctx.fillStyle = SLATE;
  ctx.font = `500 21px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Received Amount', sumLeftX, y + 74);
  ctx.fillStyle = NAVY;
  ctx.font = `600 21px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(`₹${advNum.toLocaleString('en-IN')}`, rightEdge, y + 74);

  let wordsY = y + 118;
  if (advNum > 0) {
    ctx.fillStyle = NAVY;
    ctx.font = `700 21px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('Balance Due', sumLeftX, y + 110);
    ctx.textAlign = 'right';
    ctx.fillText(`₹${Math.floor(balanceDue).toLocaleString('en-IN')}`, rightEdge, y + 110);
    wordsY = y + 154;
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText('Total Amount (in words)', sumLeftX, wordsY);

  const wordLines = wrapText(mCtx, numberToIndianWords(grandTotal), rightEdge - sumLeftX);
  ctx.fillStyle = SLATE;
  ctx.font = `500 18.5px ${FONT}`;
  wordLines.slice(0, 2).forEach((wl, idx) => {
    ctx.fillText(wl, sumLeftX, wordsY + 28 + idx * 24);
  });

  // Gold-Bordered Signature Card Box (right)
  const sigBoxY = wordsY + 72;
  const sigBoxH = 166;
  const sigBoxW = rightEdge - sumLeftX;
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(sumLeftX, sigBoxY, sigBoxW, sigBoxH, 16);
  ctx.fill();
  ctx.stroke();

  const sigCenterX = sumLeftX + sigBoxW / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = NAVY;
  ctx.font = `italic 700 32px ${SERIF}`;
  ctx.fillText('Safiullah Hussain', sigCenterX, sigBoxY + 48);

  ctx.fillStyle = GOLD;
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText('F A S H I O N   D E S I G N E R', sigCenterX, sigBoxY + 76);

  ctx.fillStyle = NAVY;
  ctx.font = `700 19px ${FONT}`;
  ctx.fillText('Signature', sigCenterX, sigBoxY + 114);

  ctx.fillStyle = SLATE;
  ctx.font = `500 18px ${FONT}`;
  ctx.fillText('New Look Designer Studio', sigCenterX, sigBoxY + 142);

  // 8. Dual QR Code Footer Band (UPI Payment QR + Google Review QR)
  const qrY = y + Math.max(leftColH, rightColH) + 22;
  const qrGap = 24;
  const qrCardW = Math.floor((contentW - qrGap) / 2);
  const qrCardH = 188;

  // Left QR Card: Scan & Pay via UPI
  ctx.fillStyle = '#FAF6EC';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(contentX, qrY, qrCardW, qrCardH, 12);
  ctx.fill();
  ctx.stroke();

  const upiFrameS = 160;
  const upiFrameX = contentX + 14;
  const upiFrameY = qrY + 14;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(200,155,60,0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(upiFrameX, upiFrameY, upiFrameS, upiFrameS, 8);
  ctx.fill();
  ctx.stroke();

  if (upiQrImg) {
    const scale = Math.min((upiFrameS - 6) / upiQrImg.width, (upiFrameS - 6) / upiQrImg.height);
    const dw = upiQrImg.width * scale;
    const dh = upiQrImg.height * scale;
    ctx.drawImage(
      upiQrImg,
      upiFrameX + (upiFrameS - dw) / 2,
      upiFrameY + (upiFrameS - dh) / 2,
      dw,
      dh
    );
  }

  const upiTxtX = upiFrameX + upiFrameS + 18;
  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = `700 17px ${FONT}`;
  ctx.fillText('SCAN & PAY VIA UPI', upiTxtX, qrY + 46);
  ctx.font = `700 19px ${FONT}`;
  ctx.fillText('H Safi Ullah', upiTxtX, qrY + 82);
  ctx.fillStyle = SLATE;
  ctx.font = `600 16px ${FONT}`;
  ctx.fillText('Union Bank of India', upiTxtX, qrY + 112);
  ctx.fillStyle = NAVY;
  ctx.font = `700 16.5px ${FONT}`;
  ctx.fillText('hsafiullah84@uboi', upiTxtX, qrY + 142);

  // Right QR Card: Rate Us on Google
  const revCardX = contentX + qrCardW + qrGap;
  ctx.fillStyle = '#FAF6EC';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(revCardX, qrY, qrCardW, qrCardH, 12);
  ctx.fill();
  ctx.stroke();

  const revFrameS = 160;
  const revFrameX = revCardX + 14;
  const revFrameY = qrY + 14;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(200,155,60,0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(revFrameX, revFrameY, revFrameS, revFrameS, 8);
  ctx.fill();
  ctx.stroke();

  if (reviewQrImg) {
    const scale = Math.min((revFrameS - 6) / reviewQrImg.width, (revFrameS - 6) / reviewQrImg.height);
    const dw = reviewQrImg.width * scale;
    const dh = reviewQrImg.height * scale;
    ctx.drawImage(
      reviewQrImg,
      revFrameX + (revFrameS - dw) / 2,
      revFrameY + (revFrameS - dh) / 2,
      dw,
      dh
    );
  }

  const revTxtX = revFrameX + revFrameS + 18;
  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = `700 17px ${FONT}`;
  ctx.fillText('RATE US ON GOOGLE', revTxtX, qrY + 50);
  ctx.font = `600 17px ${FONT}`;
  ctx.fillText('Loved your custom fit?', revTxtX, qrY + 86);
  ctx.fillStyle = SLATE;
  ctx.font = `500 15.5px ${FONT}`;
  ctx.fillText('Scan the QR code to share', revTxtX, qrY + 118);
  ctx.fillText('your 5★ Google review!', revTxtX, qrY + 142);

  // Subtle bottom terms & studio bar
  ctx.textAlign = 'center';
  ctx.fillStyle = SLATE;
  ctx.font = `500 15px ${FONT}`;
  ctx.fillText(
    'Goods once sold cannot be taken or exchanged.  ·  E.&O.E.  ·  New Look Designer Studio · Est. 1993',
    W / 2,
    H - outerPad - 24
  );

  const pdfBlob = canvasToPdfBlob(canvas);
  const safeNo = String(payload.billNo || 'bill').replace(/[^a-zA-Z0-9_-]+/g, '-');
  const safeName =
    String(payload.customerName || 'customer')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'customer';
  const filename = `NewLook-CashBill-${safeNo}-${safeName}.pdf`;
  const pdfFile =
    typeof File === 'function'
      ? new File([pdfBlob], filename, { type: 'application/pdf' })
      : null;

  return { pdfBlob, pdfFile, filename };
}

export async function downloadInvoicePdf(payload, studioInfo) {
  const { pdfBlob, filename } = await generateInvoicePdfAsset(payload, studioInfo);
  triggerPdfDownload(pdfBlob, filename);
  return filename;
}
