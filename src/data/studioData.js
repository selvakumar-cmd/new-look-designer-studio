export const STUDIO_INFO = {
  name: 'New Look Designer Studio',
  shortName: 'New Look',
  founder: 'Safiullah Hussain, M.Sc Fashion',
  tagline: 'Customized Designer · Men’s, Women’s & Kids’ Wear',
  established: 1993,
  phoneDisplay: '+91 97911 35987',
  phoneRaw: '9791135987',
  whatsappNumber: '917448551399',
  whatsappDisplay: '+91 74485 51399',
  email: 'looknew1993@gmail.com',
  instagramHandle: '@newlookdesigner_1993',
  instagramUrl: 'https://www.instagram.com/newlookdesigner_1993/',
  address: '8/352, MGR Road, Vijayanagaram, Medavakkam, Chennai, Tamil Nadu 600100',
  shortAddress: 'Vijayanagaram, Medavakkam, Chennai',
  hoursSummary: 'Mon – Sat: 10:00 AM – 8:00 PM',
  hoursNote: 'Late-evening & Sunday fittings available by prior appointment',
  rating: '4.9',
  reviewCount: '52+',
  photoCount: '407+',
  googlePlaceUrl:
    'https://www.google.com/maps/search/?api=1&query=New+Look+Designer+Studio%2C+8%2F352%2C+MGR+Road%2C+Vijayanagaram%2C+Medavakkam%2C+Chennai%2C+Tamil+Nadu%2C+600100&query_place_id=ChIJj-YkBKNeUjoR7awUpjaUQIc',
  googleDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=New+Look+Designer+Studio%2C+8%2F352%2C+MGR+Road%2C+Vijayanagaram%2C+Medavakkam%2C+Chennai%2C+Tamil+Nadu%2C+600100&destination_place_id=ChIJj-YkBKNeUjoR7awUpjaUQIc',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=New%20Look%20Designer%20Studio%2C%208%2F352%2C%20MGR%20Road%2C%20Vijayanagaram%2C%20Medavakkam%2C%20Chennai%2C%20Tamil%20Nadu%2C%20600100&output=embed',
};

export function isEmbeddedWebView() {
  if (typeof navigator === 'undefined') return false;
  return /WhatsApp|FBAN|FBAV|Instagram|Line|; wv\)/i.test(navigator.userAgent || '');
}

export function isMobileOrWebView() {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|Mobile|WhatsApp|FBAN|FBAV|Instagram|Line|; wv\)/i.test(
    navigator.userAgent || ''
  );
}

export function buildWhatsAppLink(message, targetPhone = STUDIO_INFO.whatsappNumber) {
  const defaultMsg =
    'Hello New Look Designer Studio, I would like to book a bespoke design consultation.';
  return `https://api.whatsapp.com/send?phone=${targetPhone}&text=${encodeURIComponent(
    message || defaultMsg
  )}`;
}

export function normalizeIndianPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

export function isAndroidDevice() {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent || '');
}

export function buildCustomerWhatsAppLink(customerPhone, message) {
  const normalized = normalizeIndianPhone(customerPhone);
  const target = normalized || STUDIO_INFO.whatsappNumber;
  return `https://api.whatsapp.com/send?phone=${target}&text=${encodeURIComponent(message)}`;
}

/**
 * Generates an Android Intent link targeting WhatsApp Business (`com.whatsapp.w4b`)
 * with graceful fallback to standard `api.whatsapp.com` if Business app isn't installed.
 */
export function buildWhatsAppBusinessIntentLink(customerPhone, message) {
  const normalized = normalizeIndianPhone(customerPhone);
  const target = normalized || STUDIO_INFO.whatsappNumber;
  const fallbackUrl = buildCustomerWhatsAppLink(customerPhone, message);
  return `intent://send/?phone=${target}&text=${encodeURIComponent(
    message
  )}#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url=${encodeURIComponent(
    fallbackUrl
  )};end`;
}

export const SERVICE_CATEGORIES = [
  'All Specialties',
  'Bridal & Women',
  'Men & Tailoring',
  'Kids & Family',
  "Pet's Wear",
  'Restyling & Care',
  'Franchise',
];

export const WOMENS_DRESSES = [
  'Skirt',
  'Lehenga Choli',
  'Churidar',
  'Salwar',
  'Palazzo',
  'Pattiyala',
  'Kurti',
  'Basic Blouse',
  'Basic Lining Blouse',
  'Designer Blouse',
  'Embroidery Blouse',
  'Aari Blouse',
];

export const MENS_DRESSES = [
  'Shirt',
  'Trowser',
  'Half Trowser',
  'Kurta Pyjama',
  'Safari Suit',
  'Uniforms',
];

export const ALL_DRESS_OPTIONS = [...WOMENS_DRESSES, ...MENS_DRESSES];

