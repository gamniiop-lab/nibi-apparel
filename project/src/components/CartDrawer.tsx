import { X, Minus, Plus, Trash2, ShoppingBag, Loader2, Check, Copy, Info, Smartphone, Hash, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import {
  supabase,
  formatTaka,
  effectivePrice,
  productImage,
  waLink,
  WHATSAPP_PRIMARY,
  isValidBdPhone,
  type Settings,
} from '@/lib/supabase';

export default function CartDrawer({ settings }: { settings: Settings | null }) {
  const { items, isOpen, setOpen, setQty, remove, total, clear, count } = useCart();
  const [form, setForm] = useState({ name: '', phone: '', address: '', senderNumber: '', trxId: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'bkash' | 'nagad' | null>(null);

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

  const submit = async () => {
    setError(null);
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError('নাম, মোবাইল নম্বর ও ঠিকানা পূরণ করুন।');
      return;
    }
    if (!isValidBdPhone(form.phone)) {
      setError('সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যা 01 দিয়ে শুরু)।');
      return;
    }
    if (!form.senderNumber.trim() || !isValidBdPhone(form.senderNumber)) {
      setError('যে নম্বর থেকে টাকা পাঠিয়েছেন — সঠিক ১১ ডিজিটের নম্বর দিন (01 দিয়ে শুরু)।');
      return;
    }
    if (!form.trxId.trim()) {
      setError('ট্রানজেকশন আইডি (TrxID) দিন।');
      return;
    }
    setSubmitting(true);
    const rows = items.map((i) => ({
      customer_name: form.name.trim(),
      whatsapp_number: form.phone.trim(),
      full_address: form.address.trim(),
      selected_size: i.size,
      product_id: i.product.id,
      status: 'pending',
      payment_sender_number: form.senderNumber.trim(),
      transaction_id: form.trxId.trim(),
    }));
    const { error: dbError } = await supabase.from('orders').insert(rows);
    setSubmitting(false);
    if (dbError) {
      setError('অর্ডার সংরক্ষণে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      return;
    }
    setSuccess(true);
    clear();
  };

  const close = () => {
    setOpen(false);
    setTimeout(() => {
      setSuccess(false);
      setForm({ name: '', phone: '', address: '', senderNumber: '', trxId: '' });
      setError(null);
    }, 300);
  };

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? '' : 'pointer-events-none'}`}>
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={close}
      />
      <aside
        className={`absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-black/10">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            কার্ট ({count})
          </h3>
          <button
            onClick={close}
            aria-label="বন্ধ করুন"
            className="h-9 w-9 rounded-full hover:bg-nibi-grey flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {success ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <Check className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold">অর্ডার সফল হয়েছে!</h3>
            <p className="mt-2 text-sm text-black/60">
              পেমেন্ট যাচাই করে আমরা শীঘ্রই যোগাযোগ করব।
            </p>
            <a
              href={waLink(WHATSAPP_PRIMARY, 'আমি NIBI থেকে অর্ডার করেছি।')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 bg-emerald-500 text-white font-medium px-5 py-2.5 rounded-full hover:bg-emerald-600 transition-colors"
            >
              হোয়াটসঅ্যাপে যোগাযোগ করুন
            </a>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-black/40">
            <ShoppingBag className="h-12 w-12 mb-3" />
            <p className="font-medium">কার্ট খালি</p>
            <p className="text-sm mt-1">প্রোডাক্ট যোগ করুন।</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.map((i) => (
                <div key={`${i.product.id}-${i.size}`} className="flex gap-3 bg-nibi-grey rounded-xl p-3">
                  <div className="h-20 w-16 rounded-lg overflow-hidden bg-white flex-shrink-0">
                    {productImage(i.product) && (
                      <img
                        src={productImage(i.product)}
                        alt={i.product.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold line-clamp-1">{i.product.title}</h4>
                    <p className="text-xs text-black/50">সাইজ: {i.size}</p>
                    <p className="text-sm font-bold mt-0.5">{formatTaka(effectivePrice(i.product))}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <button
                        onClick={() => setQty(i.product.id, i.size, i.quantity - 1)}
                        className="h-6 w-6 rounded-full bg-white border border-black/10 flex items-center justify-center hover:bg-black/5"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-sm font-medium w-5 text-center">{i.quantity}</span>
                      <button
                        onClick={() => setQty(i.product.id, i.size, i.quantity + 1)}
                        className="h-6 w-6 rounded-full bg-white border border-black/10 flex items-center justify-center hover:bg-black/5"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => remove(i.product.id, i.size)}
                        className="ml-auto text-red-500 hover:text-red-700"
                        aria-label="মুছুন"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Checkout form */}
            <div className="border-t border-black/10 p-4 space-y-2.5 bg-white overflow-y-auto max-h-[60vh]">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">সর্বমোট:</span>
                <span className="text-lg font-bold">{formatTaka(total)}</span>
              </div>

              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="আপনার নাম"
                className="w-full bg-nibi-grey border border-black/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-nibi-black"
              />
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="হোয়াটসঅ্যাপ/মোবাইল (01XXXXXXXXX)"
                inputMode="tel"
                maxLength={11}
                className="w-full bg-nibi-grey border border-black/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-nibi-black"
              />
              <textarea
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="ডেলিভারি ঠিকানা"
                rows={2}
                className="w-full bg-nibi-grey border border-black/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-nibi-black resize-none"
              />

              {/* Payment section */}
              <div className="border border-amber-200 rounded-xl p-3 bg-amber-50/50 space-y-2.5">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-amber-600" />
                  <p className="text-xs text-black/60 leading-relaxed">
                    অর্ডার নিশ্চিত করতে ডেলিভারি চার্জ অগ্রিম প্রদান করুন। ক্যাশ অন ডেলিভারি প্রযোজ্য নয়।
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-white rounded-lg border border-black/10 px-3 py-1.5">
                  <span className="text-xs font-bold text-pink-600 w-12">bKash</span>
                  <span className="text-sm font-mono flex-1 truncate">{settings?.bkash_number ?? '—'}</span>
                  <button
                    type="button"
                    onClick={() => copyNumber('bkash')}
                    className="inline-flex items-center gap-1 text-xs font-medium bg-nibi-black text-white px-2 py-0.5 rounded-full"
                  >
                    {copied === 'bkash' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>
                <div className="flex items-center gap-2 bg-white rounded-lg border border-black/10 px-3 py-1.5">
                  <span className="text-xs font-bold text-orange-600 w-12">Nagad</span>
                  <span className="text-sm font-mono flex-1 truncate">{settings?.nagad_number ?? '—'}</span>
                  <button
                    type="button"
                    onClick={() => copyNumber('nagad')}
                    className="inline-flex items-center gap-1 text-xs font-medium bg-nibi-black text-white px-2 py-0.5 rounded-full"
                  >
                    {copied === 'nagad' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>

                <div className="relative">
                  <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-black/40" />
                  <input
                    value={form.senderNumber}
                    onChange={(e) => setForm({ ...form, senderNumber: e.target.value })}
                    placeholder="যে নম্বর থেকে টাকা পাঠিয়েছেন (01XXXXXXXXX)"
                    inputMode="tel"
                    maxLength={11}
                    className="w-full bg-white border border-black/10 rounded-xl pl-9 pr-3 py-2 text-sm outline-none focus:border-nibi-black"
                  />
                </div>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-black/40" />
                  <input
                    value={form.trxId}
                    onChange={(e) => setForm({ ...form, trxId: e.target.value })}
                    placeholder="ট্রানজেকশন আইডি / TrxID"
                    className="w-full bg-white border border-black/10 rounded-xl pl-9 pr-3 py-2 text-sm outline-none focus:border-nibi-black"
                  />
                </div>
              </div>

              {error && <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}

              <button
                onClick={submit}
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 bg-nibi-black text-white font-semibold py-3 rounded-full hover:bg-nibi-cyan hover:text-nibi-black transition-colors disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
                অর্ডার কনফার্ম করুন
              </button>
              <p className="text-[11px] text-black/50 text-center leading-relaxed flex items-center justify-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                পেমেন্ট যাচাইয়ের পর অর্ডার কনফার্ম হবে।
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
