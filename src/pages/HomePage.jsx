import {
  Smartphone,
  Cpu,
  FileCheck2,
  Landmark,
  Radio,
  Headphones,
  ArrowRight,
  Wrench,
  CheckCircle2,
  MapPin,
  Clock,
  Phone,
  ShieldCheck,
  Sparkles,
  Camera,
  Fingerprint,
  SearchCheck,
} from 'lucide-react';

export default function HomePage({
  settings,
  featuredProducts,
  services,
  counts,
  onNavigate,
  onOpenBooking,
}) {
  const repairServices = services.filter((s) => s.pillar === 'repair');
  const cscServices = services.filter((s) => s.pillar === 'csc');
  const bankingServices = services.filter((s) => s.pillar === 'banking');

  const pillars = [
    {
      title: '5G & 4G Smartphones',
      desc: 'Vivo, Oppo, Redmi, POCO, Realme, Tecno, Itel & Motorola + Long-battery Keypad Phones.',
      icon: Smartphone,
      badge: `${counts.smartphones + counts.keypad}+ Models`,
      color: 'bg-orange-50 text-orange-600 border-orange-200',
      action: () => onNavigate('catalog'),
    },
    {
      title: 'Accessories & Gadgets',
      desc: '120W Super Chargers, TWS, Neckbands, Tempered/UV Glass, Covers, Coolers & Power Banks.',
      icon: Headphones,
      badge: `${counts.accessories}+ Categories`,
      color: 'bg-sky-50 text-sky-600 border-sky-200',
      action: () => onNavigate('catalog'),
    },
    {
      title: 'Chip-Level Repair Lab',
      desc: 'Microscope SMD IC work, Dead Phone Recovery, OG Display Folder, Water Damage & Flashing.',
      icon: Cpu,
      badge: 'Same-Day Lab',
      color: 'bg-amber-50 text-amber-700 border-amber-200',
      action: () => onOpenBooking({ mode: 'repair' }),
    },
    {
      title: 'Grahak Seva Kendra (CSC)',
      desc: 'Aadhaar PVC, PAN, Ayushman, Jati/Niwas/Aay, DL, 5-Min Urgent Photo & Exam Forms.',
      icon: FileCheck2,
      badge: 'Digital Seva',
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      action: () => onOpenBooking({ mode: 'csc' }),
    },
    {
      title: 'AEPS & Money Transfer',
      desc: 'Aadhaar Fingerprint Cash Withdrawal, Micro ATM Debit Card, DMT & Electricity/FASTag Bills.',
      icon: Landmark,
      badge: 'Instant Cash',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      action: () => onNavigate('services'),
    },
    {
      title: 'Airtel 5G MNP Kendra',
      desc: 'Port Jio/Vi/BSNL SIM to Airtel 5G Plus keeping same number + New SIM & All Recharges.',
      icon: Radio,
      badge: 'Airtel 5G Plus',
      color: 'bg-rose-50 text-rose-600 border-rose-200',
      action: () =>
        onOpenBooking({
          mode: 'inquiry',
          inquiry_type: 'Airtel MNP',
          subject: 'Port SIM to Airtel 5G Plus (MNP)',
        }),
    },
  ];

  return (
    <div className="space-y-16 pb-8">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,#f97316_0%,transparent_45%),radial-gradient(circle_at_bottom_left,#4f46e5_0%,transparent_45%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/20 border border-orange-400/30 text-orange-200 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                <span>{settings.hero_badge || 'Nawa Bazar, Palamu • Trusted Since Day 1'}</span>
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                  {settings.shop_name || 'Shree Ram Mobile Shop'}
                </h1>
                <p className="hindi-text text-xl sm:text-2xl font-bold text-amber-400">
                  {settings.shop_name_hindi || 'श्री राम मोबाईल शॉप'}
                </p>
                <p className="text-base sm:text-lg font-semibold text-indigo-100">
                  {settings.subtitle ||
                    'Grahak Seva Kendra, Mobile Store & Chip-Level Repairing Center'}
                </p>
              </div>

              <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
                {settings.tagline ||
                  'Aapka Apna Bharosemand Mobile Store, Repairing Lab Aur Digital Seva Kendra'}
                . Genuine 5G smartphones, high-precision microscope motherboard repair, instant
                CSC online services, AEPS banking & Airtel 5G MNP — all under one roof in Nawa Bazar!
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-bold text-sm hover:from-orange-400 hover:to-amber-400 shadow-lg shadow-orange-500/20 transition cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  Browse Phones & Accessories
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onOpenBooking({ mode: 'repair' })}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm backdrop-blur transition cursor-pointer"
                >
                  <Wrench className="w-4 h-4 text-orange-400" />
                  Book Repair Lab
                </button>
                <button
                  onClick={() => onNavigate('track')}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-indigo-900/70 hover:bg-indigo-800 border border-indigo-500/30 text-indigo-100 font-semibold text-sm transition cursor-pointer"
                >
                  <SearchCheck className="w-4 h-4 text-emerald-400" />
                  Track Ticket
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10 text-xs">
                <div>
                  <p className="text-slate-400">Proprietor</p>
                  <p className="font-bold text-white">{settings.proprietor || 'Anshu Gupta'}</p>
                </div>
                <div>
                  <p className="text-slate-400">Open All 7 Days</p>
                  <p className="font-bold text-emerald-300">9:00 AM – 9:00 PM</p>
                </div>
                <div>
                  <p className="text-slate-400">Brands Available</p>
                  <p className="font-bold text-white">Vivo, Oppo, Redmi, Realme+</p>
                </div>
                <div>
                  <p className="text-slate-400">Location</p>
                  <p className="font-bold text-amber-300">Nawa Bazar, Palamu</p>
                </div>
              </div>
            </div>

            {/* Hero Right Quick-Service Card */}
            <div className="lg:col-span-5">
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    One-Stop Digital Hub
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-400/30">
                    Open Today
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Cpu className="w-5 h-5 text-orange-400 shrink-0" />
                      <div>
                        <p className="font-semibold text-sm">Chip-Level Repairing Lab</p>
                        <p className="text-xs text-slate-400">Microscope & SMD Rework Station</p>
                      </div>
                    </div>
                    <button
                      onClick={() => onOpenBooking({ mode: 'repair' })}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg bg-orange-500 text-slate-950 hover:bg-orange-400 cursor-pointer"
                    >
                      Book
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Camera className="w-5 h-5 text-sky-400 shrink-0" />
                      <div>
                        <p className="font-semibold text-sm">Grahak Seva & 5-Min Photo</p>
                        <p className="text-xs text-slate-400">Aadhaar, PAN, Jati/Niwas/Aay, Forms</p>
                      </div>
                    </div>
                    <button
                      onClick={() => onOpenBooking({ mode: 'csc' })}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg bg-indigo-500 text-white hover:bg-indigo-400 cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Fingerprint className="w-5 h-5 text-emerald-400 shrink-0" />
                      <div>
                        <p className="font-semibold text-sm">AEPS Banking & Airtel MNP</p>
                        <p className="text-xs text-slate-400">Biometric Cash, DMT & 5G Porting</p>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        onOpenBooking({
                          mode: 'inquiry',
                          inquiry_type: 'Airtel MNP',
                          subject: 'Airtel 5G MNP / AEPS Inquiry',
                        })
                      }
                      className="text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      Ask
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs text-slate-300 border-t border-white/10">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-orange-400" />
                    Nawa Bazar, Palamu – 822113
                  </span>
                  <a
                    href={`tel:${(settings.phone || '+919693963548').replace(/\s+/g, '')}`}
                    className="font-bold text-amber-300 hover:underline"
                  >
                    {settings.phone || '+91 9693963548'}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 CORE PILLARS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
              Complete Digital & Mobile Solutions
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Everything You Need Under One Roof
            </h2>
          </div>
          <button
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
          >
            View All Services <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.title}
                onClick={p.action}
                className="text-left group bg-white rounded-2xl p-6 border border-slate-200 hover:border-orange-300 hover:shadow-lg transition flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${p.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      {p.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-orange-600 transition">
                    {p.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{p.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                  Explore Details <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* FEATURED SMARTPHONES & ACCESSORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
              Latest 5G Models & Genuine Accessories
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Featured Phones & Gadgets
            </h2>
          </div>
          <button
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition cursor-pointer"
          >
            View Full Store Catalog ({counts.smartphones + counts.keypad + counts.accessories})
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.slice(0, 8).map((item) => {
            const discount =
              item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                      {item.brand}
                    </span>
                    {item.badge && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-900 text-base leading-snug">{item.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{item.subcategory}</p>
                  <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">{item.specs}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-lg font-extrabold text-slate-900">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                      {item.mrp > item.price && (
                        <span className="text-xs text-slate-400 line-through ml-2">
                          ₹{item.mrp.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    {discount > 0 && (
                      <span className="text-xs font-bold text-emerald-600">{discount}% OFF</span>
                    )}
                  </div>
                  <button
                    onClick={() =>
                      onOpenBooking({
                        mode: 'inquiry',
                        inquiry_type: 'Product Order',
                        subject: `Interested in ${item.name} (₹${item.price.toLocaleString('en-IN')})`,
                      })
                    }
                    className="w-full py-2 rounded-xl bg-orange-50 hover:bg-orange-600 text-orange-700 hover:text-white border border-orange-200 font-semibold text-xs transition cursor-pointer"
                  >
                    Reserve / Check Offer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* REPAIR LAB + CSC + BANKING SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Repair Lab */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold mb-4">
              <Wrench className="w-3.5 h-3.5" />
              Chip-Level Repairing Lab
            </div>
            <h3 className="text-xl font-bold">Microscope & SMD Hardware Lab</h3>
            <p className="text-xs text-slate-300 mt-1 mb-4">
              Trusted repair for Display/Folder, Motherboard ICs, Dead Phones, Water Damage & Software.
            </p>
            <ul className="space-y-2.5 text-sm">
              {repairServices.slice(0, 6).map((s) => (
                <li key={s.id} className="flex items-start gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                  <span className="text-xs leading-snug">{s.title}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            onClick={() => onOpenBooking({ mode: 'repair' })}
            className="mt-6 w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-sm transition cursor-pointer"
          >
            Book Repair Ticket Now
          </button>
        </div>

        {/* CSC */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-4">
              <FileCheck2 className="w-3.5 h-3.5" />
              Grahak Seva Kendra (CSC)
            </div>
            <h3 className="text-xl font-bold text-slate-900">ID Cards, Certificates & Photo Studio</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Fast & accurate online filing, urgent 5-min passport photos, Xerox & hot pouch lamination.
            </p>
            <ul className="space-y-2.5 text-sm">
              {cscServices.slice(0, 6).map((s) => (
                <li key={s.id} className="flex items-start gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span className="text-xs leading-snug">{s.title}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            onClick={() => onOpenBooking({ mode: 'csc' })}
            className="mt-6 w-full py-2.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white font-bold text-sm transition cursor-pointer"
          >
            Submit CSC Service Request
          </button>
        </div>

        {/* Banking & Airtel MNP */}
        <div className="bg-gradient-to-br from-emerald-950 to-teal-900 text-white rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-200 text-xs font-bold mb-4">
              <Landmark className="w-3.5 h-3.5" />
              Banking, AEPS & Airtel MNP Kendra
            </div>
            <h3 className="text-xl font-bold">Instant Cash, DMT & 5G SIM Port</h3>
            <p className="text-xs text-emerald-100/80 mt-1 mb-4">
              Aadhaar biometric cash withdrawal, Micro ATM, all-India Money Transfer & Airtel 5G Plus MNP.
            </p>
            <ul className="space-y-2.5 text-sm">
              {bankingServices.slice(0, 6).map((s) => (
                <li key={s.id} className="flex items-start gap-2 text-emerald-50">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs leading-snug">{s.title}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            onClick={() =>
              onOpenBooking({
                mode: 'inquiry',
                inquiry_type: 'Airtel MNP',
                subject: 'Airtel 5G MNP / Banking Service Inquiry',
              })
            }
            className="mt-6 w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-sm transition cursor-pointer"
          >
            Request MNP / Callback
          </button>
        </div>
      </section>

      {/* VISIT STORE BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xs">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-600 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              Visit Us in Nawa Bazar, Palamu
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">
              {settings.shop_name || 'Shree Ram Mobile Shop'} — Proprietor: {settings.proprietor || 'Anshu Gupta'}
            </h3>
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-orange-600" />
                {settings.address || 'Nawa Bazar, Palamu, Jharkhand – 822113'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" />
                {settings.opening_hours || 'Monday – Sunday | 9:00 AM – 9:00 PM'}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                <Phone className="w-4 h-4 text-indigo-600" />
                {settings.phone || '+91 9693963548'}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => onOpenBooking({ mode: 'inquiry', inquiry_type: 'General' })}
              className="px-5 py-3 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 transition cursor-pointer"
            >
              Send Message / Callback
            </button>
            <a
              href={`https://wa.me/${settings.whatsapp || '919693963548'}`}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition"
            >
              WhatsApp Shop
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
