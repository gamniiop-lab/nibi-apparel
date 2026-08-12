import { useState, useEffect } from 'react';
import {
  X,
  Check,
  ShoppingBag,
  Loader2,
  Truck,
  ShieldCheck,
  Copy,
  Smartphone,
  Hash,
  Info,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { Product, Settings } from '@/lib/supabase';
import {
  supabase,
  formatTaka,
  productImages,
  waLink,
  WHATSAPP_PRIMARY,
  isValidBdPhone,
} from '@/lib/supabase';
import { useCart } from '@/context/CartContext';

interface Props {
  product: Product | null;
  settings: Settings | null;
  onClose: () => void;
}

export default function ProductModal({ product, settings, onClose }: Props) {
  const { add } = useCart();
  const [size, setSize] = useState<string>('');
  const [activeImg, setActiveImg] = useState(0);
  const [view, setView] = useState<'detail' | 'form'>('detail');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    senderNumber: '',
    trxId: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'bkash' | 'nagad' | null>(null);

  const imgsLen = product ? productImages(product).length : 0;

  useEffect(() => {
    if (product) {
      setSize(product.sizes_available?.[0] ?? '');
      setActiveImg(0);
      setView('detail');
      setForm({ name: '', phone: '', address: '', senderNumber: '', trxId: '' });
      setSuccess(false);
      setError(null);
    }
  }, [product]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') setActiveImg((i) => (i - 1 + imgsLen) % imgsLen);
      else if (e.key === 'ArrowRight') setActiveImg((i) => (i + 1) % imgsLen);
    };
    if (product) window.addEventListener('keydown', onKey);
    document.body.style.overflow = product ? 'hidden' : '';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [product, onClose, imgsLen]);

  if (!product) return null;

  const images = productImages(product);
  const hasDiscount = product.discount_price != null && product.discount_price > 0;

  const copyNumber = async (which: 'bkash' | 'nagad') => {
    const num = which === 'bkash' ? settings?.bkash_number : settings?.nagad_number;
    if (!num) return;
    try {
      await navigator.clipboard.writeText(num);
      setCopied(which);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // ignore
    }
  };

  const submitOrder = async () => {
    setError(null);
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError('অনুগ্রহ করে নাম, মোবাইল নম্বর ও ঠিকানা পূরণ করুন।');
      return;
    }
    if (!isValidBdPhone(form.phone)) {
      setError('সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যা 01 দিয়ে শুরু)।');
      return;
    }
    if (!form.senderNumber.trim() || !isValidBdPhone(form.senderNumber)) {
      setError('যে নম্বর থেকে টাকা পাঠিয়েছেন — সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01 দিয়ে শুরু)।');
      return;
    }
    if (!form.trxId.trim()) {
      setError('ট্রানজেকশন আইডি (TrxID) দিন।');
      return;
    }
    setSubmitting(true);
    const { error: dbError } = await supabase.from('orders').insert({
      customer_name: form.name.trim(),
      whatsapp_number: form.phone.trim(),
      full_address: form.address.trim(),
      selected_size: size,
      product_id: product.id,
      status: 'pending',
      payment_sender_number: form.senderNumber.trim(),
      transaction_id: form.trxId.trim(),
    });
    setSubmitting(false);
    if (dbError) {
      setError('অর্ডার সংরক্ষণে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      return;
    }
    setSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div className="relative bg-white w-full sm:max-w-4xl sm:rounded-3xl rounded-t-3xl max-h-[94vh] overflow-y-auto animate-slide-up sm:animate-scale-in shadow-2xl">
        <button
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-white/90 backdrop-blur border border-black/10 flex items-center justify-center hover:bg-nibi-grey transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {success ? (
          <div className="p-8 sm:p-12 text-center animate-fade-in">
            <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <Check className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold text-nibi-black">অর্ডার সফল হয়েছে!</h3>
            <p className="mt-2 text-sm text-black/60 max-w-md mx-auto leading-relaxed">
              আপনার অর্ডারটি গ্রহণ করা হয়েছে। আমরা পেমেন্ট যাচাই করে শীঘ্রই হোয়াটসঅ্যাপে যোগাযোগ করব।
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={waLink(
                  WHATSAPP_PRIMARY,
                  `আসসালামু আলাইকুম, আমি অর্ডার করেছি: ${product.title} (সাইজ: ${size})। TrxID: ${form.trxId}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-medium px-5 py-2.5 rounded-full transition-colors"
              >
                <ShoppingBag className="h-4 w-4" />
                হোয়াটসঅ্যাপে যোগাযোগ করুন
              </a>
              <button
                onClick={onClose}
                className="inline-flex items-center justify-center border border-black/15 text-nibi-black font-medium px-5 py-2.5 rounded-full hover:bg-nibi-grey transition-colors"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-0">
            {/* Images */}
            <div className="bg-nibi-grey p-4 sm:p-6">
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-white group">
                {images[activeImg] && (
                  <img
                    src={images[activeImg]}
                    alt={`${product.title} - ${activeImg + 1}`}
                    className="h-full w-full object-cover transition-opacity duration-300"
                  />
                )}

                {product.discount_tag && product.discount_tag.trim() && (
                  <span className="absolute top-3 left-3 bg-nibi-cyan text-nibi-black text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap shadow-md">
                    {product.discount_tag.trim()}
                  </span>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImg((i) => (i - 1 + images.length) % images.length)}
                      aria-label="পূর্ববর্তী ছবি"
                      className="absolute left-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/80 backdrop-blur border border-black/10 flex items-center justify-center hover:bg-white hover:scale-110 transition-all shadow-sm opacity-80 group-hover:opacity-100"
                    >
                      <ChevronLeft className="h-5 w-5 text-nibi-black" />
                    </button>
                    <button
                      onClick={() => setActiveImg((i) => (i + 1) % images.length)}
                      aria-label="পরবর্তী ছবি"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/80 backdrop-blur border border-black/10 flex items-center justify-center hover:bg-white hover:scale-110 transition-all shadow-sm opacity-80 group-hover:opacity-100"
                    >
                      <ChevronRight className="h-5 w-5 text-nibi-black" />
                    </button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur text-white text-[11px] font-medium px-2.5 py-1 rounded-full">
                      {activeImg + 1} / {images.length}
                    </div>
                  </>
                )}
              </div>
              {images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {images.map((src, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`h-16 w-14 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                        i === activeImg
                          ? 'border-nibi-black opacity-100 scale-105'
                          : 'border-transparent opacity-60 hover:opacity-90'
                      }`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details / Form */}
            <div className="p-5 sm:p-6 flex flex-col">
              <h2 className="text-xl sm:text-2xl font-bold text-nibi-black leading-tight">
                {product.title}
              </h2>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold">{formatTaka(product.price)}</span>
                {hasDiscount && (
                  <span className="text-base text-black/40 line-through">{formatTaka(product.discount_price!)}</span>
                )}
              </div>

              <div className="mt-2">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    product.is_in_stock ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {product.is_in_stock ? 'স্টকে আছে' : 'স্টকে নেই'}
                </span>
              </div>

              {view === 'detail' ? (
                <>
                  <div className="mt-5">
                    <label className="text-sm font-semibold text-nibi-black">সাইজ নির্বাচন করুন</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.sizes_available.map((s) => (
                        <button
                          key={s}
                          onClick={() => setSize(s)}
                          className={`min-w-[3rem] px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                            size === s
                              ? 'bg-nibi-black text-white border-nibi-black'
                              : 'bg-white text-nibi-black border-black/15 hover:border-nibi-black'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-start gap-2 text-xs text-black/60 bg-nibi-grey rounded-xl p-3">
                    <Truck className="h-4 w-4 flex-shrink-0 mt-0.5 text-nibi-cyan-dim" />
                    <span>
                      অর্ডার নিশ্চিত করতে ডেলিভারি চার্জ অগ্রিম প্রদান করতে হবে (ক্যাশ অন ডেলিভারি প্রযোজ্য নয়)।
                    </span>
                  </div>

                  <div className="mt-auto pt-5 flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={() => {
                        add(product, size, 1);
                        onClose();
                      }}
                      className="sm:flex-1 w-full inline-flex items-center justify-center gap-2 border border-nibi-black text-nibi-black font-medium px-4 py-3 rounded-full hover:bg-nibi-grey transition-colors"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      কার্টে যোগ করুন
                    </button>
                    <button
                      onClick={() => setView('form')}
                      disabled={!product.is_in_stock}
                      className="sm:flex-1 w-full inline-flex items-center justify-center gap-2 bg-nibi-black text-white font-semibold px-4 py-3.5 rounded-full hover:bg-nibi-cyan hover:text-nibi-black transition-colors disabled:opacity-40 text-base"
                    >
                      সরাসরি অর্ডার করুন
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setView('detail')}
                    className="mt-3 text-xs text-black/50 hover:text-nibi-black self-start"
                  >
                    ← পেছনে যান
                  </button>

                  <form
                    className="mt-3 flex flex-col gap-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitOrder();
                    }}
                  >
                    <div>
                      <label className="text-sm font-semibold">আপনার নাম</label>
                      <input
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="পূর্ণ নাম লিখুন"
                        className="mt-1 w-full bg-nibi-grey border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-nibi-black focus:bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold">হোয়াটসঅ্যাপ/মোবাইল নম্বর</label>
                      <input
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="01XXXXXXXXX (১১ ডিজিট)"
                        inputMode="tel"
                        maxLength={11}
                        className="mt-1 w-full bg-nibi-grey border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-nibi-black focus:bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold">ডেলিভারি ঠিকানা</label>
                      <textarea
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="সম্পূর্ণ ঠিকানা লিখুন"
                        rows={2}
                        className="mt-1 w-full bg-nibi-grey border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-nibi-black focus:bg-white transition-colors resize-none"
                      />
                    </div>

                    <div className="text-xs flex items-center justify-between bg-nibi-grey rounded-lg px-3 py-2">
                      <span>নির্বাচিত সাইজ:</span>
                      <span className="font-bold">{size}</span>
                    </div>

                    {/* Advance payment section */}
                    <div className="border border-amber-200 rounded-xl p-4 bg-amber-50/50 space-y-3">
                      <div className="flex items-start gap-2">
                        <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-amber-600" />
                        <div>
                          <h4 className="text-sm font-bold text-nibi-black">
                            অগ্রিম ডেলিভারি চার্জ পেমেন্ট
                          </h4>
                          <p className="text-xs text-black/60 mt-1 leading-relaxed">
                            আপনার অর্ডার নিশ্চিত করতে ডেলিভারি চার্জ অগ্রিম প্রদান করতে হবে।
                            ক্যাশ অন ডেলিভারি প্রযোজ্য নয়। নিচের নম্বরে bKash বা Nagad-এ টাকা পাঠিয়ে
                            ট্রানজেকশন আইডি দিন। পেমেন্ট যাচাই হলে আমরা অর্ডার কনফার্ম করব।
                          </p>
                        </div>
                      </div>

                      {/* Copyable numbers */}
                      <div className="grid grid-cols-1 gap-2">
                        <div className="flex items-center gap-2 bg-white rounded-lg border border-black/10 px-3 py-2">
                          <span className="text-xs font-bold text-pink-600 w-12">bKash</span>
                          <span className="text-sm font-mono flex-1 truncate">
                            {settings?.bkash_number ?? '—'}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyNumber('bkash')}
                            className="inline-flex items-center gap-1 text-xs font-medium bg-nibi-black text-white px-2.5 py-1 rounded-full hover:bg-nibi-cyan hover:text-nibi-black transition-colors"
                          >
                            {copied === 'bkash' ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            {copied === 'bkash' ? 'কপি হয়েছে' : 'নম্বর কপি করুন'}
                          </button>
                        </div>
                        <div className="flex items-center gap-2 bg-white rounded-lg border border-black/10 px-3 py-2">
                          <span className="text-xs font-bold text-orange-600 w-12">Nagad</span>
                          <span className="text-sm font-mono flex-1 truncate">
                            {settings?.nagad_number ?? '—'}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyNumber('nagad')}
                            className="inline-flex items-center gap-1 text-xs font-medium bg-nibi-black text-white px-2.5 py-1 rounded-full hover:bg-nibi-cyan hover:text-nibi-black transition-colors"
                          >
                            {copied === 'nagad' ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            {copied === 'nagad' ? 'কপি হয়েছে' : 'নম্বর কপি করুন'}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-semibold flex items-center gap-1.5">
                          <Smartphone className="h-3.5 w-3.5" />
                          যে নম্বর থেকে টাকা পাঠিয়েছেন
                        </label>
                        <input
                          value={form.senderNumber}
                          onChange={(e) => setForm({ ...form, senderNumber: e.target.value })}
                          placeholder="01XXXXXXXXX (১১ ডিজিট)"
                          inputMode="tel"
                          maxLength={11}
                          className="mt-1 w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-nibi-black transition-colors"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-semibold flex items-center gap-1.5">
                          <Hash className="h-3.5 w-3.5" />
                          ট্রানজেকশন আইডি / TrxID
                        </label>
                        <input
                          value={form.trxId}
                          onChange={(e) => setForm({ ...form, trxId: e.target.value })}
                          placeholder="যেমন: 9F3K2B7X"
                          className="mt-1 w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-nibi-black transition-colors"
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-2 text-xs text-black/60 bg-nibi-grey rounded-xl p-3">
                      <ShieldCheck className="h-4 w-4 flex-shrink-0 mt-0.5 text-nibi-cyan-dim" />
                      <span>
                        আপনার দেওয়া তথ্য যাচাই করে আমরা অর্ডার কনফার্ম করব। ভুল তথ্য দিলে অর্ডার বাতিল হতে পারে।
                      </span>
                    </div>

                    {error && (
                      <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 bg-nibi-black text-white font-semibold px-4 py-3.5 rounded-full hover:bg-nibi-cyan hover:text-nibi-black transition-colors disabled:opacity-60 text-base"
                    >
                      {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
                      অর্ডার কনফার্ম করুন
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
