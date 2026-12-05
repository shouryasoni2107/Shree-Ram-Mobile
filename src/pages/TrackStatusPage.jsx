import { useState, useEffect } from 'react';
import { SearchCheck, Wrench, FileCheck2, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';

const REPAIR_STAGES = ['Pending', 'Diagnosing', 'Repairing', 'Ready', 'Delivered'];
const CSC_STAGES = ['Received', 'Processing', 'Ready for Pickup', 'Completed'];

export default function TrackStatusPage({ initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);

  const runSearch = async (q) => {
    const trimmed = String(q || '').trim();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.trackStatus(trimmed);
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      runSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-indigo-900 text-white flex items-center justify-center mx-auto shadow-md">
          <SearchCheck className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Track Your Repair Ticket or CSC Application
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Enter your Ticket / Reference Code (e.g. <span className="font-mono font-bold">SRM-R101</span> or{' '}
          <span className="font-mono font-bold">SRM-C201</span>) or your 10-digit mobile number to check live progress.
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm flex flex-col sm:flex-row gap-3"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter SRM-R101, SRM-C202, or 10-digit Phone Number..."
          className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-orange-600 text-white font-bold text-sm transition cursor-pointer disabled:opacity-60"
        >
          {loading ? 'Checking...' : 'Check Live Status'}
        </button>
      </form>

      {/* Quick Demo Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
        <span>Try sample codes:</span>
        {['SRM-R101', 'SRM-R102', 'SRM-C201', 'SRM-C202'].map((sample) => (
          <button
            key={sample}
            onClick={() => {
              setQuery(sample);
              runSearch(sample);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-200/70 hover:bg-orange-100 text-slate-800 font-mono font-semibold cursor-pointer"
          >
            {sample}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {results && (
        <div className="space-y-6">
          {results.repairs.length === 0 && results.cscRequests.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
              <p className="font-bold text-slate-900">No matching tickets or applications found</p>
              <p className="text-sm text-slate-500">
                Please double-check your code or call +91 9693963548 for assistance.
              </p>
            </div>
          )}

          {/* Repair Results */}
          {results.repairs.map((r) => {
            const currentIdx = REPAIR_STAGES.indexOf(r.status);
            return (
              <div key={r.ticket_code} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
                      <Wrench className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-extrabold text-lg text-slate-900">{r.ticket_code}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-800">
                          {r.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">
                        {r.device_brand} {r.device_model} • {r.issue_type}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p>Customer: <strong className="text-slate-800">{r.customer_name}</strong></p>
                    {r.estimated_cost !== null && (
                      <p className="text-sm font-bold text-emerald-700 mt-0.5">
                        Estimate: ₹{Number(r.estimated_cost).toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                {r.status !== 'Cancelled' && (
                  <div className="grid grid-cols-5 gap-2">
                    {REPAIR_STAGES.map((stage, idx) => {
                      const done = currentIdx >= idx;
                      return (
                        <div key={stage} className="text-center space-y-1.5">
                          <div
                            className={`h-2 rounded-full ${
                              done ? 'bg-orange-500' : 'bg-slate-200'
                            }`}
                          />
                          <p className={`text-[11px] font-semibold ${done ? 'text-slate-900' : 'text-slate-400'}`}>
                            {stage}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {r.admin_notes && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <span className="font-bold text-slate-900">Technician Note: </span>
                    {r.admin_notes}
                  </div>
                )}
              </div>
            );
          })}

          {/* CSC Results */}
          {results.cscRequests.map((c) => {
            const currentIdx = CSC_STAGES.indexOf(c.status);
            return (
              <div key={c.reference_code} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                      <FileCheck2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-extrabold text-lg text-slate-900">{c.reference_code}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                          {c.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">
                        {c.service_name} ({c.service_category})
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p>Applicant: <strong className="text-slate-800">{c.customer_name}</strong></p>
                    {c.fee !== null && (
                      <p className="text-sm font-bold text-emerald-700 mt-0.5">
                        Fee: ₹{Number(c.fee).toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                </div>

                {c.status !== 'Rejected' && (
                  <div className="grid grid-cols-4 gap-2">
                    {CSC_STAGES.map((stage, idx) => {
                      const done = currentIdx >= idx;
                      return (
                        <div key={stage} className="text-center space-y-1.5">
                          <div
                            className={`h-2 rounded-full ${
                              done ? 'bg-indigo-600' : 'bg-slate-200'
                            }`}
                          />
                          <p className={`text-[11px] font-semibold ${done ? 'text-slate-900' : 'text-slate-400'}`}>
                            {stage}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {c.admin_notes && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <span className="font-bold text-slate-900">CSC Desk Update: </span>
                    {c.admin_notes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
