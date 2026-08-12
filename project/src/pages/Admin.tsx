import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Lock,
  LogOut,
  Package,
  ShoppingBag,
  Settings as SettingsIcon,
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
  Search,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Upload,
  Tag,
  Share2,
  KeyRound,
  Image as ImageIcon,
  Phone,
  Hash,
} from 'lucide-react';
import {
  supabase,
  DEFAULT_ADMIN_PASSWORD,
  type Product,
  type OrderRow,
  type OrderStatus,
  type Settings,
  type Category,
  type SocialLinks,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
  formatTaka,
  effectivePrice,
  productImage,
  formatDateBn,
  uploadProductImage,
  slugify,
  isValidBdPhone,
} from '@/lib/supabase';

type Tab = 'orders' | 'products' | 'categories' | 'settings';

export default function Admin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('nibi_admin') === '1');
  const [pw, setPw] = useState('');
  const [pwError, setPwError] = useState(false);
  const [tab, setTab] = useState<Tab>('orders');
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    if (!authed) return;
    (async () => {
      const { data } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
      if (data) setSettings(data as Settings);
    })();
  }, [authed]);

  const login = (e: React.FormEvent) => {
    e.preventDefault();
    const currentPw = settings?.admin_password ?? DEFAULT_ADMIN_PASSWORD;
    if (pw === currentPw) {
      sessionStorage.setItem('nibi_admin', '1');
      setAuthed(true);
    } else {
      setPwError(true);
    }
  };

  const logout = () => {
    sessionStorage.removeItem('nibi_admin');
    setAuthed(false);
    setPw('');
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-nibi-black flex items-center justify-center p-4">
        <div className="absolute inset-0 [background:radial-gradient(circle_at_50%_30%,rgba(0,229,255,0.12),transparent_60%)]" />
        <form
          onSubmit={login}
          className="relative bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl animate-scale-in"
        >
          <div className="flex flex-col items-center text-center mb-6">
            <div className="h-14 w-14 rounded-2xl bg-nibi-black flex items-center justify-center mb-3">
              <Lock className="h-7 w-7 text-nibi-cyan" />
            </div>
            <h1 className="text-xl font-bold text-nibi-black">অ্যাডমিন প্যানেল</h1>
            <p className="text-sm text-black/50 mt-1">NIBI (নিবি)</p>
          </div>
          <label className="text-sm font-medium text-nibi-black">পাসওয়ার্ড</label>
          <input
            type="password"
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setPwError(false);
            }}
            autoFocus
            placeholder="পাসওয়ার্ড দিন"
            className="mt-1.5 w-full bg-nibi-grey border border-black/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-nibi-black focus:bg-white transition-colors"
          />
          {pwError && <p className="mt-2 text-sm text-red-600">ভুল পাসওয়ার্ড।</p>}
          <button
            type="submit"
            className="mt-4 w-full bg-nibi-black text-white font-semibold py-3 rounded-xl hover:bg-nibi-cyan hover:text-nibi-black transition-colors"
          >
            প্রবেশ করুন
          </button>
          <a href="/" className="mt-4 block text-center text-xs text-black/40 hover:text-nibi-black">
            ← ওয়েবসাইটে ফিরুন
          </a>
        </form>
      </div>
    );
  }

  const TABS: { id: Tab; label: string; icon: typeof ShoppingBag }[] = [
    { id: 'orders', label: 'অর্ডার তালিকা', icon: ShoppingBag },
    { id: 'products', label: 'প্রোডাক্ট', icon: Package },
    { id: 'categories', label: 'ক্যাটাগরি', icon: Tag },
    { id: 'settings', label: 'সেটআপ', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-nibi-grey flex flex-col">
      <div className="bg-nibi-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center bg-white text-nibi-black font-bold rounded-sm">
              N
            </span>
            <span className="font-bold tracking-wide">NIBI অ্যাডমিন</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/"
              className="text-xs text-white/60 hover:text-white px-3 py-1.5 rounded-full border border-white/15"
            >
              ওয়েবসাইট
            </a>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              লগ আউট
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6">
        <div className="flex gap-1 py-3 overflow-x-auto no-scrollbar">
          {TABS.map((t) => {
            const isActive = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-nibi-black text-white'
                    : 'bg-white text-black/70 hover:bg-black/5 border border-black/10'
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 pb-10">
        {tab === 'orders' && <OrdersTab />}
        {tab === 'products' && <ProductsTab />}
        {tab === 'categories' && <CategoriesTab />}
        {tab === 'settings' && (
          <SettingsTab settings={settings} onSaved={(s) => setSettings(s)} />
        )}
      </div>
    </div>
  );
}

/* ---------------- Orders ---------------- */

function OrdersTab() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: ords }, { data: pds }] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('products').select('*'),
    ]);
    setOrders((ords as OrderRow[]) ?? []);
    const map: Record<string, Product> = {};
    (pds as Product[])?.forEach((p) => (map[p.id] = p));
    setProducts(map);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    await supabase.from('orders').update({ status }).eq('id', id);
  };

  const deleteOrder = async (id: string) => {
    if (!confirm('অর্ডারটি মুছে ফেলতে চান?')) return;
    setOrders((prev) => prev.filter((o) => o.id !== id));
    await supabase.from('orders').delete().eq('id', id);
  };

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    confirmed: orders.filter((o) => o.status === 'confirmed').length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
  };

  const filtered = orders.filter((o) => {
    const sOk = filter === 'all' || o.status === filter;
    const qOk =
      !q.trim() ||
      o.customer_name.toLowerCase().includes(q.toLowerCase()) ||
      o.whatsapp_number.includes(q);
    return sOk && qOk;
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'মোট', val: stats.total, icon: ShoppingBag, color: 'text-black' },
          { label: 'নতুন', val: stats.pending, icon: Clock, color: 'text-amber-600' },
          { label: 'নিশ্চিত', val: stats.confirmed, icon: CheckCircle2, color: 'text-blue-600' },
          { label: 'ডেলিভার্ড', val: stats.delivered, icon: TrendingUp, color: 'text-emerald-600' },
          { label: 'বাতিল', val: stats.cancelled, icon: XCircle, color: 'text-red-600' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-black/10 p-4">
            <div className="flex items-center justify-between">
              <s.icon className={`h-5 w-5 ${s.color}`} />
              <span className="text-2xl font-bold">{s.val}</span>
            </div>
            <p className="mt-1 text-xs text-black/50 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {(['all', 'pending', 'confirmed', 'delivered', 'cancelled'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                filter === s
                  ? 'bg-nibi-black text-white'
                  : 'bg-white border border-black/10 text-black/60 hover:bg-black/5'
              }`}
            >
              {s === 'all' ? 'সব' : ORDER_STATUS_LABELS[s]}
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="নাম বা নম্বর দিয়ে খুঁজুন..."
            className="w-full bg-white border border-black/10 rounded-full pl-9 pr-4 py-2 text-sm outline-none focus:border-nibi-black"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-black/40">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-black/10 py-16 text-center text-black/40">
          <ShoppingBag className="h-10 w-10 mx-auto mb-2" />
          <p className="font-medium">কোনো অর্ডার নেই।</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => {
            const p = o.product_id ? products[o.product_id] : null;
            return (
              <div key={o.id} className="bg-white rounded-2xl border border-black/10 p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex gap-3 flex-1 min-w-0">
                    <div className="h-16 w-14 rounded-lg overflow-hidden bg-nibi-grey flex-shrink-0">
                      {p && productImage(p) && (
                        <img src={productImage(p)} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-nibi-black truncate">{o.customer_name}</h4>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${ORDER_STATUS_COLORS[o.status]}`}
                        >
                          {ORDER_STATUS_LABELS[o.status]}
                        </span>
                      </div>
                      <p className="text-sm text-black/60 mt-0.5">
                        {p?.title ?? 'প্রোডাক্ট মুছে ফেলা হয়েছে'} · সাইজ {o.selected_size}
                        {p && ` · ${formatTaka(effectivePrice(p))}`}
                      </p>
                      <p className="text-xs text-black/50 mt-1">
                        📞 {o.whatsapp_number} · 🕐 {formatDateBn(o.created_at)}
                      </p>
                      <p className="text-xs text-black/60 mt-1 line-clamp-1">📍 {o.full_address}</p>
                      {(o.payment_sender_number || o.transaction_id) && (
                        <div className="mt-1.5 flex flex-wrap gap-2 text-[11px]">
                          {o.payment_sender_number && (
                            <span className="inline-flex items-center gap-1 bg-pink-50 text-pink-700 rounded-full px-2 py-0.5">
                              <Phone className="h-3 w-3" />
                              পাঠিয়েছে: {o.payment_sender_number}
                            </span>
                          )}
                          {o.transaction_id && (
                            <span className="inline-flex items-center gap-1 bg-cyan-50 text-cyan-700 rounded-full px-2 py-0.5">
                              <Hash className="h-3 w-3" />
                              TrxID: {o.transaction_id}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o.id, e.target.value as OrderStatus)}
                      className="bg-nibi-grey border border-black/10 rounded-lg px-3 py-2 text-sm font-medium outline-none focus:border-nibi-black"
                    >
                      {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((s) => (
                        <option key={s} value={s}>
                          {ORDER_STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => deleteOrder(o.id)}
                      className="h-9 w-9 rounded-lg border border-black/10 text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors"
                      aria-label="মুছুন"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------- Products ---------------- */

function ProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: pds }, { data: cats }] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('created_at', { ascending: true }),
    ]);
    setProducts((pds as Product[]) ?? []);
    setCategories((cats as Category[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const deleteProduct = async (id: string) => {
    if (!confirm('প্রোডাক্টটি মুছে ফেলতে চান?')) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
    await supabase.from('products').delete().eq('id', id);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg">প্রোডাক্ট তালিকা ({products.length})</h3>
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 bg-nibi-black text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-nibi-cyan hover:text-nibi-black transition-colors"
        >
          <Plus className="h-4 w-4" />
          নতুন প্রোডাক্ট
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-black/40">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-black/10 py-16 text-center text-black/40">
          <Package className="h-10 w-10 mx-auto mb-2" />
          <p className="font-medium">কোনো প্রোডাক্ট নেই।</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {products.map((p) => {
            const cat = categories.find((c) => c.id === p.category_id);
            return (
              <div key={p.id} className="bg-white rounded-2xl border border-black/10 overflow-hidden flex">
                <div className="h-24 w-20 bg-nibi-grey flex-shrink-0">
                  {productImage(p) && (
                    <img src={productImage(p)} alt={p.title} className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="p-3 flex-1 min-w-0">
                  {cat && <span className="text-[10px] text-black/40 font-medium">{cat.name}</span>}
                  <h4 className="font-semibold text-sm truncate">{p.title}</h4>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="font-bold text-sm">{formatTaka(effectivePrice(p))}</span>
                    {p.discount_price != null && p.discount_price > 0 && (
                      <span className="text-xs text-black/40 line-through">{formatTaka(p.price)}</span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] mt-1 inline-block px-2 py-0.5 rounded-full ${
                      p.is_in_stock ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {p.is_in_stock ? 'স্টকে আছে' : 'স্টকে নেই'}
                  </span>
                  <div className="mt-2 flex gap-1.5">
                    <button
                      onClick={() => {
                        setEditing(p);
                        setShowForm(true);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium border border-black/10 rounded-full px-2.5 py-1 hover:bg-black/5"
                    >
                      <Pencil className="h-3 w-3" /> এডিট
                    </button>
                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium border border-black/10 rounded-full px-2.5 py-1 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" /> মুছুন
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <ProductForm
          product={editing}
          categories={categories}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
    </div>
  );
}

interface ProductFormState {
  title: string;
  price: number;
  discount_price: number | null;
  discount_tag: string;
  category_id: string;
  images: string[];
  sizes_available: string[];
  is_in_stock: boolean;
}

function ProductForm({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<ProductFormState>(() => {
    const existingImages = product
      ? product.images?.length
        ? product.images
        : product.image_url
          ? [product.image_url]
          : []
      : [];
    return product
      ? {
          title: product.title,
          price: product.price,
          discount_price: product.discount_price,
          discount_tag: product.discount_tag ?? '',
          category_id: product.category_id ?? categories[0]?.id ?? '',
          images: existingImages,
          sizes_available: product.sizes_available,
          is_in_stock: product.is_in_stock,
        }
      : {
          title: '',
          price: 0,
          discount_price: null,
          discount_tag: '',
          category_id: categories[0]?.id ?? '',
          images: [],
          sizes_available: ['M', 'L', 'XL'],
          is_in_stock: true,
        };
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (files: FileList) => {
    setUploading(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadProductImage(file);
        urls.push(url);
      }
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
    } catch {
      setError('ছবি আপলোডে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    }
    setUploading(false);
  };

  const removeImage = (idx: number) => {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    setForm((f) => {
      const arr = [...f.images];
      const ni = idx + dir;
      if (ni < 0 || ni >= arr.length) return f;
      [arr[idx], arr[ni]] = [arr[ni], arr[idx]];
      return { ...f, images: arr };
    });
  };

  const save = async () => {
    setError(null);
    if (!form.title.trim()) {
      setError('প্রোডাক্টের নাম দিন।');
      return;
    }
    if (form.price <= 0) {
      setError('সঠিক মূল্য দিন।');
      return;
    }
    if (form.images.length === 0) {
      setError('অন্তত একটি ছবি আপলোড করুন।');
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      price: form.price,
      discount_price: form.discount_price && form.discount_price > 0 ? form.discount_price : null,
      discount_tag: form.discount_tag.trim() || null,
      category_id: form.category_id || null,
      image_url: form.images[0],
      images: form.images,
      sizes_available: form.sizes_available.length ? form.sizes_available : ['M', 'L', 'XL'],
      is_in_stock: form.is_in_stock,
    };
    const { error: dbError } = product
      ? await supabase.from('products').update(payload).eq('id', product.id)
      : await supabase.from('products').insert(payload);
    setSaving(false);
    if (dbError) {
      setError('সংরক্ষণে সমস্যা হয়েছে।');
      return;
    }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl max-h-[92vh] overflow-y-auto animate-slide-up sm:animate-scale-in p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">{product ? 'প্রোডাক্ট এডিট' : 'নতুন প্রোডাক্ট'}</h3>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-full hover:bg-nibi-grey flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          <Field label="প্রোডাক্টের নাম">
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputCls}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="বিক্রয় মূল্য (আসল দাম)">
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className={inputCls}
              />
            </Field>
            <Field label="পূর্বের মূল্য (কাটা দাম - ঐচ্ছিক)">
              <input
                type="number"
                value={form.discount_price ?? ''}
                onChange={(e) =>
                  setForm({ ...form, discount_price: e.target.value ? Number(e.target.value) : null })
                }
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="ডিসকাউন্ট ব্যাজ টেক্সট (যেমন: -১০%)">
            <input
              value={form.discount_tag}
              onChange={(e) => setForm({ ...form, discount_tag: e.target.value })}
              placeholder='যেমন: -১০%, বিশেষ অফার, ২০% OFF'
              className={inputCls}
            />
            <p className="text-xs text-black/40 mt-1">এই টেক্সটটি প্রোডাক্ট ছবির উপর ব্যাজ হিসেবে দেখানো হবে। দাম কোনোভাবেই পরিবর্তন হবে না।</p>
          </Field>

          <Field label="ক্যাটাগরি">
            <select
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className={inputCls}
            >
              {categories.length === 0 && <option value="">ক্যাটাগরি নেই</option>}
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          {/* Multi-image upload */}
          <Field label="প্রোডাক্টের ছবিসমূহ (একাধিক আপলোড)">
            <div className="space-y-3">
              <div
                className="flex flex-col items-center justify-center border-2 border-dashed border-black/15 rounded-2xl p-5 hover:border-nibi-black transition-colors cursor-pointer bg-nibi-grey/50"
                onClick={() => fileRef.current?.click()}
              >
                {form.images.length === 0 ? (
                  <div className="text-center py-4">
                    {uploading ? (
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-black/40" />
                    ) : (
                      <>
                        <Upload className="h-8 w-8 mx-auto text-black/30 mb-2" />
                        <p className="text-sm font-medium text-nibi-black">ছবি আপলোড করুন</p>
                        <p className="text-xs text-black/40 mt-0.5">
                          মোবাইল গ্যালারি বা কম্পিউটার থেকে একাধিক ছবি নির্বাচন করুন
                        </p>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-2">
                    {uploading ? (
                      <Loader2 className="h-7 w-7 animate-spin mx-auto text-black/40" />
                    ) : (
                      <p className="text-sm font-medium text-nibi-black flex items-center justify-center gap-1.5">
                        <Upload className="h-4 w-4" /> আরও ছবি যোগ করুন
                      </p>
                    )}
                  </div>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) handleUpload(e.target.files);
                  e.target.value = '';
                }}
              />

              {form.images.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {form.images.map((url, i) => (
                    <div key={i} className="relative group aspect-square rounded-lg overflow-hidden border border-black/10 bg-white">
                      <img src={url} alt={`preview-${i}`} className="h-full w-full object-cover" />
                      {i === 0 && (
                        <span className="absolute bottom-0 left-0 right-0 bg-nibi-cyan text-nibi-black text-[9px] font-bold text-center py-0.5">
                          প্রধান ছবি
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-red-500 transition-colors"
                        aria-label="ছবি মুছুন"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <div className="absolute top-1 left-1 flex gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveImage(i, -1)}
                          disabled={i === 0}
                          className="h-5 w-5 rounded bg-black/60 text-white text-[10px] flex items-center justify-center disabled:opacity-30 hover:bg-black/80"
                          aria-label="বামে সরান"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(i, 1)}
                          disabled={i === form.images.length - 1}
                          className="h-5 w-5 rounded bg-black/60 text-white text-[10px] flex items-center justify-center disabled:opacity-30 hover:bg-black/80"
                          aria-label="ডানে সরান"
                        >
                          →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-xs text-black/40 text-center flex items-center justify-center gap-1">
                <ImageIcon className="h-3 w-3" />
                JPG, PNG, WEBP — একাধিক ছবি নির্বাচন করা যাবে
              </p>
            </div>
          </Field>

          <Field label="সাইজসমূহ (কমা দিয়ে)">
            <input
              value={form.sizes_available.join(', ')}
              onChange={(e) =>
                setForm({
                  ...form,
                  sizes_available: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder="M, L, XL"
              className={inputCls}
            />
          </Field>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_in_stock}
              onChange={(e) => setForm({ ...form, is_in_stock: e.target.checked })}
              className="h-4 w-4 rounded accent-black"
            />
            <span className="text-sm font-medium">স্টকে আছে</span>
          </label>

          {error && <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}

          <button
            onClick={save}
            disabled={saving || uploading}
            className="w-full inline-flex items-center justify-center gap-2 bg-nibi-black text-white font-semibold py-3 rounded-xl hover:bg-nibi-cyan hover:text-nibi-black transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
            {product ? 'আপডেট করুন' : 'যোগ করুন'}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  'w-full bg-nibi-grey border border-black/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-nibi-black focus:bg-white transition-colors';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-sm font-medium text-nibi-black">{label}</label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

/* ---------------- Categories ---------------- */

function CategoriesTab() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('categories').select('*').order('created_at', { ascending: true });
    setCategories((data as Category[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    setError(null);
    if (!name.trim()) {
      setError('ক্যাটাগরির নাম দিন।');
      return;
    }
    setSaving(true);
    if (editing) {
      const { error: dbError } = await supabase
        .from('categories')
        .update({ name: name.trim(), slug: slugify(name) })
        .eq('id', editing.id);
      setSaving(false);
      if (dbError) {
        setError('আপডেটে সমস্যা হয়েছে।');
        return;
      }
    } else {
      const { error: dbError } = await supabase
        .from('categories')
        .insert({ name: name.trim(), slug: slugify(name) });
      setSaving(false);
      if (dbError) {
        setError('যোগ করতে সমস্যা হয়েছে। নামটি ইতিমধ্যে থাকতে পারে।');
        return;
      }
    }
    setName('');
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('ক্যাটাগরিটি মুছে ফেলতে চান?')) return;
    setCategories((prev) => prev.filter((c) => c.id !== id));
    await supabase.from('categories').delete().eq('id', id);
  };

  return (
    <div className="max-w-xl space-y-4">
      <div className="bg-white rounded-2xl border border-black/10 p-5 space-y-3">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Tag className="h-5 w-5" />
          {editing ? 'ক্যাটাগরি এডিট' : 'নতুন ক্যাটাগরি'}
        </h3>

        <Field label="ক্যাটাগরির নাম (বাংলা)">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="যেমন: প্রিন্টেড শার্ট"
            className={inputCls}
            onKeyDown={(e) => e.key === 'Enter' && save()}
          />
        </Field>

        {error && <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}

        <div className="flex gap-2">
          <button
            onClick={save}
            disabled={saving}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-nibi-black text-white font-semibold py-2.5 rounded-xl hover:bg-nibi-cyan hover:text-nibi-black transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {editing ? 'আপডেট করুন' : 'যোগ করুন'}
          </button>
          {editing && (
            <button
              onClick={() => {
                setEditing(null);
                setName('');
              }}
              className="px-4 py-2.5 border border-black/10 rounded-xl text-sm hover:bg-nibi-grey"
            >
              বাতিল
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10 text-black/40">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-black/10 py-12 text-center text-black/40">
          <Tag className="h-10 w-10 mx-auto mb-2" />
          <p className="font-medium">কোনো ক্যাটাগরি নেই।</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-black/10 divide-y divide-black/5">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center justify-between p-3.5">
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{c.name}</p>
                <p className="text-xs text-black/40">{c.slug}</p>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => {
                    setEditing(c);
                    setName(c.name);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium border border-black/10 rounded-full px-2.5 py-1 hover:bg-black/5"
                >
                  <Pencil className="h-3 w-3" /> এডিট
                </button>
                <button
                  onClick={() => remove(c.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium border border-black/10 rounded-full px-2.5 py-1 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-3 w-3" /> মুছুন
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- Settings (Social + Payment + Password) ---------------- */

const SOCIAL_FIELDS: { key: keyof SocialLinks; label: string; placeholder: string }[] = [
  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@nibi' },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/nibi' },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@nibi' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/nibi' },
];

function SettingsTab({
  settings,
  onSaved,
}: {
  settings: Settings | null;
  onSaved: (s: Settings) => void;
}) {
  const [form, setForm] = useState<Settings | null>(settings);
  const [savingSite, setSavingSite] = useState(false);
  const [savedSite, setSavedSite] = useState(false);
  const [savingSocial, setSavingSocial] = useState(false);
  const [savedSocial, setSavedSocial] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  if (!form) {
    return (
      <div className="flex justify-center py-16 text-black/40">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    );
  }

  const saveSite = async () => {
    setSavingSite(true);
    await supabase
      .from('settings')
      .update({ notice_text: form.notice_text, bkash_number: form.bkash_number, nagad_number: form.nagad_number })
      .eq('id', 1);
    setSavingSite(false);
    setSavedSite(true);
    setTimeout(() => setSavedSite(false), 2500);
    onSaved(form);
  };

  const saveSocial = async () => {
    setSavingSocial(true);
    await supabase
      .from('settings')
      .update({ social_links_json: form.social_links_json })
      .eq('id', 1);
    setSavingSocial(false);
    setSavedSocial(true);
    setTimeout(() => setSavedSocial(false), 2500);
    onSaved(form);
  };

  const changePassword = async () => {
    setPwMsg(null);
    const currentPw = settings?.admin_password ?? DEFAULT_ADMIN_PASSWORD;
    if (pwForm.current !== currentPw) {
      setPwMsg({ ok: false, text: 'বর্তমান পাসওয়ার্ড ভুল।' });
      return;
    }
    if (!pwForm.next.trim()) {
      setPwMsg({ ok: false, text: 'নতুন পাসওয়ার্ড দিন।' });
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      setPwMsg({ ok: false, text: 'নতুন পাসওয়ার্ড দুটি মিলছে না।' });
      return;
    }
    setSavingPw(true);
    const { error } = await supabase
      .from('settings')
      .update({ admin_password: pwForm.next })
      .eq('id', 1);
    setSavingPw(false);
    if (error) {
      setPwMsg({ ok: false, text: 'পাসওয়ার্ড পরিবর্তনে সমস্যা হয়েছে।' });
      return;
    }
    setPwMsg({ ok: true, text: 'পাসওয়ার্ড সফলভাবে পরিবর্তিত হয়েছে।' });
    setPwForm({ current: '', next: '', confirm: '' });
    onSaved({ ...form, admin_password: pwForm.next });
  };

  return (
    <div className="max-w-xl space-y-4">
      {/* Site settings */}
      <div className="bg-white rounded-2xl border border-black/10 p-5 space-y-4">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <SettingsIcon className="h-5 w-5" />
          ওয়েবসাইট সেটআপ
        </h3>

        <Field label="টপ নোটিশ বার্তা">
          <textarea
            value={form.notice_text}
            onChange={(e) => setForm({ ...form, notice_text: e.target.value })}
            rows={3}
            className="w-full bg-nibi-grey border border-black/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-nibi-black focus:bg-white resize-none"
          />
        </Field>

        <Field label="bKash নম্বর (অগ্রিম পেমেন্ট)">
          <input
            value={form.bkash_number}
            onChange={(e) => setForm({ ...form, bkash_number: e.target.value })}
            className={inputCls}
          />
        </Field>

        <Field label="Nagad নম্বর (অগ্রিম পেমেন্ট)">
          <input
            value={form.nagad_number}
            onChange={(e) => setForm({ ...form, nagad_number: e.target.value })}
            className={inputCls}
          />
        </Field>

        <button
          onClick={saveSite}
          disabled={savingSite}
          className="w-full inline-flex items-center justify-center gap-2 bg-nibi-black text-white font-semibold py-3 rounded-xl hover:bg-nibi-cyan hover:text-nibi-black transition-colors disabled:opacity-60"
        >
          {savingSite ? <Loader2 className="h-5 w-5 animate-spin" /> : <SettingsIcon className="h-5 w-5" />}
          {savedSite ? 'সংরক্ষিত হয়েছে!' : 'সংরক্ষণ করুন'}
        </button>
      </div>

      {/* Social media settings */}
      <div className="bg-white rounded-2xl border border-black/10 p-5 space-y-4">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Share2 className="h-5 w-5" />
          সোশ্যাল মিডিয়া সেটিংস
        </h3>

        {SOCIAL_FIELDS.map((f) => (
          <Field key={f.key} label={f.label}>
            <input
              value={form.social_links_json[f.key] ?? ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  social_links_json: { ...form.social_links_json, [f.key]: e.target.value },
                })
              }
              placeholder={f.placeholder}
              className={inputCls}
            />
          </Field>
        ))}

        <button
          onClick={saveSocial}
          disabled={savingSocial}
          className="w-full inline-flex items-center justify-center gap-2 bg-nibi-black text-white font-semibold py-3 rounded-xl hover:bg-nibi-cyan hover:text-nibi-black transition-colors disabled:opacity-60"
        >
          {savingSocial ? <Loader2 className="h-5 w-5 animate-spin" /> : <Share2 className="h-5 w-5" />}
          {savedSocial ? 'সংরক্ষিত হয়েছে!' : 'সংরক্ষণ করুন'}
        </button>
      </div>

      {/* Password change */}
      <div className="bg-white rounded-2xl border border-black/10 p-5 space-y-4">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <KeyRound className="h-5 w-5" />
          পাসওয়ার্ড পরিবর্তন করুন
        </h3>

        <Field label="বর্তমান পাসওয়ার্ড">
          <input
            type="password"
            value={pwForm.current}
            onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
            placeholder="বর্তমান পাসওয়ার্ড"
            className={inputCls}
          />
        </Field>
        <Field label="নতুন পাসওয়ার্ড">
          <input
            type="password"
            value={pwForm.next}
            onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
            placeholder="নতুন পাসওয়ার্ড"
            className={inputCls}
          />
        </Field>
        <Field label="নতুন পাসওয়ার্ড (আবার দিন)">
          <input
            type="password"
            value={pwForm.confirm}
            onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
            placeholder="নতুন পাসওয়ার্ড নিশ্চিত করুন"
            className={inputCls}
          />
        </Field>

        {pwMsg && (
          <div
            className={`text-sm rounded-lg px-3 py-2 ${
              pwMsg.ok ? 'text-emerald-700 bg-emerald-50' : 'text-red-600 bg-red-50'
            }`}
          >
            {pwMsg.text}
          </div>
        )}

        <button
          onClick={changePassword}
          disabled={savingPw}
          className="w-full inline-flex items-center justify-center gap-2 bg-nibi-black text-white font-semibold py-3 rounded-xl hover:bg-nibi-cyan hover:text-nibi-black transition-colors disabled:opacity-60"
        >
          {savingPw ? <Loader2 className="h-5 w-5 animate-spin" /> : <KeyRound className="h-5 w-5" />}
          পাসওয়ার্ড আপডেট করুন
        </button>
      </div>
    </div>
  );
}
