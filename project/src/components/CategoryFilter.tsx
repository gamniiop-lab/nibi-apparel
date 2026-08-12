import { Search } from 'lucide-react';
import type { Category } from '@/lib/supabase';

interface Props {
  categories: Category[];
  active: string;
  setActive: (v: string) => void;
  query: string;
  setQuery: (v: string) => void;
}

export default function CategoryFilter({ categories, active, setActive, query, setQuery }: Props) {
  const tabs = [{ id: 'all', name: 'সব প্রোডাক্ট' }, ...categories.map((c) => ({ id: c.id, name: c.name }))];

  return (
    <div className="sticky top-16 z-30 bg-white/90 backdrop-blur-md border-b border-black/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
          {tabs.map((tab) => {
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActive(tab.id)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-nibi-black text-white shadow-sm'
                    : 'bg-nibi-grey text-black/70 hover:bg-black/10'
                }`}
              >
                {tab.name}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="প্রোডাক্ট খুঁজুন..."
            className="w-full bg-nibi-grey border border-black/10 rounded-full pl-10 pr-4 py-2.5 text-sm outline-none focus:border-nibi-black focus:bg-white transition-colors"
          />
        </div>
      </div>
    </div>
  );
}
