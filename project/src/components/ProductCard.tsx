import { ShoppingBag } from 'lucide-react';
import type { Product, Category } from '@/lib/supabase';
import { formatTaka, productImage } from '@/lib/supabase';

interface Props {
  product: Product;
  categories: Category[];
  onOrder: (product: Product) => void;
}

export default function ProductCard({ product, categories, onOrder }: Props) {
  const hasDiscount = product.discount_price != null && product.discount_price > 0;
  const img = productImage(product);
  const cat = categories.find((c) => c.id === product.category_id);

  return (
    <div className="group relative bg-white rounded-2xl border border-black/10 overflow-hidden hover:border-nibi-black/30 transition-all hover:shadow-xl hover:shadow-black/5 flex flex-col">
      {/* Image */}
      <button
        onClick={() => onOrder(product)}
        className="relative aspect-[3/4] overflow-hidden bg-nibi-grey block"
      >
        {img ? (
          <img
            src={img}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-black/20">
            <ShoppingBag className="h-10 w-10" />
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.discount_tag && product.discount_tag.trim() && (
            <span className="bg-nibi-cyan text-nibi-black text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
              {product.discount_tag.trim()}
            </span>
          )}
          {!product.is_in_stock && (
            <span className="bg-black/80 text-white text-[11px] font-medium px-2.5 py-1 rounded-full">
              স্টক নেই
            </span>
          )}
        </div>
      </button>

      {/* Content */}
      <div className="p-3 sm:p-4 flex flex-col flex-1">
        {cat && (
          <span className="text-[11px] text-black/40 font-medium tracking-wider">{cat.name}</span>
        )}
        <h3 className="mt-0.5 font-semibold text-sm sm:text-base text-nibi-black leading-snug line-clamp-2">
          {product.title}
        </h3>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base sm:text-lg font-bold text-nibi-black">{formatTaka(product.price)}</span>
          {hasDiscount && (
            <span className="text-xs sm:text-sm text-black/40 line-through">
              {formatTaka(product.discount_price!)}
            </span>
          )}
        </div>

        <div className="mt-2 flex flex-wrap gap-1">
          {product.sizes_available.slice(0, 4).map((s) => (
            <span
              key={s}
              className="text-[10px] font-medium border border-black/15 rounded px-1.5 py-0.5 text-black/60"
            >
              {s}
            </span>
          ))}
        </div>

        {/* Premium pill-shaped order button — single line, no wrapping */}
        <button
          onClick={() => onOrder(product)}
          disabled={!product.is_in_stock}
          className="mt-auto pt-3 w-full"
        >
          <span className="w-full inline-flex items-center justify-center gap-1 whitespace-nowrap bg-nibi-black text-white text-xs sm:text-sm font-semibold px-3 py-2.5 rounded-full hover:bg-nibi-cyan hover:text-nibi-black transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm hover:shadow-md">
            <ShoppingBag className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="sm:hidden">অর্ডার করুন</span>
            <span className="hidden sm:inline">সরাসরি অর্ডার করুন</span>
          </span>
        </button>
      </div>
    </div>
  );
}
