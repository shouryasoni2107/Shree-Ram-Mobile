import { MapPin, Phone, Mail, Clock, UserCheck, Smartphone, ShieldCheck } from 'lucide-react';

export default function Footer({ settings, onNavigate, onOpenBooking }) {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-orange-500 to-indigo-600 flex items-center justify-center text-white">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base leading-tight">
                  {settings.shop_name || 'Shree Ram Mobile Shop'}
                </h3>
                <p className="hindi-text text-xs text-orange-400 font-semibold">
                  {settings.shop_name_hindi || 'श्री राम मोबाईल शॉप'}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {settings.tagline ||
                'Aapka Apna Bharosemand Mobile Store, Repairing Lab Aur Digital Seva Kendra'}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200">
              <UserCheck className="w-4 h-4 text-orange-400" />
              <span>Proprietor: <strong>{settings.proprietor || 'Anshu Gupta'}</strong></span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              Store & Services
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-orange-400 transition cursor-pointer">
                  5G & 4G Smartphones (Vivo, Oppo, Redmi, Realme)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-orange-400 transition cursor-pointer">
                  Keypad Feature Phones & Accessories
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-orange-400 transition cursor-pointer">
                  Chip-Level Mobile Repairing Lab
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-orange-400 transition cursor-pointer">
                  Grahak Seva Kendra (CSC) & Photo Studio
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-orange-400 transition cursor-pointer">
                  AEPS Banking, DMT & Airtel MNP Kendra
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Actions */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              Customer Desk
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => onOpenBooking({ mode: 'repair' })} className="hover:text-orange-400 transition cursor-pointer">
                  Book Repair Ticket
                </button>
              </li>
              <li>
                <button onClick={() => onOpenBooking({ mode: 'csc' })} className="hover:text-orange-400 transition cursor-pointer">
                  Apply for CSC / Certificate
                </button>
              </li>
              <li>
                <button onClick={() => onOpenBooking({ mode: 'inquiry', inquiry_type: 'Airtel MNP', subject: 'Port SIM to Airtel 5G Plus' })} className="hover:text-orange-400 transition cursor-pointer">
                  Airtel 5G MNP Request
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('track')} className="hover:text-orange-400 transition cursor-pointer">
                  Track Repair / CSC Status
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition cursor-pointer">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Owner Admin Panel
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              Visit & Contact
            </h4>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                <span>{settings.address || 'Nawa Bazar, Palamu, Jharkhand – 822113'}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href={`tel:${(settings.phone || '+919693963548').replace(/\s+/g, '')}`} className="hover:text-white">
                  {settings.phone || '+91 9693963548'}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                <a href={`mailto:${settings.email || 'shreerammobile507@gmail.com'}`} className="hover:text-white break-all">
                  {settings.email || 'shreerammobile507@gmail.com'}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{settings.opening_hours || 'Monday – Sunday | 9:00 AM – 9:00 PM'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {settings.shop_name || 'Shree Ram Mobile Shop'} ({settings.shop_name_hindi || 'श्री राम मोबाईल शॉप'}). All rights reserved.
          </p>
          <p>Nawa Bazar, Palamu, Jharkhand – 822113 • Proprietor: {settings.proprietor || 'Anshu Gupta'}</p>
        </div>
      </div>
    </footer>
  );
}
