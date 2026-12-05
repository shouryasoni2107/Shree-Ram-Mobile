import { useState, useEffect } from 'react';
import { X, Wrench, FileCheck2, MessageSquareText, CheckCircle2, Copy, ExternalLink } from 'lucide-react';
import { api } from '../lib/api';

const REPAIR_ISSUES = [
  'Display & Folder Replacement',
  'Chip-Level & Motherboard Repair',
  'Charging Jack / Pin Repair & Battery Replacement',
  'Speaker, Mic, Ringer & Network Signal Repair',
  'Water Damage Recovery & Ultrasonic Cleaning',
  'Software Flashing, Hang-on-Logo Fix & Unlocking',
  'Other Hardware / Software Issue',
];

const CSC_SERVICES = [
  'Aadhaar Card (Guidance / PVC Print)',
  'PAN Card (New / Correction / e-PAN)',
  'Voter ID / Ayushman Bharat Health Card',
  'Caste (Jati) / Domicile (Niwas) / Income (Aay) Certificate',
  'Birth / Death Certificate',
  'Driving Licence (LL & Permanent DL)',
  'Urgent Passport Photo / Xerox / Lamination',
  'Online Exam / Job / Scholarship Form Filling',
];

export default function BookingModal({ isOpen, config, settings, onClose, onNavigateTrack }) {
  const mode = config?.mode || 'repair';
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deviceBrand, setDeviceBrand] = useState('Vivo');
  const [deviceModel, setDeviceModel] = useState('');
  const [issueType, setIssueType] = useState(REPAIR_ISSUES[0]);
  const [issueDescription, setIssueDescription] = useState('');

  const [serviceCategory, setServiceCategory] = useState('Identity Cards');
  const [serviceName, setServiceName] = useState(CSC_SERVICES[0]);
  const [documentsNote, setDocumentsNote] = useState('');

  const [inquiryType, setInquiryType] = useState('Product Order');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setResult(null);
    setCopied(false);
    if (config?.issue_type) setIssueType(config.issue_type);
    if (config?.service_name) setServiceName(config.service_name);
    if (config?.service_category) setServiceCategory(config.service_category);
    if (config?.inquiry_type) setInquiryType(config.inquiry_type);
    if (config?.subject) setSubject(config.subject);
    if (config?.message) setMessage(config.message);
  }, [isOpen, config]);

  if (!isOpen) return null;

  const whatsappNum = settings?.whatsapp || '919693963548';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'repair') {
        const res = await api.createRepairBooking({
          customer_name: customerName,
          phone,
          device_brand: deviceBrand,
          device_model: deviceModel,
          issue_type: issueType,
          issue_description: issueDescription,
        });
        setResult({
          type: 'repair',
          code: res.booking.ticket_code,
          message: res.message,
          waText: `Namaste Shree Ram Mobile Shop! I booked a Repair Ticket (${res.booking.ticket_code}) for ${deviceBrand} ${deviceModel} (${issueType}). Name: ${customerName}, Phone: ${phone}.`,
        });
      } else if (mode === 'csc') {
        const res = await api.createCscRequest({
          customer_name: customerName,
          phone,
          service_category: serviceCategory,
          service_name: serviceName,
          documents_note: documentsNote,
        });
        setResult({
          type: 'csc',
          code: res.request.reference_code,
          message: res.message,
          waText: `Namaste Shree Ram Mobile Shop! I submitted a CSC Seva Request (${res.request.reference_code}) for ${serviceName}. Name: ${customerName}, Phone: ${phone}.`,
        });
      } else {
        const res = await api.createInquiry({
          customer_name: customerName,
          phone,
          inquiry_type: inquiryType,
          subject,
          message,
        });
        setResult({
          type: 'inquiry',
          code: `#INQ-${res.inquiry.id}`,
          message: res.message,
          waText: `Namaste Shree Ram Mobile Shop! Inquiry (${inquiryType}): ${subject}. ${message} — ${customerName} (${phone})`,
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = () => {
    if (!result?.code) return;
    navigator.clipboard?.writeText(result.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const titles = {
    repair: { title: 'Book Mobile Repairing Lab', sub: 'Chip-Level, Display, Battery & Software Repair', icon: Wrench, color: 'from-orange-600 to-amber-600' },
    csc: { title: 'Grahak Seva Kendra (CSC) Request', sub: 'Aadhaar, PAN, Certificates, Photo & Form Filling', icon: FileCheck2, color: 'from-indigo-700 to-blue-700' },
    inquiry: { title: 'Order / MNP / Banking Inquiry', sub: 'Reserve a Phone, Port to Airtel 5G, or Ask Anything', icon: MessageSquareText, color: 'from-emerald-600 to-teal-700' },
  };
  const headerInfo = titles[mode] || titles.repair;
  const HeaderIcon = headerInfo.icon;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className={`bg-gradient-to-r ${headerInfo.color} text-white px-6 py-4 flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/15">
              <HeaderIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">{headerInfo.title}</h3>
              <p className="text-xs text-white/85">{headerInfo.sub}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/20 transition cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {result ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-900">Request Confirmed!</h4>
                <p className="text-sm text-slate-600 mt-1">{result.message}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider">
                  Your Tracking / Reference Code
                </p>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <span className="text-2xl font-extrabold text-indigo-900 tracking-wide">
                    {result.code}
                  </span>
                  <button
                    onClick={copyCode}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                    title="Copy Code"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                {copied && <p className="text-xs text-emerald-600 font-medium mt-1">Copied to clipboard!</p>}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <a
                  href={`https://wa.me/${whatsappNum}?text=${encodeURIComponent(result.waText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition"
                >
                  Send on WhatsApp
                  <ExternalLink className="w-4 h-4" />
                </a>
                {result.type !== 'inquiry' && (
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateTrack(result.code);
                    }}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-900 text-white font-semibold text-sm hover:bg-indigo-800 transition cursor-pointer"
                  >
                    Track Live Status
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name *</label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rahul Kumar"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile / WhatsApp No. *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {mode === 'repair' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Brand *</label>
                      <select
                        value={deviceBrand}
                        onChange={(e) => setDeviceBrand(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        {['Vivo', 'Oppo', 'Redmi / Xiaomi', 'POCO', 'Realme', 'Samsung', 'Motorola', 'Tecno', 'Itel', 'iPhone', 'OnePlus', 'Nokia / Lava', 'Other'].map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Model Name *</label>
                      <input
                        required
                        value={deviceModel}
                        onChange={(e) => setDeviceModel(e.target.value)}
                        placeholder="e.g. Vivo V27 Pro, Redmi Note 13"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Repair Service Needed *</label>
                    <select
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      {REPAIR_ISSUES.map((i) => (
                        <option key={i} value={i}>{i}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Problem Details (Optional)</label>
                    <textarea
                      rows={3}
                      value={issueDescription}
                      onChange={(e) => setIssueDescription(e.target.value)}
                      placeholder="Describe what happened (e.g. dropped in water, screen black, charging slow)..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </>
              )}

              {mode === 'csc' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Service Category</label>
                      <select
                        value={serviceCategory}
                        onChange={(e) => setServiceCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Identity Cards">Identity Cards (Aadhaar/PAN/Voter/Ayushman)</option>
                        <option value="Government Certificates">Government Certificates (Jati/Niwas/Aay/DL)</option>
                        <option value="Print & Photo Studio">Print, Photo Studio & Online Forms</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Service Name *</label>
                      <select
                        value={serviceName}
                        onChange={(e) => setServiceName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {CSC_SERVICES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Documents Ready / Notes</label>
                    <textarea
                      rows={3}
                      value={documentsNote}
                      onChange={(e) => setDocumentsNote(e.target.value)}
                      placeholder="e.g. Have Aadhaar Card & 2 photos, will visit at 4 PM today..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </>
              )}

              {mode === 'inquiry' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Inquiry Type</label>
                    <select
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Product Order">Product Availability / Reserve Phone</option>
                      <option value="Airtel MNP">Airtel 5G MNP (Port SIM) / New SIM</option>
                      <option value="Banking / AEPS">AEPS Cash / DMT / Micro ATM / Bills</option>
                      <option value="General">General Inquiry</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Subject / Model Name</label>
                    <input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Vivo T4x 5G or Port Jio to Airtel"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Message / Details</label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your question or preferred visit time..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 transition disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit & Get Confirmation'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