export const ALL_SERVICE_GROUPS = [
  {
    group: 'Consultations',
    options: [
      'Private Bridal / Bespoke Consultation',
      'Studio Heritage Consultation',
      'Custom Order Inspired by Studio Gallery',
      'New Look Studio Franchise (Coming Soon)',
    ],
  },
  {
    group: 'Bridal & Women Couture',
    options: [
      'Bridal Couture & Wedding Dresses',
      'Aari & Zardozi Designer Blouses',
      'Lehengas & Wedding Gown Design',
      'Ready-to-Wear Sarees & Draping',
      'Salwars, Frocks & Maternity Wear',
      'Designer Frocks & Long Shrugs',
      'Trendy Nighties & Comfort Wear',
      'Pageant & Red-Carpet Occasion Wear',
      'Custom Clothing & Dresses',
    ],
  },
  {
    group: "Women's & Ethnic Dresses",
    options: WOMENS_DRESSES,
  },
  {
    group: "Men's Fashion & Master Tailoring",
    options: [
      "Men's Fashion & Suit Design",
      'Bandhgalas & Wedding Sherwanis',
      'Pattern Making & Master Tailoring',
      'Institutional & Boutique Uniforms',
    ],
  },
  {
    group: "Men's Dresses & Uniforms",
    options: MENS_DRESSES,
  },
  {
    group: "Kids', Family & Pet Couture",
    options: [
      "Kids' Couture & Family Matching Sets",
      "Children's Fashion & Pattu Pavadai",
      "Pet's Wear & Festive Pet Couture",
    ],
  },
  {
    group: 'Restyling & Alterations',
    options: [
      'Clothing Restyling & Heirloom Revivals',
      'Precision Alterations & Fit Rescue',
      'Other Custom Requirement',
    ],
  },
];

export const ORDER_TITLES = [
  { code: 'A', label: 'Aari', full: 'A - Aari' },
  { code: 'B', label: 'Bridal', full: 'B - Bridal' },
  { code: 'C', label: 'Casual', full: 'C - Casual' },
  { code: 'D', label: 'Designer', full: 'D - Designer' },
  { code: 'E', label: 'Embroidery', full: 'E - Embroidery' },
  { code: 'F', label: 'Fast Delivery', full: 'F - Fast Delivery' },
];

export function formatOrderTitleBadge(codeOrFull) {
  if (!codeOrFull) return '';
  const match = ORDER_TITLES.find(
    (t) => t.code === codeOrFull || t.full === codeOrFull
  );
  return match ? match.full : String(codeOrFull);
}

export function applyOrderTitlePrefix(orderNo, titleFullOrCode) {
  const clean = String(orderNo || '').trim();
  const found = ORDER_TITLES.find(
    (t) => t.code === titleFullOrCode || t.full === titleFullOrCode
  );
  const nextPrefix = found ? found.code : 'NL';
  if (!clean) return `${nextPrefix}-101`;
  if (/^(NL|[A-F])-/i.test(clean)) {
    return clean.replace(/^(NL|[A-F])-/i, `${nextPrefix}-`);
  }
  if (/^\d+$/.test(clean)) {
    return `${nextPrefix}-${clean}`;
  }
  return clean;
}

export function getDueDateAlertInfo(eventDate, status) {
  const normalized = normalizeOrderStatus(status);
  if (normalized === 'Completed' || normalized === 'Thank You') return null;
  if (!eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(String(eventDate).trim())) return null;

  const [y, m, d] = String(eventDate).trim().split('-').map(Number);
  const due = new Date(y, m - 1, d);
  if (Number.isNaN(due.getTime())) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysLeft = Math.round((due.getTime() - today.getTime()) / 86400000);

  if (daysLeft < 0) {
    const overdueDays = Math.abs(daysLeft);
    return {
      level: 'overdue',
      daysLeft,
      label: `Overdue · ${overdueDays}d late`,
      shortLabel: `OVERDUE (${overdueDays}D)`,
    };
  }
  if (daysLeft === 0) {
    return {
      level: 'today',
      daysLeft: 0,
      label: 'Due Today',
      shortLabel: 'DUE TODAY',
    };
  }
  if (daysLeft === 1) {
    return {
      level: 'soon',
      daysLeft: 1,
      label: 'Due Tomorrow',
      shortLabel: 'DUE TOMORROW',
    };
  }
  if (daysLeft <= 3) {
    return {
      level: 'soon',
      daysLeft,
      label: `Due in ${daysLeft} days`,
      shortLabel: `DUE IN ${daysLeft}D`,
    };
  }
  return null;
}

