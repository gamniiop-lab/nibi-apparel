import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase env vars missing');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

export const DEFAULT_ADMIN_PASSWORD = '@@@@';

export const WHATSAPP_PRIMARY = '01624849803';
export const WHATSAPP_SECONDARY = '01896212873';

export interface Category {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  discount_price: number | null;
  discount_tag: string | null;
  category: string;
  category_id: string | null;
  images: string[];
  image_url: string | null;
  sizes_available: string[];
  is_in_stock: boolean;
  created_at: string;
}

export interface OrderRow {
  id: string;
  customer_name: string;
  whatsapp_number: string;
  full_address: string;
  selected_size: string;
  product_id: string | null;
  status: OrderStatus;
  advance_payment_trx_id: string | null;
  payment_sender_number: string | null;
  transaction_id: string | null;
  created_at: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled';

export interface SocialLinks {
  tiktok: string;
  facebook: string;
  youtube: string;
  instagram: string;
}

export interface Settings {
  id: number;
  notice_text: string;
  bkash_number: string;
  nagad_number: string;
  admin_password: string;
  social_links_json: SocialLinks;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'নতুন',
  confirmed: 'নিশ্চিত',
  delivered: 'ডেলিভার্ড',
  cancelled: 'বাতিল',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 border-amber-300',
  confirmed: 'bg-blue-100 text-blue-800 border-blue-300',
  delivered: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  cancelled: 'bg-red-100 text-red-800 border-red-300',
};

export function formatTaka(n: number): string {
  return `৳${new Intl.NumberFormat('bn-BD').format(n)}`;
}

export function effectivePrice(p: Pick<Product, 'price'>): number {
  return p.price;
}

export function productImage(p: Pick<Product, 'images' | 'image_url'>): string {
  if (p.image_url) return p.image_url;
  if (p.images && p.images.length > 0) return p.images[0];
  return '';
}

export function productImages(p: Pick<Product, 'images' | 'image_url'>): string[] {
  if (p.images && p.images.length > 0) return p.images;
  if (p.image_url) return [p.image_url];
  return [];
}

export function bnDigits(s: string | number): string {
  const map = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(s).replace(/[0-9]/g, (d) => map[Number(d)]);
}

export function waLink(phone: string, text: string): string {
  const clean = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

export function formatDateBn(iso: string): string {
  try {
    const d = new Date(iso);
    const months = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্ট', 'অক্টো', 'নভে', 'ডিসে'];
    return `${bnDigits(d.getDate())} ${months[d.getMonth()]} ${bnDigits(d.getFullYear())}, ${bnDigits(
      d.getHours().toString().padStart(2, '0')
    )}:${bnDigits(d.getMinutes().toString().padStart(2, '0'))}`;
  } catch {
    return iso;
  }
}

/** Strict BD phone: must start with "01" and be exactly 11 digits. */
export function isValidBdPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('01');
}

export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    || `cat-${Date.now()}`;
}

/** Upload a product image file to Supabase Storage and return its public URL. */
export async function uploadProductImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext}`;
  const filePath = `products/${fileName}`;
  const { error } = await supabase.storage
    .from('product-images')
    .upload(filePath, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
  return data.publicUrl;
}
