import { useState, useMemo } from 'react';
import { Wrench, FileCheck2, Landmark, Search, Clock, IndianRupee, ArrowRight } from 'lucide-react';

export default function ServicesPage({ services, onOpenBooking }) {
  const [activePillar, setActivePillar] = useState('all');
  const [search, setSearch] = useState('');

  const pillars = [
    { id: 'all', label: 'All Services', icon: Search },
    { id: 'repair', label: 'Chip-Level Repairing Lab', icon: Wrench },
    { id: 'csc', label: 'Grahak Seva Kendra (CSC)', icon: FileCheck2 },
    { id: 'banking', label: 'Banking, AEPS & Airtel MNP', icon: Landmark },
  ];

  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (activePillar !== 'all' && s.pillar !== activePillar) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!`${s.title} ${s.description} ${s.category}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [services, activePillar, search]);

  const handleBookService = (service) => {
    if (service.pillar === 'repair') {
      onOpenBooking({ mode: 'repair', issue_type: service.title });
    } else if (service.pillar === 'csc') {
      onOpenBooking({
        mode: 'csc',
        service_category: service.category,
        service_name: service.title,
      });
    } else {
      onOpenBooking({
        mode: 'inquiry',
        inquiry_type: service.category.includes('MNP') ? 'Airtel MNP' : 'Banking / AEPS',
        subject: service.title,
      });
    }
  };

  const pillarBadge = (pillar) => {
    if (pillar === 'repair') return 'bg-orange-100 text-orange-800';
    if (pillar === 'csc') return 'bg-indigo-100 text-indigo-800';
    return 'bg-emerald-100 text-emerald-800';
  };

  const pillarLabel = (pillar) => {
    if (pillar === 'repair') return 'Repairing Lab';
    if (pillar === 'csc') return 'Grahak Seva Kendra';
    return 'Banking & Telecom';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-orange-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Chip-Level Lab • Digital Seva • Banking & Airtel MNP
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            All Repairing, CSC & Banking Services
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Micro-soldering motherboard repairs, Aadhaar/PAN/Certificates, 5-min Passport Photos,
            AEPS Biometric Cash Withdrawal, Micro ATM, DMT & Airtel 5G Plus MNP Kendra.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={() => onOpenBooking({ mode: 'repair' })}
            className="px-4 py-2.5 rounded-xl bg-orange-500 text-slate-950 font-bold text-sm hover:bg-orange-400 cursor-pointer"
          >
            Book Repair
          </button>
          <button
            onClick={() => onOpenBooking({ mode: 'csc' })}
            className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/20 text-white font-semibold text-sm hover:bg-white/25 cursor-pointer"
          >
            Apply CSC Form
          </button>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {pillars.map((p) => {
            const Icon = p.icon;
            const active = activePillar === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setActivePillar(p.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search AEPS, PAN, Display, MNP..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {/* Service Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:shadow-md transition"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${pillarBadge(s.pillar)}`}>
                  {pillarLabel(s.pillar)}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">{s.category}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 leading-snug">{s.title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.description}</p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                  {s.price_label}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5 text-orange-500" />
                  {s.turnaround}
                </span>
              </div>
              <button
                onClick={() => handleBookService(s)}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-xs font-bold transition cursor-pointer"
              >
                {s.pillar === 'repair'
                  ? 'Book Repair Ticket'
                  : s.pillar === 'csc'
                    ? 'Request CSC Service'
                    : 'Inquire / Visit Counter'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
