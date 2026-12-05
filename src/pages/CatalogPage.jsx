import { useState, useEffect, useMemo } from 'react';
import { Search, Smartphone, Headphones, BatteryCharging, Filter, MessageCircle, Check } from 'lucide-react';
import { api } from '../lib/api';

export default function CatalogPage({ settings, onOpenBooking }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [brand, setBrand] = useState('all');
  const [subcategory, setSubcategory] = useState('all');
  const [search, setSearch] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProducts()
      .then((res) => {
        if (active) setProducts(res.items || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const availableBrands = useMemo(() => {
    const filtered = category === 'all' ? products : products.filter((p) => p.category === category);
    return ['all', ...Array.from(new Set(filtered.map((p) => p.brand))).sort()];
  }, [products, category]);

  const availableSubcategories = useMemo(() => {
    const filtered = category === 'all' ? products : products.filter((p) => p.category === category);
    return ['all', ...Array.from(new Set(filtered.map((p) => p.subcategory))).sort()];
  }, [products, category]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (brand !== 'all' && p.brand !== brand) return false;
      if (subcategory !== 'all' && p.subcategory !== subcategory) return false;
      if (inStockOnly && p.stock_status === 'Out of Stock') return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${p.name} ${p.brand} ${p.subcategory} ${p.specs}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, category, brand, subcategory, inStockOnly, search]);

  const categoryTabs = [
    { id: 'all', label: 'All Products', icon: Filter },
    { id: 'smartphone', label: '5G & 4G Smartphones', icon: Smartphone },
    { id: 'keypad', label: 'Keypad Feature Phones', icon: BatteryCharging },
    { id: 'accessory', label: 'Accessories & Gadgets', icon: Headphones },
  ];

  const handleCategoryChange = (id) => {
    setCategory(id);
    setBrand('all');
    setSubcategory('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
            Shree Ram Mobile Store • Nawa Bazar, Palamu
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Smartphones, Keypad Phones & Mobile Accessories
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Vivo, Oppo, Redmi, POCO, Realme, Tecno, Itel, Motorola, Nokia, Lava & Micromax +
            120W Super Chargers, Tempered/UV Glass, Cases, TWS Earbuds & Gaming Coolers.
          </p>
        </div>
        <button
          onClick={() =>
            onOpenBooking({
              mode: 'inquiry',
              inquiry_type: 'Product Order',
              subject: 'Looking for a specific phone / accessory model',
            })
          }
          className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-sm shrink-0 transition cursor-pointer"
        >
          Request Specific Model
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {categoryTabs.map((tab) => {
          const Icon = tab.icon;
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleCategoryChange(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Vivo V50, Redmi Note 13, 120W charger, UV glass..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            {availableBrands.map((b) => (
              <option key={b} value={b}>
                {b === 'all' ? 'All Brands' : b}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            {availableSubcategories.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? 'All Types' : s}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2 flex items-center justify-end">
          <button
            onClick={() => setInStockOnly((v) => !v)}
            className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              inStockOnly
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            In Stock Only
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          Showing <strong>{filteredProducts.length}</strong> items
        </span>
        {(brand !== 'all' || subcategory !== 'all' || search || category !== 'all') && (
          <button
            onClick={() => {
              setCategory('all');
              setBrand('all');
              setSubcategory('all');
              setSearch('');
              setInStockOnly(false);
            }}
            className="text-xs font-bold text-orange-600 hover:underline cursor-pointer"
          >
            Reset All Filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, idx) => (
            <div key={idx} className="h-60 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <p className="text-lg font-bold text-slate-900">No matching products found</p>
          <p className="text-sm text-slate-500">
            Try clearing filters or ask Anshu Gupta directly — we stock & source all major phone models!
          </p>
          <button
            onClick={() =>
              onOpenBooking({
                mode: 'inquiry',
                inquiry_type: 'Product Order',
                subject: search || 'Custom Model Request',
              })
            }
            className="px-4 py-2 rounded-xl bg-orange-600 text-white text-sm font-semibold cursor-pointer"
          >
            Ask Availability on Shop Desk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((item) => {
            const discount =
              item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;
            const stockColor =
              item.stock_status === 'In Stock'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : item.stock_status === 'Low Stock'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-red-50 text-red-700 border-red-200';
            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between hover:shadow-md hover:border-orange-200 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {item.brand}
                    </span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${stockColor}`}>
                      {item.stock_status}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900 text-base leading-snug">{item.name}</h3>
                  </div>
                  <p className="text-xs text-indigo-600 font-semibold mt-1">{item.subcategory}</p>
                  {item.badge && (
                    <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-orange-100 text-orange-800">
                      {item.badge}
                    </span>
                  )}
                  <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">{item.specs}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xl font-extrabold text-slate-900">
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

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() =>
                        onOpenBooking({
                          mode: 'inquiry',
                          inquiry_type: 'Product Order',
                          subject: `Reserve / Inquire: ${item.name} (₹${item.price.toLocaleString('en-IN')})`,
                        })
                      }
                      className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Book / Inquire
                    </button>
                    <a
                      href={`https://wa.me/${settings.whatsapp || '919693963548'}?text=${encodeURIComponent(
                        `Namaste Shree Ram Mobile Shop! Is ${item.name} (₹${item.price}) available right now?`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 text-xs font-semibold transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