export function compressImageFileToDataUrl(file, { maxSize = 720, quality = 0.72 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file provided'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export const ORDER_STATUS_OPTIONS = ['Welcome', 'Work Started', 'Completed', 'Thank You'];

export function normalizeOrderStatus(status) {
  if (status === 'Work Started') return 'Work Started';
  if (status === 'Completed') return 'Completed';
  if (status === 'Thank You' || status === 'ThankYou') return 'Thank You';
  return 'Welcome';
}

export const CUSTOMER_TITLES = ['Mr.', 'Ms.', 'Mrs.'];

export const WEAR_CATEGORIES = ["Women's Wear", "Men's Wear", "Kid's Wear", "Pet's Wear"];

export function getDefaultTitleForCategory(category) {
  return normalizeWearCategory(category) === "Men's Wear" ? 'Mr.' : 'Ms.';
}

export function formatNameWithTitle(title, rawName) {
  const cleaned = String(rawName || '').trim();
  if (!cleaned) return '';
  if (/^(mr\.?|ms\.?|mrs\.?|dr\.?)\s+/i.test(cleaned)) {
    return cleaned;
  }
  return title ? `${title} ${cleaned}` : cleaned;
}

export function splitTitleAndName(fullName) {
  const cleaned = String(fullName || '').trim();
  const match = cleaned.match(/^(mr|ms|mrs)\.?\s+(.*)$/i);
  if (!match) return { title: '', name: cleaned };
  const rawTitle = match[1].toLowerCase();
  const title = rawTitle === 'mr' ? 'Mr.' : rawTitle === 'mrs' ? 'Mrs.' : 'Ms.';
  return { title, name: match[2].trim() };
}

export const WEAR_CATEGORY_DEFAULTS = {
  "Women's Wear": 'Bridal Couture & Wedding Dresses',
  "Men's Wear": "Men's Fashion & Suit Design",
  "Kid's Wear": "Kids' Couture & Family Matching Sets",
  "Pet's Wear": "Pet's Wear & Festive Pet Couture",
};

export function normalizeWearCategory(category) {
  if (category === 'Male' || category === 'Male Wears' || category === "Men's Wear") {
    return "Men's Wear";
  }
  if (
    category === 'Kids' ||
    category === 'Kids Wears' ||
    category === 'Kids Wear' ||
    category === "Kid's Wear"
  ) {
    return "Kid's Wear";
  }
  if (
    category === "Pet's" ||
    category === 'Pets' ||
    category === "Pet's Wears" ||
    category === "Pet's Wear"
  ) {
    return "Pet's Wear";
  }
  return "Women's Wear";
}

export function inferGenderFromTopic(topic) {
  const lower = String(topic || '').toLowerCase().trim();
  if (lower.includes('pet')) {
    return "Pet's Wear";
  }
  if (
    lower.includes('kid') ||
    lower.includes('children') ||
    lower.includes('pattu pavadai') ||
    lower.includes('family matching')
  ) {
    return "Kid's Wear";
  }
  if (
    lower.includes("men's") ||
    lower.includes('bandhgala') ||
    lower.includes('sherwani') ||
    lower.includes('suit design') ||
    MENS_DRESSES.some((d) => d.toLowerCase() === lower) ||
    lower.includes('trowser') ||
    lower.includes('kurta pyjama') ||
    lower.includes('safari suit') ||
    lower.includes('uniforms')
  ) {
    return "Men's Wear";
  }
  return "Women's Wear";
}

export function getDefaultServiceForCategory(category) {
  const normalized = normalizeWearCategory(category);
  return WEAR_CATEGORY_DEFAULTS[normalized] || WEAR_CATEGORY_DEFAULTS["Women's Wear"];
}

export function resolveServiceForCategorySwitch(currentService, nextCategory) {
  const normalized = normalizeWearCategory(nextCategory);
  if (!currentService || inferGenderFromTopic(currentService) !== normalized) {
    return getDefaultServiceForCategory(normalized);
  }
  return currentService;
}

export function getServiceGroupsForGender(gender, includeConsultations = true) {
  const base = includeConsultations ? ALL_SERVICE_GROUPS : ALL_SERVICE_GROUPS.slice(1);
  const normalized = normalizeWearCategory(gender);
  const womens = base.filter(
    (g) => g.group.startsWith('Bridal & Women') || g.group.startsWith("Women's")
  );
  const mens = base.filter((g) => g.group.startsWith("Men's"));
  const kidsAndPets = base.filter((g) => g.group.startsWith("Kids', Family"));
  const rest = base.filter(
    (g) =>
      !g.group.startsWith('Bridal & Women') &&
      !g.group.startsWith("Women's") &&
      !g.group.startsWith("Men's") &&
      !g.group.startsWith("Kids', Family")
  );

  if (normalized === "Men's Wear") {
    return [...mens, ...rest, ...womens, ...kidsAndPets];
  }
  if (normalized === "Kid's Wear" || normalized === "Pet's Wear") {
    return [...kidsAndPets, ...womens, ...mens, ...rest];
  }
  const consultations = rest.filter((g) => g.group === 'Consultations');
  const otherRest = rest.filter((g) => g.group !== 'Consultations');
  return [...consultations, ...womens, ...mens, ...kidsAndPets, ...otherRest];
}

export const INITIAL_SERVICES = [
  {
    id: 'custom-wedding-dresses',
    title: 'Bridal Couture & Wedding Dresses',
    category: 'Bridal & Women',
    badge: 'Bridal Signature',
    turnaround: '2 – 4 Weeks',
    description:
      'Handcrafted bridal ensembles, Muhurtham saree blouses, and reception gowns tailored with precision boning, rich linings, and museum-grade finishing.',
    highlights: ['Kanjeevaram Bridal Blouses', 'Reception Gowns'],
    featured: true,
  },
  {
    id: 'aari-embroidery-blouses',
    title: 'Aari & Zardozi Designer Blouses',
    category: 'Bridal & Women',
    badge: 'Most Popular',
    turnaround: '7 – 14 Days',
    description:
      'Intricate hand-worked Aari, maggam, zardozi, pearl, and cut-dana embroidery custom-sketched to complement your bridal or festive silk saree.',
    highlights: ['Hand-Worked Zari & Pearls', 'Custom Necklines & Sleeves', 'Zero-Sag Shoulder Fit'],
    featured: true,
  },
  {
    id: 'wedding-gown-lehenga',
    title: 'Lehengas & Wedding Gown Design',
    category: 'Bridal & Women',
    badge: 'Atelier Exclusive',
    turnaround: '2 – 3 Weeks',
    description:
      'Flared bridal lehengas, sculpted indo-western drapes, and floor-sweeping gowns crafted from pure silk, organza, velvet, and brocade.',
    highlights: ['Can-Can & Layered Volume', 'Double Dupatta Draping', 'Bespoke Tassels'],
    featured: true,
  },
  {
    id: 'custom-dresses-salwars',
    title: 'Salwars, Frocks & Maternity Wear',
    category: 'Bridal & Women',
    badge: 'Everyday Luxury',
    turnaround: '4 – 7 Days',
    description:
      'Chic everyday and festive salwar suits, long shrugs, designer frocks, trendy nighties, and breathable, thoughtfully tailored maternity silhouettes.',
    highlights: ['Custom Anarkalis & Shrugs', 'Maternity Comfort Cuts', 'Ready-to-Wear Sarees'],
    featured: false,
  },
  {
    id: 'mens-fashion-suits',
    title: "Men's Fashion & Suit Design",
    category: 'Men & Tailoring',
    badge: 'Sovereign Cut',
    turnaround: '7 – 14 Days',
    description:
      'Sharp bespoke suits, regal Bandhgalas, wedding sherwanis, and tailored kurtas structured for commanding posture and effortless comfort.',
    highlights: ['Bandhgalas & Sherwanis', 'Two & Three-Piece Suits', 'Formal Shirts & Trousers'],
    featured: true,
  },
  {
    id: 'pattern-making-tailoring',
    title: 'Pattern Making & Master Tailoring',
    category: 'Men & Tailoring',
    badge: 'Since 1993',
    turnaround: '3 – 7 Days',
    description:
      'Individual paper patterns drafted from 18+ body measurements so every silhouette hugs cleanly without pulling, bunching, or discomfort.',
    highlights: ['18-Point Measurement Draft', 'Boutique & Institutional Uniforms', 'Fine Cotton & Silk Linings'],
    featured: false,
  },
  {
    id: 'childrens-family-combos',
    title: "Kids' Couture & Family Matching Sets",
    category: 'Kids & Family',
    badge: 'Celebration Favorite',
    turnaround: '5 – 10 Days',
    description:
      'Coordinated festival, wedding, and birthday ensembles for parents and children—combining heirloom aesthetics with skin-soft inner linings.',
    highlights: ['Pattu Pavadai & Kurta Sets', 'Mom & Daughter Twinnings', 'Whole-Family Theme Outfits'],
    featured: true,
  },
  {
    id: 'pageant-occasion-wear',
    title: 'Pageant & Red-Carpet Occasion Wear',
    category: 'Bridal & Women',
    badge: 'Statement Pieces',
    turnaround: '10 – 18 Days',
    description:
      'Showstopping stage, sangeet, and pageant silhouettes engineered for dramatic movement, stage lighting, and sculpted fit.',
    highlights: ['Corsetry & Structure', 'Statement Cape Drapes', 'Custom Color Dyeing'],
    featured: false,
  },
  {
    id: 'clothing-restyling',
    title: 'Clothing Restyling & Heirloom Revivals',
    category: 'Restyling & Care',
    badge: 'Transformation Craft',
    turnaround: '5 – 10 Days',
    description:
      'Transform vintage silk sarees, heirloom lehengas, or outdated silhouettes into contemporary gowns, crop-top skirts, and tailored jackets.',
    highlights: ['Vintage Saree to Gown', 'Blouse Redesign & Upcycle', 'Modern Silhouette Conversion'],
    featured: true,
  },
  {
    id: 'precision-alterations',
    title: 'Precision Alterations & Fit Rescue',
    category: 'Restyling & Care',
    badge: 'Express Service',
    turnaround: '1 – 3 Days',
    description:
      'Zero-hesitation alterations and fine adjustments for designer blouses, bridal outfits, suits, and ready-made garments until the fit feels effortless.',
    highlights: ['Same-Week Turnaround', 'Armhole & Bust Refitting', 'Complimentary Fit Check'],
    featured: false,
  },
  {
    id: 'pets-wear-couture',
    title: "Pet's Wear & Festive Pet Couture",
    category: "Pet's Wear",
    badge: 'Bespoke Pet Fit',
    turnaround: '3 – 7 Days',
    description:
      'Custom-tailored festive ethnic wear, wedding pattu outfits, bow-tie tuxedos, and breathable everyday coats designed for comfort and adorable family twinning.',
    highlights: [
      'Wedding & Family Twinning Sets',
      'Soft Breathable Silk & Cotton Linings',
      'Custom Chest & Collar Fit',
    ],
    featured: true,
  },
  {
    id: 'franchise-coming-soon',
    title: 'New Look Studio Franchise (Coming Soon)',
    category: 'Franchise',
    badge: 'Coming Soon',
    turnaround: 'Coming Soon',
    description:
      "Partner with Chennai's trusted couture atelier since 1993. Turnkey New Look Designer Studio franchise opportunities with our bridal, Aari embroidery, and pattern-drafting systems.",
    highlights: [
      'Proven 30+ Year Heritage Brand',
      '18-Point Pattern & Aari Craft Training',
      'Early Partner Interest Open Now',
    ],
    featured: true,
  },
];

export const LOOKBOOK_CATEGORIES = ['All', 'Bridal Couture', 'Aari & Heritage', 'Menswear & Tailoring'];

export const INITIAL_LOOKBOOK = [
  {
    id: 'emerald-kanjeevaram',
    title: 'Emerald Silk Kanjeevaram & Antique Zari Blouse',
    category: 'Bridal Couture',
    image: '/images/hero-bridal.jpg',
    tag: 'Signature Bridal',
    description:
      'Hand-worked antique gold Aari detailing paired with rich South Indian emerald silk for Muhurtham & reception grace.',
  },
  {
    id: 'aari-zardozi-craft',
    title: 'Crimson Velvet & Gold Zardozi Bridal Sleeve',
    category: 'Aari & Heritage',
    image: '/images/aari-craft.jpg',
    tag: 'Master Aari Work',
    description:
      'Micro-beaded zari, pearl, and peacock zardozi motifs hand-crafted over days for zero-pull comfort and bridal brilliance.',
  },
  {
    id: 'ivory-gold-lehenga',
    title: 'Ivory Silk & Gold Reception Lehenga',
    category: 'Bridal Couture',
    image: '/images/bridal-lehenga.jpg',
    tag: 'Reception Couture',
    description:
      'Sculpted bridal lehenga in luminous ivory raw silk with fine floral zari work and featherlight sheer organza dupatta.',
  },
  {
    id: 'midnight-emerald-bandhgala',
    title: 'Midnight Emerald Silk Sovereign Bandhgala',
    category: 'Menswear & Tailoring',
    image: '/images/mens-couture.jpg',
    tag: 'Bespoke Menswear',
    description:
      'Architectural shoulder line, antique brass buttons, and rich silk drape engineered for grooms and black-tie celebrations.',
  },
  {
    id: 'rose-print-blazer',
    title: 'Botanical Rose-Print Tailored Resort Blazer',
    category: 'Menswear & Tailoring',
    image:
      'https://lh3.googleusercontent.com/grass-cs/AABkmLfzkiEdnUKiG4pV2xJKeR-1lbLNIDKpYNMD6BajYqxPnq4Xq8LLUJoomlKNr5xvkdQX8nCtH8jpHLoX2QBG1tEpSGFpYmfTxZYJOFnPWCq-BH7ixNP_6CGqFgyFOPNzTd1RK8ZQJ_1wh-s=s0',
    tag: 'Studio Real Work',
    description:
      'Crisp lapel construction and tailored silhouette from our Medavakkam studio—bringing vibrant botanical prints to sharp suiting.',
  },
];

export const ATELIER_HOUSES = [
  {
    name: 'Bridal Couture',
    subtitle: 'Bridal Silk & Muhurtham Couture',
    accent: 'bg-[#141418] text-[#F1D58A] border-[#C89B3C]/55',
    description:
      'Deep jewel-toned Kanjeevarams, regal bridal blouses, and heirloom drapes finished with antique gold threadwork.',
  },
  {
    name: 'Aari & Zardozi',
    subtitle: 'Hand-Worked Aari & Zardozi',
    accent: 'bg-[#2B0C13] text-[#F5DFC0] border-[#D4A75A]/45',
    description:
      'Intricate hand needlework—peacock motifs, micro-pearls, kasab, and cut-dana tailored to illuminate every movement.',
  },
  {
    name: "Men's Tailoring",
    subtitle: "Men's Bandhgalas & Master Suits",
    accent: 'bg-[#0C1D18] text-[#E6C785] border-[#C89B3C]/45',
    description:
      'Structured shoulders, hand-basted lapels, and sharp ceremonial tailoring crafted for grooms and black-tie evenings.',
  },
  {
    name: 'Kids & Restyling',
    subtitle: 'Kids, Family Sets & Restyling',
    accent: 'bg-[#261D10] text-[#FAF3E3] border-[#E6C785]/50',
    description:
      'Coordinated family celebration outfits and thoughtful transformations that breathe new life into cherished sarees.',
  },
];

export const BESPOKE_PROCESS = [
  {
    step: 'I',
    title: 'Design Consultation',
    detail:
      'Share your inspiration, saree, or occasion brief in-studio or via WhatsApp. We advise on necklines, cuts, and creative refinements.',
  },
  {
    step: 'II',
    title: '18-Point Pattern Drafting',
    detail:
      'Unlike mass tailors, we draft dedicated paper patterns for your exact posture, shoulder slope, and effortless comfort.',
  },
  {
    step: 'III',
    title: 'Aari Craft & Trial Fitting',
    detail:
      'Our master artisans execute hand embroidery and precision stitching, followed by a dedicated trial check so every seam sits flawlessly.',
  },
  {
    step: 'IV',
    title: 'Final Finishing & Delivery',
    detail:
      'Each piece undergoes steam pressing, quality inspection, and boutique finishing—delivered on time for your celebration.',
  },
];

export const REVIEW_CATEGORIES = ['All Reviews', 'Bridal & Custom', 'Fit & Finishing', 'Timely Delivery'];

export const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Aishwarya Ram',
    avatar: 'https://lh3.googleusercontent.com/a-/ALV-UjX7RuVaG-Se8ra9HqKfs3c9MqE6KSoEzXG565TxAhyC1ODW9ok=s120-c-rp-mo-ba12-br100',
    category: 'Bridal & Custom',
    rating: 5,
    tag: 'Bespoke Bridal & Custom Design',
    quote:
      'New Look Designer Studio has been my best find! He never says no to any design I suggest and always comes up with creative, practical ideas. Great precision, attention to detail and stunning finishes—totally worth the money and the best in Medavakkam.',
  },
  {
    id: 'rev-2',
    name: 'Anita Jacinth',
    avatar: 'https://lh3.googleusercontent.com/a-/ALV-UjV2E6OqVw3AlOBNTdOvKzp9CMTuWfr8StzsMgiAK7UBXbPhe7bCQA=s120-c-rp-mo-br100',
    category: 'Fit & Finishing',
    rating: 5,
    tag: 'Skilled Craftsmanship & Fit',
    quote:
      'Highly recommended for anyone looking for skilled craftsmanship, creative designs, and reliable service. The fit is spot-on and the overall quality exceeded my expectations. I’ll definitely be coming back!',
  },
  {
    id: 'rev-3',
    name: 'Shabana Banu',
    category: 'Bridal & Custom',
    rating: 5,
    tag: 'Custom Long Shrug & Finishing',
    quote:
      'Absolutely loved how my long shrug turned out! The stitching is beautiful, the finishing is neat, and it turned out just the way I wanted. Thank you for bringing my idea to life so beautifully!',
  },
  {
    id: 'rev-4',
    name: 'Khanishma S',
    avatar: 'https://lh3.googleusercontent.com/a-/ALV-UjXv26sQsqjR2AsjgSS2SMPrZ9o1jCaJgb-CzmP0E0m2eXoAdtuj=s120-c-rp-mo-br100',
    category: 'Timely Delivery',
    rating: 5,
    tag: 'Blouses & On-Time Delivery',
    quote:
      'Professional way of stitching dresses and handling customers. Ready to do alterations for stitched blouses as per client satisfaction without any hesitation, and always on-time delivery without delay.',
  },
  {
    id: 'rev-5',
    name: 'Royal Hepzibha',
    avatar: 'https://lh3.googleusercontent.com/a-/ALV-UjUDDZGw2LY89gumR7rfhIaHXAwzkAIeqzv_-TK36C88l64W6PE=s120-c-rp-mo-ba12-br100',
    category: 'Timely Delivery',
    rating: 5,
    tag: 'Timely Delivery & New Designs',
    quote:
      'Good service, timely delivery, perfect stitch and fresh designs every single time.',
  },
  {
    id: 'rev-6',
    name: 'Daisy Jasmine',
    category: 'Fit & Finishing',
    rating: 5,
    tag: 'Value & Tailoring Quality',
    quote:
      'Best stitching and very reasonable cost for the level of finish and fit you receive.',
  },
  {
    id: 'rev-7',
    name: 'Brmika K',
    category: 'Fit & Finishing',
    rating: 5,
    tag: 'Precision Fitting',
    quote: 'Perfect fitting, I just loved it!',
  },
  {
    id: 'rev-8',
    name: 'Shaziya Fathima Babu',
    category: 'Timely Delivery',
    rating: 5,
    tag: 'Reliable Turnaround',
    quote: 'Stitching is good and always delivers on time.',
  },
  {
    id: 'rev-9',
    name: 'Aswathy Lega',
    avatar: 'https://lh3.googleusercontent.com/a-/ALV-UjVp7Zbu8KAjOUrdXbw7ak2yYxLV8ZejxaU3mc0vWusrIAsO6DEC7A=s120-c-rp-mo-br100',
    category: 'Fit & Finishing',
    rating: 5,
    tag: 'Spot-On Fit',
    quote: 'Awesome experience — completely satisfied with the fit.',
  },
  {
    id: 'rev-10',
    name: 'Jenifer Martha',
    avatar: 'https://lh3.googleusercontent.com/a-/ALV-UjV2WtsveMshWz8xbvrOyp1LxSt0TPUQ0Cseja9k1iH8FEYIpHM=s120-c-rp-mo-br100',
    category: 'Fit & Finishing',
    rating: 5,
    tag: 'Clean Stitching',
    quote: 'Very nice stitching and most satisfied with the work.',
  },
];

