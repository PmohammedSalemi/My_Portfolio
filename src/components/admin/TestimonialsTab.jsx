"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Edit3, MessageSquareQuote, Plus, Star, Trash2, Upload, X } from "lucide-react";

const inputCls =
  "w-full rounded-xl border border-slate-500/30 bg-navy-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition focus:border-gold focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-semibold text-slate-300";

const EMPTY_TESTIMONIAL = {
  id: "",
  name: { ar: "", en: "" },
  role: { ar: "", en: "" },
  quote: { ar: "", en: "" },
  rating: 5,
  photo: "",
};

function moveItem(arr, index, delta) {
  const next = index + delta;
  if (next < 0 || next >= arr.length) return;
  const [removed] = arr.splice(index, 1);
  arr.splice(next, 0, removed);
}

export default function TestimonialsTab({ draft, mutateDraft, lang, flash }) {
  const isAr = lang === "ar";
  const testimonials = draft.testimonials || [];
  const fileRef = useRef(null);

  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);

  const rememberMsg = isAr
    ? "اضغط «حفظ التغييرات» بالأعلى لحفظ التعديل في data.json."
    : "Click 'Save Changes' at the top to persist updates to data.json.";

  const openNew = () => {
    setEditing({ ...EMPTY_TESTIMONIAL, id: `test-${Date.now()}` });
  };

  const openEdit = (item) => {
    setEditing({
      id: item.id || `test-${Date.now()}`,
      name: { ar: item.name?.ar || "", en: item.name?.en || "" },
      role: { ar: item.role?.ar || "", en: item.role?.en || "" },
      quote: { ar: item.quote?.ar || "", en: item.quote?.en || "" },
      rating: typeof item.rating === "number" ? item.rating : 5,
      photo: item.photo || "",
    });
  };

  const handleUploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("target", "testimonial");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        flash(isAr ? "تعذر رفع الصورة (JPG/PNG/WebP أقل من 5MB)." : "Upload failed.", "err");
        return;
      }
      setEditing((prev) => ({ ...prev, photo: json.url }));
      flash(isAr ? "تم رفع الصورة الشخصية ✓" : "Photo uploaded ✓", "ok");
    } catch {
      flash(isAr ? "تعذر رفع الصورة." : "Upload failed.", "err");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const applyEdit = (e) => {
    e.preventDefault();
    if (!editing) return;
    const finalized = {
      ...editing,
      rating: Math.max(1, Math.min(5, Math.round(Number(editing.rating) || 5))),
    };
    mutateDraft((d) => {
      if (!Array.isArray(d.testimonials)) d.testimonials = [];
      const idx = d.testimonials.findIndex((x) => x.id === finalized.id);
      if (idx >= 0) {
        d.testimonials[idx] = finalized;
      } else {
        d.testimonials.push(finalized);
      }
    });
    setEditing(null);
    flash(rememberMsg, "ok");
  };

  const handleDelete = (idx) => {
    const ok = window.confirm(
      isAr ? "هل تريد حذف هذا الرأي؟" : "Delete this testimonial?"
    );
    if (!ok) return;
    mutateDraft((d) => {
      d.testimonials.splice(idx, 1);
    });
    flash(rememberMsg, "ok");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <MessageSquareQuote className="h-5 w-5 text-gold" />
            <span>{isAr ? "إدارة آراء العملاء والشركاء" : "Manage Client Testimonials"}</span>
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {isAr
              ? "أضف أو عدّل أو احذف أو أعد ترتيب الآراء، مع التقييم بالنجوم وصورة اختيارية وحقول كاملة بالعربي والإنجليزي."
              : "Add, edit, delete, and reorder testimonials with star ratings, optional photo upload, and full Arabic/English text."}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-rich to-gold px-4 py-2.5 text-xs font-bold text-navy-950 shadow-glow-gold"
        >
          <Plus className="h-4 w-4" />
          <span>{isAr ? "إضافة رأي جديد" : "Add Testimonial"}</span>
        </button>
      </div>

      {/* Editor Form */}
      {editing ? (
        <form
          onSubmit={applyEdit}
          className="glass-panel-strong space-y-4 rounded-2xl border-gold/40 p-6"
        >
          <h3 className="font-display text-lg font-bold text-gold">
            {testimonials.some((x) => x.id === editing.id)
              ? isAr ? "تعديل رأي العميل" : "Edit Testimonial"
              : isAr ? "رأي عميل جديد" : "New Testimonial"}
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>{isAr ? "الاسم (عربي)" : "Name (Arabic)"}</label>
              <input
                required
                className={inputCls}
                value={editing.name.ar}
                onChange={(e) => setEditing((p) => ({ ...p, name: { ...p.name, ar: e.target.value } }))}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "الاسم (إنجليزي)" : "Name (English)"}</label>
              <input
                required
                dir="ltr"
                className={inputCls}
                value={editing.name.en}
                onChange={(e) => setEditing((p) => ({ ...p, name: { ...p.name, en: e.target.value } }))}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "المسمى الوظيفي / الشركة (عربي)" : "Role / Company (Arabic)"}</label>
              <input
                required
                className={inputCls}
                value={editing.role.ar}
                onChange={(e) => setEditing((p) => ({ ...p, role: { ...p.role, ar: e.target.value } }))}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "المسمى الوظيفي / الشركة (إنجليزي)" : "Role / Company (English)"}</label>
              <input
                required
                dir="ltr"
                className={inputCls}
                value={editing.role.en}
                onChange={(e) => setEditing((p) => ({ ...p, role: { ...p.role, en: e.target.value } }))}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "نص الرأي (عربي)" : "Quote (Arabic)"}</label>
              <textarea
                rows={3}
                required
                className={inputCls}
                value={editing.quote.ar}
                onChange={(e) => setEditing((p) => ({ ...p, quote: { ...p.quote, ar: e.target.value } }))}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "نص الرأي (إنجليزي)" : "Quote (English)"}</label>
              <textarea
                rows={3}
                dir="ltr"
                required
                className={inputCls}
                value={editing.quote.en}
                onChange={(e) => setEditing((p) => ({ ...p, quote: { ...p.quote, en: e.target.value } }))}
              />
            </div>

            {/* Star Rating Picker */}
            <div>
              <label className={labelCls}>{isAr ? "التقييم بالنجوم" : "Star Rating"}</label>
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-500/30 bg-navy-950/75 px-3 py-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setEditing((p) => ({ ...p, rating: n }))}
                    className="p-0.5 transition hover:scale-110"
                    aria-label={`${n} stars`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        n <= editing.rating ? "fill-gold text-gold" : "text-slate-600"
                      }`}
                    />
                  </button>
                ))}
                <span className="ms-2 font-mono text-xs font-bold text-gold">{editing.rating}/5</span>
              </div>
            </div>

            {/* Optional Photo */}
            <div>
              <label className={labelCls}>
                {isAr ? "صورة شخصية (اختيارية)" : "Photo (optional)"}
              </label>
              <div className="flex items-center gap-2">
                {editing.photo ? (
                  <div className="relative h-10 w-10 shrink-0">
                    <img
                      src={editing.photo}
                      alt=""
                      className="h-10 w-10 rounded-full border border-gold object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setEditing((p) => ({ ...p, photo: "" }))}
                      className="absolute -end-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white"
                      title={isAr ? "إزالة الصورة" : "Remove photo"}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : null}
                <input
                  dir="ltr"
                  className={inputCls}
                  placeholder={isAr ? "رابط صورة أو ارفع من جهازك..." : "Image URL or upload..."}
                  value={editing.photo}
                  onChange={(e) => setEditing((p) => ({ ...p, photo: e.target.value }))}
                />
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleUploadPhoto}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-gold/45 bg-gold/15 px-3 py-2.5 text-xs font-bold text-gold hover:bg-gold hover:text-navy-950"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? "..." : isAr ? "رفع" : "Upload"}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button type="submit" className="rounded-xl bg-gold px-5 py-2.5 text-xs font-bold text-navy-950">
              {isAr ? "اعتماد الرأي" : "Apply Testimonial"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-slate-500/35 px-5 py-2.5 text-xs text-slate-300"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
          </div>
        </form>
      ) : null}

      {/* Testimonials List */}
      <div className="space-y-3">
        {testimonials.map((item, idx) => {
          const rating = typeof item.rating === "number" ? item.rating : 5;
          return (
            <div
              key={item.id || idx}
              className="glass-panel flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3.5">
                {item.photo ? (
                  <img
                    src={item.photo}
                    alt={item.name?.[lang] || ""}
                    className="h-12 w-12 shrink-0 rounded-full border-2 border-gold/60 object-cover"
                  />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-gold/60 bg-navy-900 font-display text-base font-extrabold text-gold">
                    {(item.name?.[lang] || "★").slice(0, 1)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-sm font-bold text-white">
                      {item.name?.[lang] || item.name?.ar || item.name?.en}
                    </h3>
                    <span className="flex items-center gap-0.5 text-gold">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${n <= rating ? "fill-gold" : "text-slate-600"}`}
                        />
                      ))}
                    </span>
                  </div>
                  <p className="text-xs text-electric-bright">
                    {item.role?.[lang] || item.role?.ar || item.role?.en}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    “{item.quote?.[lang] || item.quote?.ar || item.quote?.en}”
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => mutateDraft((d) => moveItem(d.testimonials, idx, -1))}
                  className="rounded-lg border border-slate-500/25 p-2 text-slate-300 hover:border-gold hover:text-gold disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === testimonials.length - 1}
                  onClick={() => mutateDraft((d) => moveItem(d.testimonials, idx, 1))}
                  className="rounded-lg border border-slate-500/25 p-2 text-slate-300 hover:border-gold hover:text-gold disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="rounded-lg bg-electric/20 p-2 text-electric-bright hover:bg-electric hover:text-white"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(idx)}
                  className="rounded-lg bg-red-500/15 p-2 text-red-400 hover:bg-red-500 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
