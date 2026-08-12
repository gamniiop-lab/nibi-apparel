import { Megaphone } from 'lucide-react';

export default function AnnouncementBar({ text }: { text: string }) {
  return (
    <div className="bg-nibi-black text-white text-xs sm:text-sm overflow-hidden border-b border-white/10">
      <div className="flex items-center gap-2 py-2 px-4 animate-marquee whitespace-nowrap will-change-transform">
        <Megaphone className="h-3.5 w-3.5 flex-shrink-0 text-nibi-cyan" />
        <span className="font-medium">{text}</span>
        <Megaphone className="h-3.5 w-3.5 flex-shrink-0 text-nibi-cyan" />
        <span className="font-medium">{text}</span>
      </div>
    </div>
  );
}