export const TOP_MEASUREMENT_FIELDS = [
  { key: 'length', label: 'Length' },
  { key: 'shoulder', label: 'Shoulder' },
  { key: 'sleeveLength', label: 'Sleeve Length' },
  { key: 'armHole', label: 'Arm Hole' },
  { key: 'sleeveLoose', label: 'Sleeve Loose' },
  { key: 'upperChest', label: 'Upper Chest / Bust' },
  { key: 'midChest', label: 'Mid Chest / Bust' },
  { key: 'waist', label: 'Waist' },
  { key: 'seat', label: 'Seat' },
  { key: 'collar', label: 'Collar' },
  { key: 'frontNeck', label: 'Front Neck' },
  { key: 'backNeck', label: 'Back Neck' },
  { key: 'frontLength', label: 'Front Length' },
  { key: 'stCut', label: 'S.T. Cut' },
  { key: 'csCut', label: 'C.S. Cut' },
  { key: 'pcCut', label: 'P.C. Cut' },
];

export const BOTTOM_MEASUREMENT_FIELDS = [
  { key: 'length', label: 'Length' },
  { key: 'inseam', label: 'Inseam' },
  { key: 'waist', label: 'Waist' },
  { key: 'hip', label: 'Hip' },
  { key: 'seat', label: 'Seat' },
  { key: 'thigh', label: 'Thigh' },
  { key: 'kneeRound', label: 'Knee Round' },
  { key: 'bottom', label: 'Bottom' },
  { key: 'crotch', label: 'Crotch' },
  { key: 'pleatedPant', label: 'Pleated Pant' },
  { key: 'flatPant', label: 'Flat Pant' },
  { key: 'pattiyala', label: 'Pattiyala' },
  { key: 'ankleFit', label: 'Ankle Fit' },
  { key: 'semiPattiyala', label: 'Semi Pattiyala' },
  { key: 'palazzo', label: 'Palazzo' },
  { key: 'gathering', label: 'Gathering' },
];

