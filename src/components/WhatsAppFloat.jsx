import { MessageCircle, Phone } from 'lucide-react';

export default function WhatsAppFloat({ settings }) {
  const whatsapp = settings?.whatsapp || '919693963548';
  const phone = (settings?.phone || '+919693963548').replace(/\s+/g, '');

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5">
      <a
        href={`tel:${phone}`}
        className="w-12 h-12 rounded-full bg-indigo-900 text-white shadow-lg hover:bg-indigo-800 hover:scale-105 transition flex items-center justify-center"
        title="Call Shree Ram Mobile Shop"
      >
        <Phone className="w-5 h-5" />
      </a>
      <a
        href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
          'Namaste Shree Ram Mobile Shop! I want to inquire about a phone / repair / CSC service.'
        )}`}
        target="_blank"
        rel="noreferrer"
        className="w-12 h-12 rounded-full bg-emerald-500 text-white shadow-lg hover:bg-emerald-600 hover:scale-105 transition flex items-center justify-center"
        title="WhatsApp Chat (+91 9693963548)"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
}
