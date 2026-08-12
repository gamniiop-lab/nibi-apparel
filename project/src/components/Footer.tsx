import { MapPin, MessageCircle, Phone, ShieldCheck, Truck, Instagram, Facebook, Youtube } from 'lucide-react';
import type { SocialLinks } from '@/lib/supabase';
import { WHATSAPP_PRIMARY, WHATSAPP_SECONDARY, waLink } from '@/lib/supabase';

/** TikTok icon — not in lucide-react, so a small inline SVG. */
function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.73 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
    </svg>
  );
}

const SOCIAL_FIELDS: { key: keyof SocialLinks; label: string; Icon: typeof Instagram }[] = [
  { key: 'tiktok', label: 'TikTok', Icon: TikTokIcon },
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
];

export default function Footer({ social }: { social: SocialLinks | null }) {
  const links = social ?? { tiktok: '', facebook: '', youtube: '', instagram: '' };
  const activeLinks = SOCIAL_FIELDS.filter((f) => links[f.key]?.trim());

  return (
    <footer className="bg-nibi-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center bg-white text-nibi-black font-bold text-xl rounded-sm">
                N
              </span>
              <div className="flex flex-col leading-none">
                <span className="text-2xl font-bold tracking-[0.2em]">NIBI</span>
                <span className="text-xs text-white/50 tracking-wider">নিবি</span>
              </div>
            </div>
            <p className="mt-4 text-sm text-white/60 max-w-sm leading-relaxed">
              প্রিমিয়াম ট্রেন্ডি কালেকশন — প্রিন্টেড শার্ট, পোলো টি-শার্ট ও ট্রাউজার। সরাসরি অর্ডার করুন, দ্রুত ডেলিভারি।
            </p>
            {activeLinks.length > 0 && (
              <div className="mt-5 flex gap-2">
                {activeLinks.map(({ key, label, Icon }) => (
                  <a
                    key={key}
                    href={links[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="h-9 w-9 rounded-full border border-white/15 flex items-center justify-center hover:bg-nibi-cyan hover:text-nibi-black hover:border-nibi-cyan transition-colors"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-white/80">যোগাযোগ</h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={waLink(WHATSAPP_PRIMARY, 'NIBI সহযোগিতা')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-white/70 hover:text-nibi-cyan transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-nibi-cyan flex-shrink-0" />
                  {WHATSAPP_PRIMARY}
                </a>
              </li>
              <li>
                <a
                  href={waLink(WHATSAPP_SECONDARY, 'NIBI সহযোগিতা')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-white/70 hover:text-nibi-cyan transition-colors"
                >
                  <Phone className="h-4 w-4 text-nibi-cyan flex-shrink-0" />
                  {WHATSAPP_SECONDARY}
                </a>
              </li>
              <li className="flex items-start gap-2 text-white/70">
                <MapPin className="h-4 w-4 text-nibi-cyan flex-shrink-0 mt-0.5" />
                <span>ভালুকা বাস স্ট্যান্ড (প্রতি শুক্রবার, বিকেল ৩টা–রাত ১০টা)</span>
              </li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-white/80">তথ্য</h4>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-nibi-cyan flex-shrink-0" />
                <span>দ্রুত ডেলিভারি</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-nibi-cyan flex-shrink-0" />
                <span>অগ্রিম পেমেন্ট নীতি</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} NIBI (নিবি) — সর্বস্বত্ব সংরক্ষিত।
          </p>
        </div>
      </div>
    </footer>
  );
}
