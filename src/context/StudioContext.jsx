import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  INITIAL_SERVICES,
  INITIAL_LOOKBOOK,
  INITIAL_REVIEWS,
  INITIAL_ENQUIRIES,
  INITIAL_OCCASION_WISH,
  normalizeOrderStatus,
  getDueDateAlertInfo,
} from '../data/studioData';
import { ARCHIVE_PHOTOS } from '../data/archivePhotos';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const StudioContext = createContext(null);

const STORAGE_KEYS = {
  services: 'nlds_services_v2',
  lookbook: 'nlds_lookbook_v2',
  reviews: 'nlds_reviews_v1',
  enquiries: 'nlds_enquiries_v1',
  customPhotos: 'nlds_custom_photos_v1',
  hiddenPhotoIds: 'nlds_hidden_photos_v1',
  occasionWish: 'nlds_occasion_wish_v1',
  adminAuth: 'nlds_admin_auth_v1',
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function mapRowToEnquiry(row) {
  return {
    id: row.id,
    orderNo: row.order_no || '',
    orderDate: row.order_date || '',
    name: row.name,
    phone: row.phone,
    gender: row.measurements?.gender || '',
    orderTitle: row.measurements?.orderTitle || '',
    referenceImages: Array.isArray(row.measurements?.referenceImages)
      ? row.measurements.referenceImages
      : [],
    service: row.service,
    eventDate: row.event_date || 'Flexible',
    notes: row.notes || '',
    status: normalizeOrderStatus(row.status),
    measurements: row.measurements || { top: {}, bottom: {} },
    invoice: row.measurements?.invoice || null,
    createdAt: row.created_at
      ? new Date(row.created_at).toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : '',
  };
}

export function StudioProvider({ children }) {
  const [services, setServices] = useState(() => {
    const stored = loadFromStorage(STORAGE_KEYS.services, INITIAL_SERVICES).map((s) =>
      Array.isArray(s.highlights) && s.highlights.includes('Trial Fitting Included')
        ? { ...s, highlights: s.highlights.filter((h) => h !== 'Trial Fitting Included') }
        : s
    );
    const existingIds = new Set(stored.map((s) => s.id));
    const missing = INITIAL_SERVICES.filter((s) => !existingIds.has(s.id));
    return missing.length > 0 ? [...stored, ...missing] : stored;
  });
  const [lookbook, setLookbook] = useState(() =>
    loadFromStorage(STORAGE_KEYS.lookbook, INITIAL_LOOKBOOK)
  );
  const [reviews, setReviews] = useState(() => {
    const stored = loadFromStorage(STORAGE_KEYS.reviews, INITIAL_REVIEWS);
    const seedAvatarById = new Map(
      INITIAL_REVIEWS.filter((r) => r.avatar).map((r) => [r.id, r.avatar])
    );
    return stored.map((r) =>
      (!r.avatar || String(r.avatar).startsWith('/images/reviews/')) && seedAvatarById.has(r.id)
        ? { ...r, avatar: seedAvatarById.get(r.id) }
        : r
    );
  });
  const [enquiries, setEnquiries] = useState(() =>
    isSupabaseConfigured
      ? []
      : loadFromStorage(STORAGE_KEYS.enquiries, INITIAL_ENQUIRIES)
  );
  const [syncLoading, setSyncLoading] = useState(isSupabaseConfigured);
  const [syncError, setSyncError] = useState('');
  const [customPhotos, setCustomPhotos] = useState(() =>
    loadFromStorage(STORAGE_KEYS.customPhotos, [])
  );
  const [hiddenPhotoIds, setHiddenPhotoIds] = useState(() =>
    loadFromStorage(STORAGE_KEYS.hiddenPhotoIds, [])
  );
  const [occasionWish, setOccasionWish] = useState(() =>
    loadFromStorage(STORAGE_KEYS.occasionWish, INITIAL_OCCASION_WISH)
  );
  const [isAdmin, setIsAdmin] = useState(() =>
    loadFromStorage(STORAGE_KEYS.adminAuth, false)
  );

  const fetchCloudEnquiries = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setSyncLoading(true);
    setSyncError('');
    try {
      const { data, error } = await supabase
        .from('enquiries')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setEnquiries((data || []).map(mapRowToEnquiry));
    } catch (err) {
      setSyncError(err?.message || 'Unable to sync with Supabase');
    } finally {
      setSyncLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    fetchCloudEnquiries();
  }, [fetchCloudEnquiries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.services, JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lookbook, JSON.stringify(lookbook));
  }, [lookbook]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      localStorage.setItem(STORAGE_KEYS.enquiries, JSON.stringify(enquiries));
    }
  }, [enquiries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customPhotos, JSON.stringify(customPhotos));
  }, [customPhotos]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.hiddenPhotoIds, JSON.stringify(hiddenPhotoIds));
  }, [hiddenPhotoIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.occasionWish, JSON.stringify(occasionWish));
  }, [occasionWish]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.adminAuth, JSON.stringify(isAdmin));
  }, [isAdmin]);

  const archivePhotos = useMemo(() => {
    const hiddenSet = new Set(hiddenPhotoIds);
    return [...customPhotos, ...ARCHIVE_PHOTOS].filter((p) => !hiddenSet.has(p.id));
  }, [customPhotos, hiddenPhotoIds]);

  const addArchivePhoto = ({ url, title }) => {
    const cleanUrl = url.trim();
    if (!cleanUrl) return;
    setCustomPhotos((prev) => [
      {
        id: `custom-${Date.now()}`,
        url: cleanUrl,
        title: title.trim() || `Studio Creation #${ARCHIVE_PHOTOS.length + prev.length + 1}`,
      },
      ...prev,
    ]);
  };

  const hideArchivePhoto = (id) => {
    setHiddenPhotoIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const addEnquiry = (enquiry) => {
    const newId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `enq-${Date.now()}`;
    const maxOrderNum = enquiries.reduce((max, row) => {
      const m = String(row.orderNo || '').match(/^NL-(\d+)$/i);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 100);
    const nextOrderNo = `NL-${maxOrderNum + 1}`;
    const todayIso = new Date().toISOString().slice(0, 10);
    const genderVal = enquiry.gender || enquiry.measurements?.gender || '';
    const orderTitleVal = enquiry.orderTitle || enquiry.measurements?.orderTitle || '';
    const refImgs = Array.isArray(enquiry.referenceImages)
      ? enquiry.referenceImages
      : Array.isArray(enquiry.measurements?.referenceImages)
      ? enquiry.measurements.referenceImages
      : [];
    const mergedMeasurements = {
      ...(enquiry.measurements || { top: {}, bottom: {} }),
      ...(genderVal ? { gender: genderVal } : {}),
      ...(orderTitleVal ? { orderTitle: orderTitleVal } : {}),
      ...(refImgs.length > 0 ? { referenceImages: refImgs } : {}),
    };
    const item = {
      id: newId,
      orderNo: enquiry.orderNo || nextOrderNo,
      orderDate: enquiry.orderDate || todayIso,
      status: 'Welcome',
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      ...enquiry,
      gender: genderVal,
      orderTitle: orderTitleVal,
      referenceImages: refImgs,
      measurements: mergedMeasurements,
    };

    setEnquiries((prev) => [item, ...prev]);

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('enquiries')
        .insert({
          id: newId,
          order_no: item.orderNo,
          order_date: item.orderDate,
          name: item.name,
          phone: item.phone,
          service: item.service,
          event_date: item.eventDate || 'Flexible',
          notes: item.notes || '',
          status: item.status || 'Welcome',
          measurements: item.measurements,
        })
        .select()
        .single()
        .then(({ data, error }) => {
          if (!error && data) {
            setEnquiries((prev) =>
              prev.map((row) => (row.id === newId ? mapRowToEnquiry(data) : row))
            );
          }
        })
        .catch(() => {});
    }

    return item;
  };

  const updateEnquiry = (id, updates) => {
    const stamp = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates, updatedAt: stamp } : e))
    );

    if (isSupabaseConfigured && supabase && !String(id).startsWith('enq-')) {
      const payload = { updated_at: new Date().toISOString() };
      if (updates.orderNo !== undefined) payload.order_no = updates.orderNo;
      if (updates.orderDate !== undefined) payload.order_date = updates.orderDate;
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.phone !== undefined) payload.phone = updates.phone;
      if (updates.service !== undefined) payload.service = updates.service;
      if (updates.eventDate !== undefined) payload.event_date = updates.eventDate;
      if (updates.notes !== undefined) payload.notes = updates.notes;
      if (updates.status !== undefined) payload.status = updates.status;
      if (
        updates.measurements !== undefined ||
        updates.invoice !== undefined ||
        updates.orderTitle !== undefined ||
        updates.referenceImages !== undefined
      ) {
        const current = enquiries.find((item) => item.id === id);
        const mergedMeasurements = {
          ...(updates.measurements || current?.measurements || { top: {}, bottom: {} }),
        };
        if (updates.invoice !== undefined) {
          mergedMeasurements.invoice = updates.invoice;
        }
        if (updates.orderTitle !== undefined) {
          mergedMeasurements.orderTitle = updates.orderTitle;
        }
        if (updates.referenceImages !== undefined) {
          mergedMeasurements.referenceImages = updates.referenceImages;
        }
        payload.measurements = mergedMeasurements;
      }

      supabase
        .from('enquiries')
        .update(payload)
        .eq('id', id)
        .then(() => {})
        .catch(() => {});
    }
  };

  const updateEnquiryStatus = (id, status) => {
    const stamp = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status, updatedAt: stamp } : e))
    );

    if (isSupabaseConfigured && supabase && !String(id).startsWith('enq-')) {
      supabase
        .from('enquiries')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id)
        .then(() => {})
        .catch(() => {});
    }
  };

  const deleteEnquiry = (id) => {
    setEnquiries((prev) => prev.filter((e) => e.id !== id));

    if (isSupabaseConfigured && supabase && !String(id).startsWith('enq-')) {
      supabase
        .from('enquiries')
        .delete()
        .eq('id', id)
        .then(() => {})
        .catch(() => {});
    }
  };

  const addService = (newService) => {
    setServices((prev) => [
      {
        id: `srv-${Date.now()}`,
        featured: true,
        highlights: ['Bespoke Pattern Draft', 'Studio Trial Fitting', 'Clean Hand Finishing'],
        ...newService,
      },
      ...prev,
    ]);
  };

  const toggleServiceFeatured = (id) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, featured: !s.featured } : s))
    );
  };

  const addReview = (newReview) => {
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        rating: 5,
        ...newReview,
      },
      ...prev,
    ]);
  };

  const updateReview = (id, updates) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  };

  const updateOccasionWish = (updates) => {
    setOccasionWish((prev) => ({ ...prev, ...updates }));
  };

  const resetDemoData = () => {
    setServices(INITIAL_SERVICES);
    setLookbook(INITIAL_LOOKBOOK);
    setReviews(INITIAL_REVIEWS);
    if (!isSupabaseConfigured) {
      setEnquiries(INITIAL_ENQUIRIES);
    }
    setCustomPhotos([]);
    setHiddenPhotoIds([]);
    setOccasionWish(INITIAL_OCCASION_WISH);
  };

  const loginAdmin = (username, password) => {
    const cleanUser = username.trim().toLowerCase();
    if (cleanUser === 'admin' && password === 'admin123') {
      setIsAdmin(true);
      return { ok: true };
    }
    return {
      ok: false,
      error: 'Invalid login credentials. Please check your username and password.',
    };
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
  };

  const dueAlerts = useMemo(() => {
    if (!isAdmin) return [];
    return enquiries
      .map((enq) => {
        const dueDate =
          enq.eventDate && enq.eventDate !== 'Flexible'
            ? enq.eventDate
            : enq.invoice?.dueDate || '';
        const alert = getDueDateAlertInfo(dueDate, enq.status);
        return alert ? { enq, dueDate, alert } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.alert.daysLeft - b.alert.daysLeft);
  }, [enquiries, isAdmin]);

  return (
    <StudioContext.Provider
      value={{
        services,
        lookbook,
        reviews,
        enquiries,
        dueAlerts,
        archivePhotos,
        isAdmin,
        isSupabaseConfigured,
        syncLoading,
        syncError,
        refreshEnquiries: fetchCloudEnquiries,
        addEnquiry,
        updateEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
        addService,
        toggleServiceFeatured,
        addReview,
        updateReview,
        addArchivePhoto,
        hideArchivePhoto,
        occasionWish,
        updateOccasionWish,
        resetDemoData,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
