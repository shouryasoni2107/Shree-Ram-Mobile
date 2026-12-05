import { useState } from 'react';
import {
  Smartphone,
  Wrench,
  FileCheck2,
  SearchCheck,
  ShieldCheck,
  Phone,
  Menu,
  X,
  MapPin,
  Clock,
} from 'lucide-react';

export default function Navbar({ settings, currentPage, onNavigate, onOpenBooking }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'catalog', label: 'Phones & Accessories' },
    { id: 'services', label: 'Repair, CSC & Banking' },
    { id: 'track', label: 'Track Status' },
    { id: 'admin', label: 'Admin Panel', icon: ShieldCheck },
  ];

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      {/* Top Info Strip */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-orange-900 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-orange-200">
              <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              {settings.address || 'Nawa Bazar, Palamu, Jharkhand – 822113'}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              {settings.opening_hours || 'Monday – Sunday | 9:00 AM – 9:00 PM'}
            </span>
          </div>
          <a
            href={`tel:${(settings.phone || '+919693963548').replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-1.5 font-semibold text-amber-300 hover:text-amber-200"
          >
            <Phone className="w-3.5 h-3.5" />
            {settings.phone || '+91 9693963548'}
          </a>
        </div>
      </div>

      {/* Announcement Banner */}
      {settings.announcement_banner && (
        <div className="bg-orange-50 border-b border-orange-200/80 text-orange-950 text-xs font-medium py-1.5 px-4 text-center">
          <div className="max-w-7xl mx-auto truncate">{settings.announcement_banner}</div>
        </div>
      )}

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <button
            onClick={() => handleNav('home')}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 via-amber-500 to-indigo-700 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight leading-none">
                  {settings.shop_name || 'Shree Ram Mobile Shop'}
                </span>
                <span className="hidden xl:inline-block hindi-text text-xs font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">
                  {settings.shop_name_hindi || 'श्री राम मोबाईल शॉप'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-1">
                Mobile Store • Chip-Level Lab • Grahak Seva Kendra
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const active = currentPage === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? item.id === 'admin'
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-orange-50 text-orange-700 border border-orange-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Quick CTAs */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => onOpenBooking({ mode: 'repair' })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white text-sm font-semibold shadow-sm hover:from-orange-700 hover:to-amber-700 transition cursor-pointer"
            >
              <Wrench className="w-4 h-4" />
              Book Repair
            </button>
            <button
              onClick={() => onOpenBooking({ mode: 'csc' })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-900 text-white text-sm font-semibold shadow-sm hover:bg-indigo-800 transition cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" />
              CSC Request
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-between ${
                  active ? 'bg-orange-50 text-orange-700' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'track' && <SearchCheck className="w-4 h-4" />}
              </button>
            );
          })}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            <button
              onClick={() => {
                setMobileOpen(false);
                onOpenBooking({ mode: 'repair' });
              }}
              className="px-3 py-2.5 rounded-lg bg-orange-600 text-white text-sm font-semibold text-center"
            >
              Book Repair
            </button>
            <button
              onClick={() => {
                setMobileOpen(false);
                onOpenBooking({ mode: 'csc' });
              }}
              className="px-3 py-2.5 rounded-lg bg-indigo-900 text-white text-sm font-semibold text-center"
            >
              CSC Seva
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
