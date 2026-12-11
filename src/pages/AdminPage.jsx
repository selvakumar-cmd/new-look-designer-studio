import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Shield,
  LogOut,
  MessageCircle,
  Trash2,
  Plus,
  RotateCcw,
  Sparkles,
  Inbox,
  Scissors,
  Star,
  Images,
  Search,
  Phone,
  Copy,
  Check,
  HeartHandshake,
  Hammer,
  CheckCircle2,
  UserPlus,
  Cloud,
  RefreshCw,
  FileEdit,
  Ruler,
  Receipt,
  Eye,
  EyeOff,
  Bell,
  AlertTriangle,
  Pencil,
  Camera,
} from 'lucide-react';
import OrderFormModal from '../components/OrderFormModal';
import InvoiceModal from '../components/InvoiceModal';
import ReviewerAvatar from '../components/ReviewerAvatar';
import GenderToggle from '../components/GenderToggle';
import TitleToggle from '../components/TitleToggle';
import { triggerAutoWhatsApp } from '../lib/whatsappApi';
import { useStudio } from '../context/StudioContext';
import {
  SERVICE_CATEGORIES,
  ORDER_STATUS_OPTIONS,
  ORDER_TITLES,
  normalizeOrderStatus,
  formatOrderTitleBadge,
  applyOrderTitlePrefix,
  getDueDateAlertInfo,
  OCCASION_PRESETS,
  STUDIO_INFO,
  buildCustomerWhatsAppLink,
  buildWhatsAppBusinessIntentLink,
  normalizeIndianPhone,
  getDefaultTitleForCategory,
  formatNameWithTitle,
  splitTitleAndName,
  getServiceGroupsForGender,
  normalizeWearCategory,
  resolveServiceForCategorySwitch,
  isMobileOrWebView,
  isAndroidDevice,
} from '../data/studioData';

const STATUS_BADGE_STYLES = {
  Welcome: 'bg-[#1E1E24] text-[#F1D58A] border-[#C89B3C]/45',
  'Work Started': 'bg-[#2E210B] text-[#F7DF99] border-[#D4AF37]/65',
  Completed: 'bg-[#142616] text-[#9AE6B4] border-[#48BB78]/55',
  'Thank You': 'bg-[#0E241C] text-[#7BE0AD] border-[#25D366]/55',
};

