import { useEffect, useMemo, useState } from 'react';
import { Loader2, PackageOpen } from 'lucide-react';
import {
  supabase,
  type Product,
  type Settings,
  type Category,
} from '@/lib/supabase';
import AnnouncementBar from '@/components/AnnouncementBar';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import CategoryFilter from '@/components/CategoryFilter';
import ProductCard from '@/components/ProductCard';
import ProductModal from '@/components/ProductModal';
import CartDrawer from '@/components/CartDrawer';
import Footer from '@/components/Footer';

export default function Storefront() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const [{ data: pds }, { data: cats }, { data: sts }] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('created_at', { ascending: true }),
        supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
      ]);
      if (cancelled) return;
      setProducts((pds as Product[]) ?? []);
      setCategories((cats as Category[]) ?? []);
      setSettings((sts as Settings) ?? null);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const catOk = active === 'all' || p.category_id === active;
      const qOk = !query.trim() || p.title.toLowerCase().includes(query.trim().toLowerCase());
      return catOk && qOk;
    });
  }, [products, active, query]);

  const activeCategory = categories.find((c) => c.id === active);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <AnnouncementBar
        text={
          settings?.notice_text ??
          'আমাদের সরাসরি শোরুম: ভালুকা বাস স্ট্যান্ড (প্রতি শুক্রবার বিকেল ৩টা থেকে রাত ১০টা)'
        }
      />
      <Header />
      <Hero />
      <CategoryFilter
        categories={categories}
        active={active}
        setActive={setActive}
        query={query}
        setQuery={setQuery}
      />

      <main id="products" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-xl sm:text-2xl font-bold text-nibi-black">
            {active === 'all' ? 'সব প্রোডাক্ট' : activeCategory?.name ?? 'কালেকশন'}
          </h2>
          <span className="text-sm text-black/40">{filtered.length} টি প্রোডাক্ট</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-black/40">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-black/40">
            <PackageOpen className="h-12 w-12 mb-3" />
            <p className="font-medium">কোনো প্রোডাক্ট পাওয়া যায়নি।</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} categories={categories} onOrder={setSelected} />
            ))}
          </div>
        )}
      </main>

      <Footer social={settings?.social_links_json ?? null} />
      <ProductModal product={selected} settings={settings} onClose={() => setSelected(null)} />
      <CartDrawer settings={settings} />
    </div>
  );
}