export const INITIAL_ENQUIRIES = [
  {
    id: 'enq-101',
    orderNo: 'NL-101',
    orderDate: '2026-12-01',
    name: 'Keerthana Balasubramanian',
    phone: '+91 98401 22419',
    service: 'Aari & Zardozi Designer Blouses',
    eventDate: '2026-12-20',
    notes: 'Emerald Kanjeevaram bridal Muhurtham blouse with antique peacock zari motif.',
    status: 'Work Started',
    createdAt: '2026-12-01 10:15 AM',
    measurements: {
      top: {
        length: '14.5',
        shoulder: '14',
        sleeveLength: '10.5',
        armHole: '15.5',
        upperChest: '34',
        midChest: '35.5',
        waist: '29',
        frontNeck: '6.5',
        backNeck: '9.5',
      },
      bottom: {},
    },
  },
  {
    id: 'enq-102',
    orderNo: 'NL-102',
    orderDate: '2026-12-01',
    name: 'Arvind Rajagopal',
    phone: '+91 97890 45120',
    service: "Men's Fashion & Suit Design",
    eventDate: '2026-12-28',
    notes: 'Midnight emerald raw silk Bandhgala for reception evening.',
    status: 'Welcome',
    createdAt: '2026-12-01 12:40 PM',
    measurements: { top: {}, bottom: {} },
  },
  {
    id: 'enq-103',
    orderNo: 'NL-103',
    orderDate: '2026-12-01',
    name: 'Keerthana Balasubramanian',
    phone: '+91 98401 22419',
    service: 'Lehengas & Wedding Gown Design',
    eventDate: '2026-12-22',
    notes: 'Matching ivory silk reception lehenga with gold border detailing.',
    status: 'Completed',
    createdAt: '2026-12-01 01:10 PM',
    measurements: {
      top: { length: '14', waist: '29' },
      bottom: { length: '41', waist: '29', hip: '38', gathering: 'Full Flare' },
    },
  },
];

