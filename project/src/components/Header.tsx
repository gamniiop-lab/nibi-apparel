import { ShoppingCart, MessageCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { WHATSAPP_PRIMARY, waLink, bnDigits } from '@/lib/supabase';

export default function Header() {
  const { count, setOpen } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-black/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <a href="/" className="group flex items-center gap-2.5 select-none">
          <span className="relative inline-flex h-9 w-9 items-center justify-center bg-nibi-black text-white font-bold text-lg tracking-tight rounded-sm transition-transform group-hover:scale-105">
            N
            <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 bg-nibi-cyan rounded-full animate-pulse-cyan" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-xl font-bold tracking-[0.2em] text-nibi-black">NIBI</span>
            <span className="text-[10px] font-medium text-black/50 tracking-wider">নিবি</span>
          </span>
        </a>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={waLink(WHATSAPP_PRIMARY, 'আসসালামু আলাইকুম, আমি NIBI থেকে সহযোগিতা চাই।')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-medium px-3 sm:px-4 py-2 rounded-full transition-colors"
          >
            <MessageCircle className="h-4 w-4 flex-shrink-0" />
            <span className="hidden xs:inline sm:inline">সহযোগিতার জন্য হোয়াটসঅ্যাপ</span>
            <span className="xs:hidden sm:hidden">হোয়াটসঅ্যাপ</span>
          </a>

          <button
            onClick={() => setOpen(true)}
            aria-label="কার্ট"
            className="relative inline-flex items-center justify-center h-10 w-10 rounded-full hover:bg-nibi-grey transition-colors border border-black/10"
          >
            <ShoppingCart className="h-5 w-5 text-nibi-black" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-nibi-cyan text-nibi-black text-[10px] font-bold h-5 min-w-[20px] px-1 rounded-full flex items-center justify-center animate-scale-in">
                {bnDigits(count)}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
