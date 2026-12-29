"use client";

import { useRef, useState } from "react";
import {
  BookOpen,
  Edit3,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";

const EMPTY_ARTICLE = {
  id: "",
  title: { ar: "", en: "" },
  summary: { ar: "", en: "" },
  content: { ar: "", en: "" },
  coverImage: "",
  category: { ar: "", en: "" },
  publishedAt: "",
  status: "draft",
};

export default function ArticlesTab({
  draft,
  mutateDraft,
  isRtl,
  inputCls,
  labelCls,
  compressImageForUpload,
}) {
  const [editing, setEditing] = useState(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [coverError, setCoverError] = useState("");
  const fileRef = useRef(null);

  const articles = Array.isArray(draft?.articles) ? draft.articles : [];

  const openNew = () => {
    const today = new Date().toISOString().slice(0, 10);
    setEditing({
      ...structuredClone(EMPTY_ARTICLE),
      id: `article-${Date.now()}`,
      publishedAt: today,
    });
    setCoverError("");
  };

  const openEdit = (art) => {
    setEditing({
      id: art.id,
      title: { ar: art.title?.ar || "", en: art.title?.en || "" },
      summary: { ar: art.summary?.ar || "", en: art.summary?.en || "" },
      content: { ar: art.content?.ar || "", en: art.content?.en || "" },
      coverImage: art.coverImage || "",
      category: { ar: art.category?.ar || "", en: art.category?.en || "" },
      publishedAt: art.publishedAt || "",
      status: art.status === "published" ? "published" : "draft",
    });
    setCoverError("");
  };

  const handleCoverUpload = async (e) => {
    const rawFile = e.target.files?.[0];
    e.target.value = "";
    if (!rawFile || !editing) return;
    if (!rawFile.type.startsWith("image/")) {
      setCoverError(isRtl ? "يرجى اختيار ملف صورة فقط." : "Please pick an image file.");
      return;
    }

    setUploadingCover(true);
    setCoverError("");
    try {
      const file = compressImageForUpload ? await compressImageForUpload(rawFile) : rawFile;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "articles");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.url) {
        throw new Error(json.error || "Upload failed");
      }
      setEditing((p) => ({ ...p, coverImage: json.url }));
    } catch (err) {
      setCoverError(err.message || (isRtl ? "فشل رفع الصورة." : "Image upload failed."));
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.ar.trim() && !editing.title.en.trim()) return;

    mutateDraft((d) => {
      const list = Array.isArray(d.articles) ? [...d.articles] : [];
      const idx = list.findIndex((x) => x.id === editing.id);
      if (idx >= 0) list[idx] = editing;
      else list.unshift(editing);
      d.articles = list;
    });
    setEditing(null);
  };

  const handleDelete = (id) => {
    mutateDraft((d) => {
      d.articles = (d.articles || []).filter((x) => x.id !== id);
    });
  };

  return (
    <div className="space-y-5">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <BookOpen className="h-5 w-5 text-gold" />
            <span>{isRtl ? "مقالات وأدلة" : "Articles & Guides"}</span>
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {isRtl
              ? "أضف مقالات وأدلة تعليمية. المسودة لا تظهر للزوار، والمنشور يظهر في القسم وصفحة المقال."
              : "Manage articles and guides. Drafts stay hidden from visitors; published ones appear live."}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-gold-rich to-gold px-4 py-2 text-xs font-bold text-navy-950 shadow-glow-gold"
        >
          <Plus className="h-4 w-4" />
          <span>{isRtl ? "مقال جديد" : "New Article"}</span>
        </button>
      </div>

      {editing ? (
        <form
          onSubmit={handleSave}
          className="glass-panel-strong space-y-4 rounded-2xl border-gold/40 p-6"
        >
          <h3 className="font-display text-base font-bold text-gold">
            {articles.some((a) => a.id === editing.id)
              ? isRtl
                ? "تعديل المقال"
                : "Edit Article"
              : isRtl
                ? "مقال جديد"
                : "New Article"}
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>{isRtl ? "العنوان (عربي)" : "Title (Arabic)"}</label>
              <input
                required
                className={inputCls}
                value={editing.title.ar}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, title: { ...p.title, ar: e.target.value } }))
                }
              />
            </div>
            <div>
              <label className={labelCls}>{isRtl ? "العنوان (إنجليزي)" : "Title (English)"}</label>
              <input
                dir="ltr"
                className={inputCls}
                value={editing.title.en}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, title: { ...p.title, en: e.target.value } }))
                }
              />
            </div>

            <div>
              <label className={labelCls}>{isRtl ? "التصنيف (عربي)" : "Category (Arabic)"}</label>
              <input
                className={inputCls}
                placeholder={isRtl ? "مثال: تطوير الأعمال" : "e.g. Business Tech"}
                value={editing.category.ar}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, category: { ...p.category, ar: e.target.value } }))
                }
              />
            </div>
            <div>
              <label className={labelCls}>{isRtl ? "التصنيف (إنجليزي)" : "Category (English)"}</label>
              <input
                dir="ltr"
                className={inputCls}
                value={editing.category.en}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, category: { ...p.category, en: e.target.value } }))
                }
              />
            </div>

            <div>
              <label className={labelCls}>{isRtl ? "تاريخ النشر" : "Publish Date"}</label>
              <input
                type="date"
                dir="ltr"
                className={inputCls}
                value={editing.publishedAt}
                onChange={(e) => setEditing((p) => ({ ...p, publishedAt: e.target.value }))}
              />
            </div>
            <div>
              <label className={labelCls}>{isRtl ? "الحالة" : "Status"}</label>
              <select
                className={inputCls}
                value={editing.status}
                onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="draft">{isRtl ? "مسودة (مخفي)" : "Draft (Hidden)"}</option>
                <option value="published">{isRtl ? "منشور (يظهر للزوار)" : "Published (Live)"}</option>
              </select>
            </div>

            <div>
              <label className={labelCls}>{isRtl ? "ملخص قصير (عربي)" : "Short Summary (Arabic)"}</label>
              <textarea
                rows={2}
                className={inputCls}
                value={editing.summary.ar}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, summary: { ...p.summary, ar: e.target.value } }))
                }
              />
            </div>
            <div>
              <label className={labelCls}>{isRtl ? "ملخص قصير (إنجليزي)" : "Short Summary (English)"}</label>
              <textarea
                rows={2}
                dir="ltr"
                className={inputCls}
                value={editing.summary.en}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, summary: { ...p.summary, en: e.target.value } }))
                }
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelCls}>
                {isRtl
                  ? "المحتوى (عربي) — ابدأ السطر بـ ## لعمل عنوان فرعي واضح"
                  : "Content (Arabic) — start a line with ## for a subheading"}
              </label>
              <textarea
                rows={6}
                className={inputCls}
                value={editing.content.ar}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, content: { ...p.content, ar: e.target.value } }))
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>
                {isRtl
                  ? "المحتوى (إنجليزي)"
                  : "Content (English)"}
              </label>
              <textarea
                rows={5}
                dir="ltr"
                className={inputCls}
                value={editing.content.en}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, content: { ...p.content, en: e.target.value } }))
                }
              />
            </div>

            {/* Optional Cover Image */}
            <div className="sm:col-span-2 rounded-2xl border border-slate-500/25 bg-navy-950/50 p-4">
              <label className={labelCls}>
                {isRtl ? "صورة الغلاف (اختيارية)" : "Cover Image (optional)"}
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleCoverUpload}
                className="hidden"
              />
              {editing.coverImage ? (
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <div className="relative h-28 w-44 overflow-hidden rounded-xl border border-white/15">
                    <img
                      src={editing.coverImage}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setEditing((p) => ({ ...p, coverImage: "" }))}
                      aria-label={isRtl ? "حذف صورة الغلاف" : "Remove cover"}
                      className="absolute end-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-navy-950/85 text-white hover:bg-red-500"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={uploadingCover}
                    onClick={() => fileRef.current?.click()}
                    className="rounded-xl border border-gold/45 bg-gold/15 px-3.5 py-2 text-xs font-bold text-gold hover:bg-gold hover:text-navy-950"
                  >
                    {uploadingCover
                      ? isRtl
                        ? "جاري الرفع..."
                        : "Uploading..."
                      : isRtl
                        ? "تغيير الصورة"
                        : "Change Image"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => fileRef.current?.click()}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-500/40 bg-navy-900/60 py-5 text-xs font-semibold text-slate-300 transition hover:border-gold/60 hover:text-gold"
                >
                  {uploadingCover ? (
                    <Loader2 className="h-5 w-5 animate-spin text-gold" />
                  ) : (
                    <ImagePlus className="h-5 w-5 text-gold" />
                  )}
                  <span>
                    {uploadingCover
                      ? isRtl
                        ? "جاري رفع الصورة..."
                        : "Uploading..."
                      : isRtl
                        ? "اضغط لرفع صورة غلاف (اختيارية)"
                        : "Tap to upload cover image (optional)"}
                  </span>
                </button>
              )}
              {coverError ? (
                <p className="mt-2 text-xs font-semibold text-red-300">{coverError}</p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="submit"
              disabled={uploadingCover}
              className="rounded-xl bg-gold px-5 py-2.5 text-xs font-bold text-navy-950 disabled:opacity-60"
            >
              {isRtl ? "اعتماد المقال" : "Apply Article"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-slate-500/35 px-5 py-2.5 text-xs font-semibold text-slate-300"
            >
              {isRtl ? "إلغاء" : "Cancel"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {articles.length === 0 ? (
          <div className="glass-panel rounded-2xl p-6 text-center text-xs text-slate-400 md:col-span-2">
            {isRtl ? "لا توجد مقالات حالياً." : "No articles added yet."}
          </div>
        ) : (
          articles.map((art) => (
            <div
              key={art.id}
              className="glass-panel flex flex-col justify-between gap-3 rounded-2xl p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      art.status === "published"
                        ? "border border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                        : "border border-slate-500/40 bg-slate-700/40 text-slate-300"
                    }`}
                  >
                    {art.status === "published"
                      ? isRtl
                        ? "منشور"
                        : "Published"
                      : isRtl
                        ? "مسودة"
                        : "Draft"}
                  </span>
                  {art.publishedAt ? (
                    <span className="font-mono text-[11px] text-slate-400">{art.publishedAt}</span>
                  ) : null}
                </div>
                <h4 className="mt-2 font-display text-sm font-bold text-white">
                  {isRtl ? art.title?.ar || art.title?.en : art.title?.en || art.title?.ar}
                </h4>
                {art.summary?.ar || art.summary?.en ? (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-300">
                    {isRtl ? art.summary?.ar || art.summary?.en : art.summary?.en || art.summary?.ar}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => openEdit(art)}
                  className="inline-flex items-center gap-1 rounded-lg border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold hover:bg-gold hover:text-navy-950"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{isRtl ? "تعديل" : "Edit"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(art.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-400/35 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-300 hover:bg-red-500 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{isRtl ? "حذف" : "Delete"}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