export default function AdminPage() {
  const {
    isAdmin,
    loginAdmin,
    logoutAdmin,
    enquiries,
    dueAlerts,
    addEnquiry,
    updateEnquiry,
    updateEnquiryStatus,
    deleteEnquiry,
    services,
    addService,
    reviews,
    addReview,
    updateReview,
    archivePhotos,
    addArchivePhoto,
    occasionWish,
    updateOccasionWish,
    resetDemoData,
    isSupabaseConfigured,
    syncLoading,
    syncError,
    refreshEnquiries,
  } = useStudio();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('enquiries');

  // CRM Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [copiedId, setCopiedId] = useState(null);
  const [bannerCopied, setBannerCopied] = useState(false);
  const [actionBanner, setActionBanner] = useState(null);
  const [showWalkInForm, setShowWalkInForm] = useState(false);
  const [editingEnquiryId, setEditingEnquiryId] = useState(null);
  const [invoiceEnquiryId, setInvoiceEnquiryId] = useState(null);
  const [editingOrderNoId, setEditingOrderNoId] = useState(null);
  const [draftOrderNo, setDraftOrderNo] = useState('');
  const [showAlertsPanel, setShowAlertsPanel] = useState(true);
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof window !== 'undefined' && typeof window.Notification !== 'undefined'
      ? window.Notification.permission
      : 'unsupported'
  );
  const notifiedOnceRef = useRef(false);

  // Walk-in Customer Form
  const [walkTitle, setWalkTitle] = useState('Ms.');
  const [walkTitleTouched, setWalkTitleTouched] = useState(false);
  const [walkOrderTitle, setWalkOrderTitle] = useState('');
  const [walkOrderNo, setWalkOrderNo] = useState('');
  const [walkName, setWalkName] = useState('');
  const [walkPhone, setWalkPhone] = useState('');
  const [walkGender, setWalkGender] = useState("Women's Wear");
  const [walkService, setWalkService] = useState(services[0]?.title || 'Bridal Couture');
  const [walkDate, setWalkDate] = useState('');
  const [walkNotes, setWalkNotes] = useState('');

  // Catalog Management Forms
  const [srvTitle, setSrvTitle] = useState('');
  const [srvCategory, setSrvCategory] = useState(SERVICE_CATEGORIES[1]);
  const [srvTurnaround, setSrvTurnaround] = useState('7 – 10 Days');
  const [srvDesc, setSrvDesc] = useState('');

  const [revName, setRevName] = useState('');
  const [revTag, setRevTag] = useState('Bridal & Custom Design');
  const [revQuote, setRevQuote] = useState('');
  const [revAvatar, setRevAvatar] = useState('');

  const [photoUrl, setPhotoUrl] = useState('');
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoAdded, setPhotoAdded] = useState(false);
  const [serviceAdded, setServiceAdded] = useState(false);
  const [reviewAdded, setReviewAdded] = useState(false);

  const [wishEnabled, setWishEnabled] = useState(Boolean(occasionWish?.enabled));
  const [wishTag, setWishTag] = useState(occasionWish?.tag || '');
  const [wishHeadline, setWishHeadline] = useState(occasionWish?.headline || '');
  const [wishSubtext, setWishSubtext] = useState(occasionWish?.subtext || '');
  const [wishCta, setWishCta] = useState(occasionWish?.ctaLabel || 'Book Festive Fitting');
  const [wishSaved, setWishSaved] = useState(false);

  const { customerDirectory, orderCountByKey } = useMemo(() => {
    const map = new Map();
    enquiries.forEach((enq) => {
      const digits = String(enq.phone || '').replace(/\D/g, '').slice(-10);
      const key = digits || String(enq.name || '').trim().toLowerCase();
      if (!key) return;
      const existing = map.get(key);
      if (existing) {
        existing.orderCount += 1;
      } else {
        map.set(key, {
          key,
          name: enq.name,
          phone: enq.phone,
          phoneDigits: digits,
          gender: normalizeWearCategory(enq.gender || enq.measurements?.gender),
          orderCount: 1,
        });
      }
    });
    const list = Array.from(map.values());
    const counts = new Map(list.map((c) => [c.key, c.orderCount]));
    return { customerDirectory: list, orderCountByKey: counts };
  }, [enquiries]);

  const walkSuggestions = useMemo(() => {
    const nq = walkName.trim().toLowerCase();
    const pq = walkPhone.replace(/\D/g, '');
    if (!nq && !pq) return [];
    return customerDirectory
      .filter(
        (c) =>
          (nq && c.name.toLowerCase().includes(nq)) ||
          (pq && c.phoneDigits.includes(pq))
      )
      .slice(0, 4);
  }, [customerDirectory, walkName, walkPhone]);

  const nextOrderNo = useMemo(() => {
    const maxOrderNum = enquiries.reduce((max, row) => {
      const m = String(row.orderNo || '').match(/^NL-(\d+)$/i);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 100);
    return `NL-${maxOrderNum + 1}`;
  }, [enquiries]);

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');

    return enquiries.filter((enq) => {
      const normalizedStatus = normalizeOrderStatus(enq.status);
      if (statusFilter !== 'All' && normalizedStatus !== statusFilter) return false;
      if (!q) return true;

      const phoneDigits = String(enq.phone || '').replace(/\D/g, '');
      const matchesText =
        String(enq.orderNo || '').toLowerCase().includes(q) ||
        String(enq.orderTitle || enq.measurements?.orderTitle || '').toLowerCase().includes(q) ||
        String(enq.name || '').toLowerCase().includes(q) ||
        String(enq.phone || '').toLowerCase().includes(q) ||
        String(enq.service || '').toLowerCase().includes(q) ||
        String(enq.notes || '').toLowerCase().includes(q);
      const matchesDigits = qDigits.length > 0 && phoneDigits.includes(qDigits);

      return matchesText || matchesDigits;
    });
  }, [enquiries, searchQuery, statusFilter]);

  const handleLogin = (e) => {
    e.preventDefault();
    const res = loginAdmin(email, password);
    if (!res.ok) {
      setError(res.error);
    } else {
      setError('');
      setShowPassword(false);
    }
  };

  const handleCopyPhone = (id, phone) => {
    navigator.clipboard?.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  useEffect(() => {
    if (!isAdmin || notifiedOnceRef.current || dueAlerts.length === 0) return;
    if (typeof window === 'undefined' || typeof window.Notification === 'undefined') return;
    if (window.Notification.permission === 'granted') {
      notifiedOnceRef.current = true;
      try {
        const urgent = dueAlerts[0];
        new window.Notification(
          `New Look Admin · ${dueAlerts.length} Due Date Alert${dueAlerts.length > 1 ? 's' : ''}`,
          {
            body: `${urgent.enq.orderNo || ''} ${urgent.enq.name}: ${urgent.alert.label} (${urgent.dueDate})`,
          }
        );
      } catch {
        // Ignore OS notification errors cleanly
      }
    }
  }, [isAdmin, dueAlerts]);

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || typeof window.Notification === 'undefined') return;
    try {
      const perm = await window.Notification.requestPermission();
      setNotifPermission(perm);
      if (perm === 'granted' && dueAlerts.length > 0) {
        const urgent = dueAlerts[0];
        new window.Notification(
          `New Look Admin · ${dueAlerts.length} Due Date Alert${dueAlerts.length > 1 ? 's' : ''}`,
          {
            body: `${urgent.enq.orderNo || ''} ${urgent.enq.name}: ${urgent.alert.label} (${urgent.dueDate})`,
          }
        );
      }
    } catch {
      // Ignore permission rejection
    }
  };

  const buildStageMessage = (enq, stage) => {
    const category = enq.gender || enq.measurements?.gender;
    const fallbackTitle = normalizeWearCategory(category) === "Men's Wear" ? 'Mr.' : 'Mrs.';
    const customerLabel = formatNameWithTitle(fallbackTitle, enq.name || 'Customer');
    const orderRef = String(enq.orderNo || `NL-${String(enq.id || '').slice(-4)}` || '101').replace(
      /^#/,
      ''
    );
    const dueRaw =
      enq.eventDate && enq.eventDate !== 'Flexible'
        ? enq.eventDate
        : enq.invoice?.dueDate || '';

    switch (stage) {
      case 'Welcome': {
        const duePart = dueRaw ? ` (Due Date: ${dueRaw})` : '';
        return `Thank You for Choosing New Look Designer Studio! ✨ Welcome, dear ${customerLabel}. Your dress order (#${orderRef})${duePart} is confirmed. Need help with sizing or styling before we get started? Call ${STUDIO_INFO.phoneDisplay} (within 3 days).`;
      }
      case 'Work Started':
        return `Hello ${customerLabel}, great news from New Look Designer Studio! ✂️✨ Our master tailors have started working on your "${enq.service}"${
          dueRaw ? ` (Due Date: ${dueRaw})` : ''
        }. Call ${STUDIO_INFO.phoneDisplay} for any updates!`;
      case 'Completed':
        return `Hello ${customerLabel}, your bespoke "${enq.service}" from New Look Designer Studio is complete and ready for pickup! 👑 Thank you for choosing us.`;
      case 'Thank You':
        return [
          'Thank You for Choosing New Look Designer Studio! ✨',
          `Dear ${customerLabel},`,
          '',
          'Thank you so much for trusting New Look Designer Studio with your fashion and styling needs! It was an absolute pleasure helping you look and feel your best. We hope you love your new outfit as much as we loved creating/styling it for you.',
          '',
          'As a boutique dedicated to craftsmanship and quality, your feedback means the world to us and helps our small business grow. If you have a quick moment, we would love to hear about your experience:',
          '',
          '👉 Leave us a review on Google:',
          'https://g.page/r/Ce2sFKY2lECHEBM/review',
          '',
          'Thank you again for your support. We look forward to welcoming you back to the studio soon for your next special occasion or wardrobe update!',
          '',
          'Warm regards,',
          '',
          'The Team at New Look Designer Studio',
        ].join('\n');
      default:
        return `Hello ${customerLabel}, following up on your "${enq.service}" order at New Look Designer Studio.`;
    }
  };

  const handleStageNotify = async (enq, stage) => {
    updateEnquiryStatus(enq.id, stage);
    const msg = buildStageMessage(enq, stage);
    const waUrl = buildCustomerWhatsAppLink(enq.phone, msg);
    const waBizUrl = isAndroidDevice()
      ? buildWhatsAppBusinessIntentLink(enq.phone, msg)
      : waUrl;
    const skipAutoOpen = isMobileOrWebView();

    navigator.clipboard?.writeText(msg);

    const apiRes = await triggerAutoWhatsApp({
      to: enq.phone,
      customerName: enq.name,
      serviceName: enq.service,
      message: msg,
    });

    setBannerCopied(true);
    setTimeout(() => setBannerCopied(false), 3000);
    setActionBanner({
      customer: enq.name,
      phone: enq.phone,
      stage:
        stage === 'Welcome'
          ? 'Welcome Greeting'
          : stage === 'Thank You'
          ? 'Thank You Greeting'
          : stage,
      msg,
      waUrl,
      waBizUrl,
      skipAutoOpen,
      autoSent: Boolean(apiRes?.ok),
    });

    if (!apiRes?.ok && !skipAutoOpen) {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleAddWalkIn = (e) => {
    e.preventDefault();
    if (!walkName.trim() || !walkPhone.trim()) return;
    const customNo = walkOrderNo.trim()
      ? walkOrderNo.trim()
      : walkOrderTitle
      ? applyOrderTitlePrefix(nextOrderNo, walkOrderTitle)
      : nextOrderNo;
    addEnquiry({
      orderNo: customNo,
      orderTitle: walkOrderTitle,
      name: formatNameWithTitle(walkTitle, walkName),
      phone: walkPhone.trim(),
      gender: walkGender,
      service: walkService,
      eventDate: walkDate || 'Flexible',
      notes: walkNotes.trim() || 'Walk-in studio order logged by Admin.',
    });
    setWalkTitle(getDefaultTitleForCategory(walkGender));
    setWalkTitleTouched(false);
    setWalkOrderTitle('');
    setWalkOrderNo('');
    setWalkName('');
    setWalkPhone('');
    setWalkDate('');
    setWalkNotes('');
    setShowWalkInForm(false);
  };

  const handleAddService = (e) => {
    e.preventDefault();
    if (!srvTitle.trim()) return;
    addService({
      title: srvTitle.trim(),
      category: srvCategory,
      badge: 'Studio Added',
      turnaround: srvTurnaround,
      description:
        srvDesc.trim() || 'Custom tailored silhouette crafted with individual pattern drafting.',
    });
    setSrvTitle('');
    setSrvDesc('');
    setServiceAdded(true);
    setTimeout(() => setServiceAdded(false), 3000);
  };

  const compressAvatarFile = (file, onDone) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        onDone(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!revName.trim() || !revQuote.trim()) return;
    addReview({
      name: revName.trim(),
      category: 'Bridal & Custom',
      tag: revTag,
      quote: revQuote.trim(),
      avatar: revAvatar.trim() || '',
    });
    setRevName('');
    setRevQuote('');
    setRevAvatar('');
    setReviewAdded(true);
    setTimeout(() => setReviewAdded(false), 3000);
  };

  const handleAddPhoto = (e) => {
    e.preventDefault();
    if (!photoUrl.trim()) return;
    addArchivePhoto({ url: photoUrl, title: photoTitle });
    setPhotoUrl('');
    setPhotoTitle('');
    setPhotoAdded(true);
    setTimeout(() => setPhotoAdded(false), 3000);
  };

  const applyWishPreset = (preset) => {
    setWishEnabled(true);
    setWishTag(preset.tag);
    setWishHeadline(preset.headline);
    setWishSubtext(preset.subtext);
    setWishCta(preset.ctaLabel || 'Book Festive Fitting');
    updateOccasionWish({
      enabled: true,
      tag: preset.tag,
      headline: preset.headline,
      subtext: preset.subtext,
      ctaLabel: preset.ctaLabel || 'Book Festive Fitting',
    });
    setWishSaved(true);
    setTimeout(() => setWishSaved(false), 3000);
  };

  const handleSaveWish = (e) => {
    e.preventDefault();
    updateOccasionWish({
      enabled: wishEnabled,
      tag: wishTag.trim() || "Season's Greetings",
      headline: wishHeadline.trim() || 'Wishing You a Joyous & Stylish New Year 2027!',
      subtext: wishSubtext.trim(),
      ctaLabel: wishCta.trim() || 'Book Festive Fitting',
    });
    setWishSaved(true);
    setTimeout(() => setWishSaved(false), 3000);
  };

  if (!isAdmin) {
    return (
      <section className="min-h-[80vh] bg-noir-royal flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl bg-[#141418] border border-[#C89B3C]/65 p-8 sm:p-10 shadow-2xl text-[#F3EBD9]">
          <div className="flex flex-col items-center text-center mb-7">
            <div className="w-18 h-18 rounded-2xl bg-[#0B1548] border-2 border-[#C89B3C]/80 p-2 flex items-center justify-center shadow-xl mb-4 overflow-hidden">
              <img
                src="/images/logo-n-gold.jpg"
                alt="New Look Designer Studio Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <p className="font-crest text-[10.5px] uppercase tracking-[0.24em] text-[#F1D58A] font-bold">
              Admin Panel
            </p>
            <h1 className="font-editorial text-4xl font-semibold text-[#FFFDF9] mt-1">
              Studio Admin Login
            </h1>
            <p className="text-xs sm:text-sm text-[#C9C1B2] mt-2">
              Search customer numbers, track tailoring stages, and send instant WhatsApp updates.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-[#4A141E] border border-[#F1D58A]/40 px-4 py-2.5 text-xs text-[#F3EBD9] font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin username"
                className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45 px-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
              />
            </div>

            <div>
              <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-[#C89B3C]/35 bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45 pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 px-3.5 flex items-center justify-center text-[#C9C1B2] hover:text-[#F1D58A] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] py-3.5 rounded-full text-xs uppercase tracking-[0.18em] font-bold cursor-pointer"
            >
              <Shield className="w-4 h-4" />
              <span>Sign In to Admin</span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#C89B3C]/25 text-center">
            <p className="text-[11px] text-[#C9C1B2]/75">
              New Look Designer Studio · Authorized Staff Only
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 sm:py-16 bg-noir-velvet text-[#F3EBD9] min-h-[82vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="rounded-2xl bg-noir-royal text-[#FAF6EC] p-7 sm:p-9 border border-[#C89B3C]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-crest text-[10.5px] uppercase tracking-[0.24em] text-[#F1D58A] font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Studio Admin · Customer CRM &amp; Work Tracker</span>
              </p>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-semibold border ${
                  isSupabaseConfigured
                    ? 'bg-[#0E241C] text-[#9AE6B4] border-[#48BB78]/50'
                    : 'bg-[#1E1E24] text-[#F1D58A] border-[#C89B3C]/40'
                }`}
              >
                <Cloud className="w-3 h-3" />
                <span>
                  {isSupabaseConfigured
                    ? 'Cloud Sync: Live (Supabase)'
                    : 'Demo Mode (Local Storage)'}
                </span>
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#FFFDF9] mt-1.5">
              Welcome back, New Look Studio
            </h1>
            {syncError && (
              <p className="text-xs text-[#FEB2B2] mt-1">Sync note: {syncError}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isSupabaseConfigured && (
              <button
                type="button"
                onClick={refreshEnquiries}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-[#48BB78]/50 text-[#9AE6B4] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncLoading ? 'animate-spin' : ''}`} />
                <span>Refresh Sync</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setActionBanner(null);
                resetDemoData();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-[#C89B3C]/50 text-[#F1D58A] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#1E1E24] text-[#F1D58A] border border-[#C89B3C]/50 hover:bg-[#2A2A33] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            { label: 'Client Orders', value: enquiries.length, icon: Inbox },
            {
              label: 'Work In Progress',
              value: enquiries.filter((e) => e.status === 'Work Started').length,
              icon: Scissors,
            },
            { label: 'Archive Photos', value: archivePhotos.length, icon: Images },
            { label: 'Published Reviews', value: reviews.length, icon: Star },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-5 flex items-center justify-between"
              >
                <div>
                  <p className="font-crest text-[10px] uppercase tracking-wider text-[#C9C1B2] font-semibold">
                    {stat.label}
                  </p>
                  <p className="font-crest text-3xl font-bold text-[#FFFDF9] mt-1">
                    {stat.value}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#1E1E24] border border-[#C89B3C]/40 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#F1D58A]" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Admin Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C89B3C]/25 pb-4">
          <div className="flex flex-wrap gap-2.5">
            {[
              { id: 'enquiries', label: `Customer Lookup & Orders (${enquiries.length})` },
              { id: 'catalog', label: 'Manage Content & Occasion Wishes' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.12em] font-semibold transition-all cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] font-bold'
                    : 'bg-[#141418] text-[#DED6C6] border border-[#C89B3C]/30'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'enquiries' && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setInvoiceEnquiryId('__quick__')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] hover:brightness-105 shadow-md cursor-pointer"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Quick Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setShowWalkInForm((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#1E1E24] border border-[#C89B3C]/55 text-[#F1D58A] hover:bg-[#282832] cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{showWalkInForm ? 'Hide Walk-In Form' : 'Add Walk-In Customer'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Tab 1: Customer Search + Work Tracking + 1-Click WhatsApp Updates */}
        {activeTab === 'enquiries' && (
          <div className="space-y-6">
            {/* Walk-in Customer Form */}
            {showWalkInForm && (
              <form
                onSubmit={handleAddWalkIn}
                className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/55 p-6 space-y-4"
              >
                <h2 className="font-editorial text-2xl font-semibold text-[#FFFDF9] flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-[#F1D58A]" />
                  <span>Log New Walk-In / Phone Customer Order</span>
                </h2>
                <div className="grid lg:grid-cols-12 gap-4 items-end">
                  <div className="lg:col-span-4">
                    <TitleToggle
                      value={walkTitle}
                      onChange={(nextTitle) => {
                        setWalkTitle(nextTitle);
                        setWalkTitleTouched(true);
                      }}
                    />
                  </div>
                  <div className="lg:col-span-8">
                    <GenderToggle
                      label="Select Category"
                      value={walkGender}
                      onChange={(next) => {
                        setWalkGender(next);
                        if (!walkTitleTouched) {
                          setWalkTitle(getDefaultTitleForCategory(next));
                        }
                        setWalkService((prev) => resolveServiceForCategorySwitch(prev, next));
                      }}
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
                  <select
                    aria-label="Walk-in Order Title"
                    value={walkOrderTitle}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setWalkOrderTitle(nextTitle);
                      setWalkOrderNo((prev) =>
                        applyOrderTitlePrefix(prev || nextOrderNo, nextTitle)
                      );
                    }}
                    className="rounded-xl border border-[#C89B3C]/35 bg-[#09090C] px-3 py-2.5 text-sm text-[#F1D58A]"
                  >
                    <option value="">Order Title (Standard)</option>
                    {ORDER_TITLES.map((t) => (
                      <option key={t.code} value={t.full}>
                        {t.full}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    aria-label="Walk-in Order Number"
                    value={walkOrderNo}
                    onChange={(e) => setWalkOrderNo(e.target.value)}
                    placeholder={`Order No (${nextOrderNo})`}
                    className="rounded-xl border border-[#C89B3C]/35 bg-[#09090C] px-3 py-2.5 text-sm font-semibold text-[#F1D58A]"
                  />
                  <input
                    type="text"
                    required
                    value={walkName}
                    onChange={(e) => setWalkName(e.target.value)}
                    placeholder="Customer Name"
                    className="rounded-xl border border-[#C89B3C]/35 bg-[#09090C] px-4 py-2.5 text-sm text-[#FFFDF9]"
                  />
                  <input
                    type="tel"
                    required
                    value={walkPhone}
                    onChange={(e) => setWalkPhone(e.target.value)}
                    placeholder="Mobile Number (+91 ...)"
                    className="rounded-xl border border-[#C89B3C]/35 bg-[#09090C] px-4 py-2.5 text-sm text-[#FFFDF9]"
                  />
                  <select
                    value={walkService}
                    onChange={(e) => setWalkService(e.target.value)}
                    className="rounded-xl border border-[#C89B3C]/35 bg-[#09090C] px-4 py-2.5 text-sm text-[#FFFDF9]"
                  >
                    {getServiceGroupsForGender(walkGender, false).map((grp) => (
                      <optgroup key={grp.group} label={grp.group}>
                        {grp.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={walkDate}
                    onChange={(e) => setWalkDate(e.target.value)}
                    className="rounded-xl border border-[#C89B3C]/35 bg-[#09090C] px-4 py-2.5 text-sm text-[#FFFDF9]"
                  />
                </div>
                {walkSuggestions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <span className="text-[11px] font-semibold text-[#F1D58A]">
                      Repeat Customer Found (Tap to Auto-Fill):
                    </span>
                    {walkSuggestions.map((cust) => (
                      <button
                        key={cust.key}
                        type="button"
                        onClick={() => {
                          const parsed = splitTitleAndName(cust.name);
                          if (parsed.title) {
                            setWalkTitle(parsed.title);
                            setWalkTitleTouched(true);
                          }
                          setWalkName(parsed.name || cust.name);
                          setWalkPhone(cust.phone);
                          if (cust.gender) setWalkGender(cust.gender);
                        }}
                        className="px-3 py-1 rounded-full bg-[#1E1E24] border border-[#C89B3C]/50 hover:border-[#F1D58A] text-xs font-semibold text-[#FFFDF9] cursor-pointer"
                      >
                        {cust.name} · {cust.phone} ({cust.orderCount}{' '}
                        {cust.orderCount === 1 ? 'Order' : 'Orders'})
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={walkNotes}
                    onChange={(e) => setWalkNotes(e.target.value)}
                    placeholder="Garment / measurement / Aari design notes..."
                    className="flex-1 rounded-xl border border-[#C89B3C]/35 bg-[#09090C] px-4 py-2.5 text-sm text-[#FFFDF9]"
                  />
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] text-[#070709] px-6 py-2.5 rounded-full text-xs uppercase tracking-wider font-bold cursor-pointer"
                  >
                    Save Customer
                  </button>
                </div>
              </form>
            )}

            {/* Due Date Notification & Alerts Panel */}
            <div className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/40 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowAlertsPanel((v) => !v)}
                  className="flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
                      dueAlerts.length > 0
                        ? 'bg-[#2E1618] border-red-400/50 text-red-300'
                        : 'bg-[#1E1E24] border-[#C89B3C]/40 text-[#F1D58A]'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-crest text-[11px] uppercase tracking-[0.16em] text-[#F1D58A] font-bold">
                      Admin Due Date Alerts · Internal Only ({dueAlerts.length})
                    </p>
                    <p className="text-xs text-[#C9C1B2]">
                      {dueAlerts.length > 0
                        ? 'Private studio reminder for Admin & Tailors only (hidden from customers) — orders due within 3 days or overdue.'
                        : 'Private studio reminder for Admin only (hidden from customers) — no active orders due in the next 3 days.'}
                    </p>
                  </div>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {notifPermission === 'default' && (
                    <button
                      type="button"
                      onClick={handleEnableNotifications}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold bg-[#1E1E24] hover:bg-[#2A2A33] border border-[#C89B3C]/50 text-[#F1D58A] cursor-pointer"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>Enable Browser Alerts</span>
                    </button>
                  )}
                  {notifPermission === 'granted' && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0E241C] border border-[#48BB78]/45 text-[11px] font-semibold text-[#9AE6B4]">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Alerts Enabled</span>
                    </span>
                  )}
                  {dueAlerts.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAlertsPanel((v) => !v)}
                      className="px-3 py-1 rounded-full border border-[#C89B3C]/35 text-[11px] text-[#C9C1B2] hover:text-white cursor-pointer"
                    >
                      {showAlertsPanel ? 'Hide' : 'Show Alerts'}
                    </button>
                  )}
                </div>
              </div>

              {showAlertsPanel && dueAlerts.length > 0 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                  {dueAlerts.map(({ enq, dueDate, alert }) => {
                    const badgeColor =
                      alert.level === 'overdue'
                        ? 'bg-red-950/80 border-red-400/60 text-red-200'
                        : alert.level === 'today'
                        ? 'bg-amber-950/80 border-amber-400/65 text-amber-200'
                        : 'bg-[#2E210B] border-[#D4AF37]/60 text-[#F7DF99]';
                    return (
                      <div
                        key={`alert-${enq.id}`}
                        className="rounded-xl bg-[#09090C] border border-[#C89B3C]/30 p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#FFFDF9] truncate">
                              {enq.orderNo ? `${enq.orderNo} · ` : ''}
                              {enq.name}
                            </p>
                            <p className="text-[11px] text-[#C9C1B2] truncate">{enq.service}</p>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${badgeColor}`}
                          >
                            <AlertTriangle className="w-2.5 h-2.5" />
                            <span>{alert.shortLabel}</span>
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[11px] pt-1 border-t border-[#C89B3C]/15">
                          <span className="text-[#C9C1B2]">Due: {dueDate}</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSearchQuery(enq.orderNo || enq.name)}
                              className="px-2.5 py-0.5 rounded-full bg-[#1E1E24] hover:border-[#F1D58A] border border-[#C89B3C]/40 text-[#F1D58A] font-semibold cursor-pointer"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingEnquiryId(enq.id)}
                              className="px-2.5 py-0.5 rounded-full bg-[#1E1E24] border border-[#C89B3C]/40 hover:border-[#F1D58A] text-[#F1D58A] font-semibold cursor-pointer"
                            >
                              Order Form
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Notification Toast Banner */}
            {actionBanner && (
              <div className="rounded-2xl bg-[#18181F] border border-[#C89B3C]/65 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs font-crest uppercase tracking-wider text-[#25D366] font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      WhatsApp {actionBanner.stage} Ready for {actionBanner.customer} ({actionBanner.phone})
                    </span>
                  </p>
                  <p className="text-xs text-[#DED6C6] italic">&ldquo;{actionBanner.msg}&rdquo;</p>
                  <p className="text-[11px] text-[#F1D58A]/90">
                    Auto-copied! In WhatsApp/App WebView, open WhatsApp &amp; paste directly (or tap <strong>⋮ → Open in Chrome</strong> for 1-click launch).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(actionBanner.msg);
                      setBannerCopied(true);
                      setTimeout(() => setBannerCopied(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 bg-[#09090C] border border-[#C89B3C]/50 hover:border-[#F1D58A] text-[#F1D58A] px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                  >
                    {bannerCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#25D366]" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>
                  <a
                    href={actionBanner.waBizUrl}
                    target={isAndroidDevice() ? undefined : '_blank'}
                    rel={isAndroidDevice() ? undefined : 'noreferrer'}
                    className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] text-[#070709] px-4 py-2 rounded-full text-xs font-bold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Open WhatsApp Business</span>
                  </a>
                  <a
                    href={actionBanner.waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C9C1B2] hover:text-white px-2.5 py-1.5 rounded-full border border-[#C89B3C]/25"
                  >
                    <span>Regular WA</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setActionBanner(null)}
                    className="text-xs text-[#C9C1B2] hover:text-white px-2 py-1 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Search by Mobile Number, Name, or Work + Stage Filter Pills */}
            <div className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/35 p-5 space-y-4">
              <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#F1D58A] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by customer mobile number (e.g. 98401), name, or outfit..."
                    className="w-full rounded-xl border border-[#C89B3C]/40 bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/50 pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-[#F1D58A]"
                  />
                </div>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-semibold text-[#F1D58A] hover:text-white px-3 py-2 cursor-pointer"
                  >
                    Clear Search ({filteredEnquiries.length} found)
                  </button>
                )}
              </div>

              {customerDirectory.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-crest text-[9.5px] uppercase tracking-[0.14em] text-[#C9C1B2]">
                    Customers:
                  </span>
                  {customerDirectory.slice(0, 8).map((cust) => (
                    <button
                      key={cust.key}
                      type="button"
                      onClick={() => setSearchQuery(cust.phone || cust.name)}
                      className="px-3 py-1 rounded-full bg-[#09090C] border border-[#C89B3C]/35 hover:border-[#F1D58A] text-[11px] font-medium text-[#F3EBD9] cursor-pointer transition-colors"
                    >
                      <span className="font-semibold text-[#FFFDF9]">{cust.name}</span>{' '}
                      <span className="text-[#C9C1B2]">· {cust.phone}</span>{' '}
                      <span className="text-[#F1D58A] font-bold">({cust.orderCount})</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {['All', ...ORDER_STATUS_OPTIONS].map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setStatusFilter(stage)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      statusFilter === stage
                        ? 'bg-[#D4AF37] text-[#070709] font-bold'
                        : 'bg-[#09090C] text-[#C9C1B2] border border-[#C89B3C]/25 hover:border-[#F1D58A]'
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Summary when filtering by customer */}
            {searchQuery.trim() && filteredEnquiries.length > 0 && (
              <div className="rounded-xl bg-[#18181F] border border-[#C89B3C]/40 px-5 py-3 text-xs sm:text-sm text-[#F1D58A]">
                Showing <strong>{filteredEnquiries.length}</strong> matching customer record(s) for{' '}
                <strong>&ldquo;{searchQuery}&rdquo;</strong> — all garments, dates &amp; notes below.
              </div>
            )}

            {/* Customer Records List */}
            {filteredEnquiries.length === 0 ? (
              <div className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-10 text-center text-sm text-[#C9C1B2]">
                No matching customer enquiries found. Try clearing the search or add a walk-in customer above.
              </div>
            ) : (
              filteredEnquiries.map((enq) => {
                const displayStatus = normalizeOrderStatus(enq.status);
                const badgeClass =
                  STATUS_BADGE_STYLES[displayStatus] || STATUS_BADGE_STYLES.Welcome;
                const orderTitleLabel = formatOrderTitleBadge(
                  enq.orderTitle || enq.measurements?.orderTitle
                );
                const cardRefImgs = Array.isArray(enq.referenceImages)
                  ? enq.referenceImages
                  : Array.isArray(enq.measurements?.referenceImages)
                  ? enq.measurements.referenceImages
                  : [];
                const effectiveDueDate =
                  enq.eventDate && enq.eventDate !== 'Flexible'
                    ? enq.eventDate
                    : enq.invoice?.dueDate || '';
                const cardDueAlert = getDueDateAlertInfo(effectiveDueDate, displayStatus);
                const telHref = `tel:+${normalizeIndianPhone(enq.phone) || enq.phone}`;
                const topCount = Object.values(enq.measurements?.top || {}).filter((v) =>
                  String(v || '').trim()
                ).length;
                const bottomCount = Object.values(enq.measurements?.bottom || {}).filter((v) =>
                  String(v || '').trim()
                ).length;
                const totalMeasured = topCount + bottomCount;
                const custKey =
                  String(enq.phone || '').replace(/\D/g, '').slice(-10) ||
                  String(enq.name || '').trim().toLowerCase();
                const custOrderCount = orderCountByKey.get(custKey) || 1;

                return (
                  <div
                    key={enq.id}
                    className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/35 hover:border-[#C89B3C]/65 p-6 space-y-5 transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-3">
                          {editingOrderNoId === enq.id ? (
                            <span className="inline-flex items-center gap-1">
                              <input
                                type="text"
                                aria-label={`Edit order number for ${enq.name}`}
                                value={draftOrderNo}
                                onChange={(e) => setDraftOrderNo(e.target.value)}
                                className="w-24 px-2 py-0.5 rounded bg-[#09090C] border border-[#F1D58A] font-crest text-[11px] font-bold text-[#F1D58A]"
                              />
                              <button
                                type="button"
                                aria-label="Save order number"
                                onClick={() => {
                                  if (draftOrderNo.trim()) {
                                    updateEnquiry(enq.id, { orderNo: draftOrderNo.trim() });
                                  }
                                  setEditingOrderNoId(null);
                                }}
                                className="p-1 rounded bg-[#25D366] text-[#070709] cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                aria-label="Cancel order number edit"
                                onClick={() => setEditingOrderNoId(null)}
                                className="px-1.5 py-0.5 rounded bg-[#1E1E24] text-[#C9C1B2] text-[10px] cursor-pointer"
                              >
                                ✕
                              </button>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#D4AF37]/15 border border-[#C89B3C]/50 font-crest text-[10.5px] font-bold text-[#F1D58A]">
                              <span>{enq.orderNo || 'Set No.'}</span>
                              <button
                                type="button"
                                title="Change Order Number"
                                aria-label={`Change order number for ${enq.name}`}
                                onClick={() => {
                                  setEditingOrderNoId(enq.id);
                                  setDraftOrderNo(enq.orderNo || '');
                                }}
                                className="text-[#F1D58A]/80 hover:text-white cursor-pointer"
                              >
                                <Pencil className="w-2.5 h-2.5" />
                              </button>
                            </span>
                          )}
                          {orderTitleLabel && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#241B0B] border border-[#F1D58A]/55 font-crest text-[10px] uppercase tracking-wider font-bold text-[#F7DF99]">
                              {orderTitleLabel}
                            </span>
                          )}
                          <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#FFFDF9]">
                            {enq.name}
                          </h3>
                          {cardDueAlert && (
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${
                                cardDueAlert.level === 'overdue'
                                  ? 'bg-red-950/85 border-red-400/65 text-red-200'
                                  : cardDueAlert.level === 'today'
                                  ? 'bg-amber-950/85 border-amber-400/65 text-amber-200'
                                  : 'bg-[#2E210B] border-[#D4AF37]/65 text-[#F7DF99]'
                              }`}
                            >
                              <AlertTriangle className="w-3 h-3" />
                              <span>{cardDueAlert.shortLabel}</span>
                            </span>
                          )}
                          {(enq.gender || enq.measurements?.gender) && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#1E1E24] border border-[#C89B3C]/45 font-crest text-[10px] uppercase tracking-wider font-bold text-[#F1D58A]">
                              {enq.gender || enq.measurements?.gender}
                            </span>
                          )}
                          <span
                            className={`px-3 py-0.5 rounded-full border font-crest text-[10px] uppercase tracking-wider font-bold ${badgeClass}`}
                          >
                            {displayStatus}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSearchQuery(enq.phone || enq.name)}
                            title="Show all orders for this customer"
                            className="px-2.5 py-0.5 rounded-full bg-[#1E1E24] border border-[#C89B3C]/35 hover:border-[#F1D58A] text-[10.5px] font-semibold text-[#F1D58A] cursor-pointer"
                          >
                            {custOrderCount} {custOrderCount === 1 ? 'Order' : 'Orders'}
                          </button>
                          {totalMeasured > 0 && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1E1E24] border border-[#C89B3C]/30 text-[10.5px] text-[#DED6C6]">
                              <Ruler className="w-3 h-3 text-[#F1D58A]" />
                              <span>{totalMeasured} Measurements</span>
                            </span>
                          )}
                          {enq.invoice && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0E241C] border border-[#48BB78]/45 text-[10.5px] font-semibold text-[#9AE6B4]">
                              <Receipt className="w-3 h-3" />
                              <span>
                                Bill #{enq.invoice.billNo} · ₹
                                {Number(enq.invoice.grandTotal || 0).toLocaleString('en-IN')}
                              </span>
                            </span>
                          )}
                          {cardRefImgs.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setEditingEnquiryId(enq.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1E1E24] border border-[#C89B3C]/45 hover:border-[#F1D58A] text-[10.5px] font-semibold text-[#F1D58A] cursor-pointer"
                            >
                              <Camera className="w-3 h-3" />
                              <span>
                                {cardRefImgs.length} Ref{' '}
                                {cardRefImgs.length === 1 ? 'Photo' : 'Photos'}
                              </span>
                            </button>
                          )}
                          <span className="text-xs text-[#C9C1B2]/75">{enq.createdAt}</span>
                        </div>

                        {/* Highlighted Mobile Number + Copy + Call */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                          <a
                            href={telHref}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#09090C] border border-[#C89B3C]/40 text-xs font-semibold text-[#F1D58A] hover:border-[#F1D58A]"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>{enq.phone}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyPhone(enq.id, enq.phone)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1E1E24] text-[11px] text-[#DED6C6] hover:text-white cursor-pointer"
                          >
                            {copiedId === enq.id ? (
                              <>
                                <Check className="w-3 h-3 text-[#25D366]" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          <span className="text-xs text-[#C9C1B2]">
                            Target Date: <strong className="text-white">{enq.eventDate || 'Flexible'}</strong>
                          </span>
                        </div>

                        <p className="text-sm font-semibold text-[#F1D58A] pt-1">
                          Garment / Purpose: {enq.service}
                        </p>
                        <p className="text-sm text-[#DED6C6]/90 leading-relaxed">{enq.notes}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingEnquiryId(enq.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E1E24] hover:bg-[#2A2A33] border border-[#C89B3C]/55 text-xs font-semibold text-[#F1D58A] cursor-pointer"
                        >
                          <FileEdit className="w-3.5 h-3.5" />
                          <span>Edit / Order Form</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setInvoiceEnquiryId(enq.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E1E24] hover:bg-[#2A2A33] border border-[#48BB78]/45 text-xs font-semibold text-[#9AE6B4] cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>Invoice / Bill</span>
                        </button>
                        <select
                          aria-label={`Status for ${enq.name}`}
                          value={displayStatus}
                          onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                          className="rounded-xl border border-[#C89B3C]/35 bg-[#09090C] px-3 py-2 text-xs font-semibold text-[#FFFDF9]"
                        >
                          {ORDER_STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          aria-label={`Delete enquiry from ${enq.name}`}
                          onClick={() => deleteEnquiry(enq.id)}
                          className="p-2 rounded-xl border border-[#C89B3C]/35 text-[#F1D58A] hover:bg-[#4A141E] hover:text-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* 1-Click Customer WhatsApp Stage Actions */}
                    <div className="pt-4 border-t border-[#C89B3C]/20 flex flex-wrap items-center gap-2.5">
                      <span className="font-crest text-[9.5px] uppercase tracking-[0.16em] text-[#C9C1B2] mr-1">
                        WhatsApp Customer:
                      </span>

                      <button
                        type="button"
                        onClick={() => handleStageNotify(enq, 'Welcome')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#1E1E24] hover:bg-[#282832] text-[#9AE6B4] border border-[#48BB78]/40 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#25D366]" />
                        <span>Welcome Greeting</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStageNotify(enq, 'Work Started')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] cursor-pointer shadow-sm"
                      >
                        <Hammer className="w-3.5 h-3.5" />
                        <span>Start Work &amp; Notify WhatsApp</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStageNotify(enq, 'Completed')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#1E1E24] hover:bg-[#282832] text-[#DED6C6] border border-[#C89B3C]/30 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#25D366]" />
                        <span>Completed / Pickup</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStageNotify(enq, 'Thank You')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#1E1E24] hover:bg-[#282832] text-[#F1D58A] border border-[#C89B3C]/40 cursor-pointer"
                      >
                        <HeartHandshake className="w-3.5 h-3.5 text-[#25D366]" />
                        <span>Thank You Greeting</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: Manage Services, Gallery, Occasion Wishes & Reviews */}
        {activeTab === 'catalog' && (
          <div className="grid lg:grid-cols-2 gap-8">
            <form
              onSubmit={handleSaveWish}
              className="lg:col-span-2 couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/45 p-7 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#FFFDF9] flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#F1D58A]" />
                    <span>Main Page Occasion Wishes Banner</span>
                  </h2>
                  <p className="text-xs text-[#C9C1B2] mt-0.5">
                    Pick a festival preset (e.g. New Year 2027, Pongal, Diwali, Eid) or customize the greeting shown at the top of the Home page.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {wishSaved && (
                    <span className="text-xs font-semibold text-[#25D366]">
                      Occasion Wish Published Live!
                    </span>
                  )}
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#F1D58A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wishEnabled}
                      onChange={(e) => setWishEnabled(e.target.checked)}
                      className="accent-[#D4AF37] w-4 h-4 rounded"
                    />
                    <span>Show on Main Page</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {OCCASION_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyWishPreset(preset)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[#C89B3C]/45 bg-[#09090C] hover:border-[#F1D58A] text-[#F1D58A] cursor-pointer transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={wishTag}
                  onChange={(e) => setWishTag(e.target.value)}
                  placeholder="Occasion Tag (e.g. Season's Greetings · 2027)"
                  className="rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
                />
                <input
                  type="text"
                  required
                  value={wishHeadline}
                  onChange={(e) => setWishHeadline(e.target.value)}
                  placeholder="Main Wishes Headline (e.g. Happy New Year 2027!)"
                  className="sm:col-span-2 rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={wishSubtext}
                  onChange={(e) => setWishSubtext(e.target.value)}
                  placeholder="Supporting festive message..."
                  className="sm:col-span-2 rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
                />
                <input
                  type="text"
                  value={wishCta}
                  onChange={(e) => setWishCta(e.target.value)}
                  placeholder="Button Label"
                  className="rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
                />
              </div>

              <button
                type="submit"
                className="bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] text-[#070709] px-6 py-2.5 rounded-full text-xs uppercase tracking-wider font-bold cursor-pointer"
              >
                Save &amp; Publish Occasion Wish
              </button>
            </form>
            <form
              onSubmit={handleAddService}
              className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-7 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-editorial text-2xl font-semibold text-[#FFFDF9] flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#F1D58A]" />
                  <span>Add New Bespoke Service</span>
                </h2>
                {serviceAdded && (
                  <span className="text-xs font-semibold text-[#25D366]">
                    Service Published Live!
                  </span>
                )}
              </div>
              <input
                type="text"
                required
                value={srvTitle}
                onChange={(e) => setSrvTitle(e.target.value)}
                placeholder="Service Title (e.g. Temple-Border Saree Pre-Pleating)"
                className="w-full rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <select
                  value={srvCategory}
                  onChange={(e) => setSrvCategory(e.target.value)}
                  className="rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9]"
                >
                  {SERVICE_CATEGORIES.slice(1).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={srvTurnaround}
                  onChange={(e) => setSrvTurnaround(e.target.value)}
                  placeholder="Turnaround (e.g. 3 – 5 Days)"
                  className="rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
                />
              </div>
              <textarea
                rows={3}
                value={srvDesc}
                onChange={(e) => setSrvDesc(e.target.value)}
                placeholder="Describe craftsmanship, lining, or customization details..."
                className="w-full rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] text-[#070709] px-6 py-2.5 rounded-full text-xs uppercase tracking-wider font-bold cursor-pointer"
              >
                Publish Service Live
              </button>
            </form>

            <form
              onSubmit={handleAddReview}
              className="couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-7 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-editorial text-2xl font-semibold text-[#FFFDF9] flex items-center gap-2">
                  <Star className="w-5 h-5 text-[#F1D58A]" />
                  <span>Add Client Testimonial</span>
                </h2>
                {reviewAdded && (
                  <span className="text-xs font-semibold text-[#25D366]">
                    Review Published Live!
                  </span>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="Client Name"
                  className="w-full rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
                />
                <input
                  type="text"
                  value={revTag}
                  onChange={(e) => setRevTag(e.target.value)}
                  placeholder="Tag (e.g. Bridal Aari Blouse)"
                  className="w-full rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
                />
              </div>
              <textarea
                rows={3}
                required
                value={revQuote}
                onChange={(e) => setRevQuote(e.target.value)}
                placeholder="Paste verified client review quote..."
                className="w-full rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="url"
                  value={revAvatar}
                  onChange={(e) => setRevAvatar(e.target.value)}
                  placeholder="Optional Reviewer Photo URL (https://...)"
                  className="flex-1 min-w-[200px] rounded-xl border border-[#C89B3C]/35 px-4 py-2 text-xs bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
                />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C89B3C]/45 bg-[#1E1E24] hover:bg-[#2A2A33] text-xs font-semibold text-[#F1D58A] cursor-pointer">
                  <span>Upload Circle Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => compressAvatarFile(e.target.files?.[0], setRevAvatar)}
                  />
                </label>
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] text-[#070709] px-6 py-2.5 rounded-full text-xs uppercase tracking-wider font-bold cursor-pointer"
              >
                Publish Review Live
              </button>
              <div className="pt-3 border-t border-[#C89B3C]/20 space-y-2">
                <p className="font-crest text-[9.5px] uppercase tracking-[0.16em] text-[#C9C1B2] font-semibold">
                  Reviewer Circle Photos ({reviews.length})
                </p>
                <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#09090C] border border-[#C89B3C]/25 px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ReviewerAvatar name={rev.name} avatar={rev.avatar} size="md" />
                        <span className="text-xs font-semibold text-[#FFFDF9] truncate">
                          {rev.name}
                        </span>
                      </div>
                      <label className="px-2.5 py-1 rounded-lg border border-[#C89B3C]/40 text-[11px] font-semibold text-[#F1D58A] hover:bg-[#1E1E24] cursor-pointer shrink-0">
                        <span>{rev.avatar ? 'Change Photo' : 'Add Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            compressAvatarFile(e.target.files?.[0], (dataUrl) =>
                              updateReview(rev.id, { avatar: dataUrl })
                            )
                          }
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </form>

            <form
              onSubmit={handleAddPhoto}
              className="lg:col-span-2 couture-frame rounded-2xl bg-[#141418] border border-[#C89B3C]/30 p-7 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-editorial text-2xl font-semibold text-[#FFFDF9] flex items-center gap-2">
                  <Images className="w-5 h-5 text-[#F1D58A]" />
                  <span>Add Photo to Studio Archive ({archivePhotos.length} total)</span>
                </h2>
                {photoAdded && (
                  <span className="text-xs font-semibold text-[#25D366]">
                    Added to Gallery!
                  </span>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="url"
                  required
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="Paste image URL (https://...)"
                  className="w-full rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
                />
                <input
                  type="text"
                  value={photoTitle}
                  onChange={(e) => setPhotoTitle(e.target.value)}
                  placeholder="Caption (e.g. Emerald Muhurtham Aari Blouse)"
                  className="w-full rounded-xl border border-[#C89B3C]/35 px-4 py-2.5 text-sm bg-[#09090C] text-[#FFFDF9] placeholder:text-[#C9C1B2]/45"
                />
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-[#C89B3C] to-[#F1D58A] text-[#070709] px-6 py-2.5 rounded-full text-xs uppercase tracking-wider font-bold cursor-pointer"
              >
                Add Photo to Gallery
              </button>
            </form>
          </div>
        )}
      </div>

      <OrderFormModal
        enquiry={enquiries.find((e) => e.id === editingEnquiryId) || null}
        services={services}
        onSave={(id, updates) => updateEnquiry(id, updates)}
        onClose={() => setEditingEnquiryId(null)}
      />

      <InvoiceModal
        enquiry={
          invoiceEnquiryId === '__quick__'
            ? {
                id: '__quick__',
                orderNo: nextOrderNo,
                name: '',
                phone: '',
                service: 'Custom Tailoring',
                eventDate: 'Flexible',
                isQuickDraft: true,
              }
            : enquiries.find((e) => e.id === invoiceEnquiryId) || null
        }
        onSave={(id, updates) => {
          if (id === '__quick__' && updates.invoice) {
            const created = addEnquiry({
              name: updates.invoice.customerName || 'Walk-In Customer',
              phone: updates.invoice.customerPhone || '',
              service: updates.invoice.items?.[0]?.particulars || 'Custom Tailoring',
              eventDate: updates.invoice.dueDate || 'Flexible',
              notes: `Quick Invoice #${updates.invoice.billNo}`,
              measurements: { top: {}, bottom: {}, invoice: updates.invoice },
              invoice: updates.invoice,
            });
            setInvoiceEnquiryId(created.id);
            return created.id;
          }
          updateEnquiry(id, updates);
          return id;
        }}
        onClose={() => setInvoiceEnquiryId(null)}
      />
    </section>
  );
}
