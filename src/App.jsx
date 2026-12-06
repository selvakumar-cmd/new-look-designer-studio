import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { StudioProvider } from './context/StudioContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BookingModal from './components/BookingModal';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import GalleryPage from './pages/GalleryPage';
import ReviewsPage from './pages/ReviewsPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';
import InvoiceViewPage from './pages/InvoiceViewPage';

const ROUTE_META = {
  '/': {
    title: 'New Look Designer Studio | Best Bridal & Bespoke Tailoring in Medavakkam, Chennai (Est. 1993)',
    robots: 'index, follow',
  },
  '/about': {
    title: 'About Our Studio (Est. 1993) | New Look Designer Studio, Medavakkam, Chennai',
    robots: 'index, follow',
  },
  '/services': {
    title: 'Bridal Blouses, Aari Work & Custom Tailoring Services | New Look Designer Studio Chennai',
    robots: 'index, follow',
  },
  '/gallery': {
    title: 'Studio Photo Gallery (407+ Creations) | New Look Designer Studio Chennai',
    robots: 'index, follow',
  },
  '/reviews': {
    title: 'Verified Google Reviews (4.9★) | New Look Designer Studio, Medavakkam',
    robots: 'index, follow',
  },
  '/contact': {
    title: 'Book Fitting & Studio Directions — MGR Road, Medavakkam | New Look Designer Studio',
    robots: 'index, follow',
  },
  '/admin': {
    title: 'Admin Panel | New Look Designer Studio',
    robots: 'noindex, nofollow',
  },
};

function ScrollToTopAndMeta() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    } else {
      window.scrollTo(0, 0);
    }
    const meta = pathname.startsWith('/invoice/')
      ? {
          title: 'Cash Bill / PDF Invoice | New Look Designer Studio',
          robots: 'noindex, nofollow',
        }
      : ROUTE_META[pathname] || ROUTE_META['/'];
    document.title = meta.title;
    const robotsEl = document.querySelector('meta[name="robots"]');
    if (robotsEl) {
      robotsEl.setAttribute('content', meta.robots);
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTopic, setModalTopic] = useState('');

  const handleOpenBooking = (topic = '') => {
    setModalTopic(topic);
    setModalOpen(true);
  };

  return (
    <StudioProvider>
      <BrowserRouter>
        <ScrollToTopAndMeta />
        <div className="min-h-screen flex flex-col bg-[#070709] text-[#F3EBD9]">
          <Navbar onOpenBooking={handleOpenBooking} />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage onOpenBooking={handleOpenBooking} />} />
              <Route path="/about" element={<AboutPage onOpenBooking={handleOpenBooking} />} />
              <Route path="/services" element={<ServicesPage onOpenBooking={handleOpenBooking} />} />
              <Route path="/gallery" element={<GalleryPage onOpenBooking={handleOpenBooking} />} />
              <Route path="/reviews" element={<ReviewsPage onOpenBooking={handleOpenBooking} />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/invoice/:id" element={<InvoiceViewPage />} />
              <Route path="*" element={<HomePage onOpenBooking={handleOpenBooking} />} />
            </Routes>
          </main>
          <Footer />
          <BookingModal
            isOpen={modalOpen}
            initialTopic={modalTopic}
            onClose={() => setModalOpen(false)}
          />
        </div>
      </BrowserRouter>
    </StudioProvider>
  );
}