export const FAQS = [
  {
    q: 'Can I bring my own saree or fabric for custom stitching?',
    a: 'Yes! Most bridal and festive clients bring their Kanjeevaram sarees, brocades, or dress materials. We also guide you on matching linings, tassels, and Aari embroidery threads.',
  },
  {
    q: 'How early should I book for bridal blouses or wedding outfits?',
    a: 'For intricate Aari/zardozi bridal blouses and custom lehengas, we recommend 2 to 4 weeks before your event. Express slots may be available—message us on WhatsApp to check.',
  },
  {
    q: 'Do you handle alterations if a fitting needs minor tweaking?',
    a: 'Absolutely. Client satisfaction comes first—any fine-tuning on stitched garments is handled promptly without hesitation.',
  },
  {
    q: 'What are your studio hours and Sunday availability?',
    a: 'Regular studio hours are Monday to Saturday, 10:00 AM – 8:00 PM. During peak wedding seasons, late-evening and Sunday appointments are accommodated with prior notice.',
  },
];

export const VACANCIES = [
  {
    id: 'vac-master',
    code: '01',
    title: 'Master',
    roleSubtitle: 'Pattern & Cutting Master',
    experience: '10+ Years Experience',
    requirement: 'Male Required',
    type: 'Full-Time · Medavakkam, Chennai',
    description:
      'Lead 18-point custom paper pattern drafting, precision cutting for bridal blouses, lehengas, men’s suits & bandhgalas, and guide studio finishing standards.',
    skills: ['Bridal & Men’s Cutting', '18+ Point Paper Pattern', 'Team & Quality Guidance'],
  },
  {
    id: 'vac-tailor',
    code: '02',
    title: 'Tailor',
    roleSubtitle: 'Expert Bespoke Tailor',
    experience: '5+ Years Experience',
    requirement: 'Male Required',
    type: 'Full-Time · Medavakkam, Chennai',
    description:
      'Execute clean, museum-grade stitching for designer bridal blouses, salwars, lehengas, and tailored men’s ensembles with punctual delivery.',
    skills: ['Bridal Blouse & Gown Stitching', 'Men’s Suits & Salwar Finish', 'Zero-Defect Alterations'],
  },
  {
    id: 'vac-helper',
    code: '03',
    title: 'Helper',
    roleSubtitle: 'Studio Apprentice / Helper',
    experience: 'Fresher',
    requirement: 'Male Required',
    type: 'Full-Time · Medavakkam, Chennai',
    description:
      'Assist masters and senior tailors with fabric prep, overlocking, steam pressing, hemming, and learn bespoke atelier tailoring hands-on.',
    skills: ['Fresher Welcome (Hands-On Training)', 'Ironing, Hemming & Finishing', 'Studio Support'],
  },
];

