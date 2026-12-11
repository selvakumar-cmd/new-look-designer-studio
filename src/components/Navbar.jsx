import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, Sparkles, Shield } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export default function Navbar({ onOpenBooking }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const { isAdmin, archivePhotos, dueAlerts } = useStudio();
  const alertCount = isAdmin && pathname.startsWith('/admin') ? dueAlerts.length : 0;

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
    { label: 'Services', to: '/services' },
    { label: `Gallery (${archivePhotos.length})`, to: '/gallery' },
    { label: 'Reviews', to: '/reviews' },
    { label: 'Contact', to: '/contact' },
  ];

  const linkClass = ({ isActive }) =>
    `relative py-1.5 text-[12px] xl:text-[13px] tracking-[0.07em] uppercase font-medium whitespace-nowrap transition-colors ${
      isActive
        ? 'text-[#F1D58A] font-semibold after:w-full'
        : 'text-[#DED6C6]/85 hover:text-[#F1D58A] after:w-0 hover:after:w-full'
    } after:content-[""] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#F1D58A] after:transition-all`;

  return (
    <header className="sticky top-0 z-40">
      {/* Sleek Single-Bar Jet Charcoal Glassmorphic Navbar */}
      <nav className="bg-[#09090C]/95 backdrop-blur-lg border-b border-[#C89B3C]/30 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.75)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3.5 group">
            <div className="w-12 h-12 rounded-xl bg-[#0B1548] border border-[#C89B3C]/75 p-1.5 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform overflow-hidden shrink-0">
              <img
                src="/images/logo-n-gold.jpg"
                alt="New Look Designer Studio Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-editorial text-2xl sm:text-[26px] font-semibold tracking-tight text-[#FFFDF9] block leading-none">
                New Look
              </span>
              <span className="font-crest text-[9px] uppercase tracking-[0.26em] text-[#F1D58A] font-semibold mt-0.5 block">
                Customized Fit · Est. 1993
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-4 xl:gap-6">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.12em] font-semibold border transition-all ${
                  isActive
                    ? 'bg-[#D4AF37] text-[#070709] border-[#F1D58A] shadow-sm'
                    : 'bg-[#16161B] text-[#F1D58A] border-[#C89B3C]/45 hover:bg-[#22222A]'
                }`
              }
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{isAdmin ? 'Admin Panel' : 'Admin Login'}</span>
              {alertCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[10px] font-bold leading-tight">
                  {alertCount}
                </span>
              )}
            </NavLink>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenBooking('Private Bridal / Bespoke Consultation')}
              className="hidden sm:inline-flex items-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] px-5 py-2.5 rounded-full text-[11px] uppercase tracking-[0.18em] font-bold shadow-lg transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Private Fitting</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2.5 rounded-lg border border-[#C89B3C]/45 text-[#F1D58A] bg-[#141418]"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#09090C] border-t border-[#C89B3C]/30 px-6 py-5 space-y-4 shadow-2xl">
            <div className="flex flex-col space-y-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `text-sm uppercase tracking-[0.12em] py-2 border-b border-[#C89B3C]/15 ${
                      isActive ? 'font-bold text-[#F1D58A]' : 'text-[#DED6C6]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.12em] py-2 border-b border-[#C89B3C]/15 font-semibold text-[#F1D58A]"
              >
                <Shield className="w-4 h-4" />
                <span>{isAdmin ? 'Admin Panel' : 'Admin Login'}</span>
              </NavLink>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenBooking('Private Bridal / Bespoke Consultation');
              }}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] py-3.5 rounded-full text-xs uppercase tracking-[0.16em] font-bold"
            >
              <Sparkles className="w-4 h-4" />
              <span>Book Fitting Appointment</span>
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
