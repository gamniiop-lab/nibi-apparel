import { ArrowDown, Sparkles } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-nibi-black text-white">
      {/* Background gradient layers */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-zinc-900 to-black" />
      <div className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_30%_20%,rgba(0,229,255,0.25),transparent_55%)]" />
      <div className="absolute inset-0 opacity-20 [background:radial-gradient(circle_at_80%_80%,rgba(0,229,255,0.18),transparent_50%)]" />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28 md:py-36 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-nibi-cyan/40 bg-nibi-cyan/10 px-4 py-1.5 mb-6 animate-fade-in">
          <Sparkles className="h-3.5 w-3.5 text-nibi-cyan" />
          <span className="text-xs sm:text-sm font-medium tracking-wide text-nibi-cyan">
            প্রিমিয়াম স্ট্রিটওয়্যার
          </span>
        </div>

        <h1 className="animate-fade-in text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight leading-none">
          NIBI
        </h1>
        <p className="animate-fade-in mt-4 text-xl sm:text-2xl md:text-3xl font-semibold text-white/90">
          প্রিমিয়াম ট্রেন্ডি কালেকশন
        </p>
        <p className="animate-fade-in mt-3 max-w-xl text-sm sm:text-base text-white/60 leading-relaxed">
          প্রিন্টেড শার্ট, পোলো টি-শার্ট ও ট্রাউজার — সরাসরি অর্ডার করুন, দ্রুত ডেলিভারি।
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 animate-fade-in">
          <a
            href="#products"
            className="group inline-flex items-center justify-center gap-2 bg-nibi-cyan text-nibi-black font-semibold px-6 py-3 rounded-full hover:bg-white transition-colors"
          >
            কালেকশন দেখুন
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
          </a>
          <a
            href="#products"
            className="inline-flex items-center justify-center border border-white/30 text-white font-medium px-6 py-3 rounded-full hover:bg-white/10 transition-colors"
          >
            সরাসরি অর্ডার করুন
          </a>
        </div>
      </div>
    </section>
  );
}