export const INITIAL_OCCASION_WISH = {
  enabled: true,
  tag: "Season's Greetings · 2027",
  headline: 'Wishing You a Joyous & Stylish New Year 2027!',
  subtext:
    'Celebrate 2027 in bespoke bridal, Aari & custom-tailored elegance crafted by New Look Designer Studio.',
  ctaLabel: 'Book 2027 Fitting',
};

export const OCCASION_PRESETS = [
  {
    label: 'New Year 2027',
    tag: "Season's Greetings · 2027",
    headline: 'Wishing You a Joyous & Stylish New Year 2027!',
    subtext:
      'Celebrate 2027 in bespoke bridal, Aari & custom-tailored elegance crafted by New Look Designer Studio.',
    ctaLabel: 'Book 2027 Fitting',
  },
  {
    label: 'Pongal Wishes',
    tag: 'Thai Pongal Wishes',
    headline: 'Happy Pongal & Harvest Blessings from Our Atelier!',
    subtext:
      'Step into festive silk sarees, custom pattu blouses & family twinning outfits handcrafted for Pongal.',
    ctaLabel: 'Book Festive Fitting',
  },
  {
    label: 'Diwali Wishes',
    tag: 'Festival of Lights',
    headline: 'Wishing You a Sparkling & Graceful Happy Diwali!',
    subtext:
      'Shine in bespoke zardozi blouses, designer lehengas & royal bandhgalas tailored for your celebration.',
    ctaLabel: 'Book Diwali Fitting',
  },
  {
    label: 'Eid Mubarak',
    tag: 'Festive Couture',
    headline: 'Eid Mubarak from New Look Designer Studio!',
    subtext:
      'Wishing you peace, joy & timeless bespoke elegance across custom sherwanis, anarkalis & bridal silhouettes.',
    ctaLabel: 'Book Festive Fitting',
  },
  {
    label: 'Wedding Season',
    tag: 'Muhurtham Specials',
    headline: 'Wedding Season Bookings Open for Brides & Grooms!',
    subtext:
      'Reserve early slots for bridal Muhurtham blouses, reception gowns & groom bandhgalas with 18-point custom fit.',
    ctaLabel: 'Book Bridal Slot',
  },
];
