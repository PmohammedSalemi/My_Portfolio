"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Layers, Plus, Trash2 } from "lucide-react";

const EMPTY_PRINCIPLE = {
  id: "",
  title: { ar: "", en: "" },
  desc: { ar: "", en: "" },
};

export default function WorkPrinciplesTab({ draft, mutateDraft, isRtl, inputCls, labelCls }) {
  const [editing, setEditing] = useState(null);
  const principles = Array.isArray(draft?.workPrinciples) ? draft.workPrinciples : [];

  const openNew = () => {
    setEditing({
      ...structuredClone(EMPTY_PRINCIPLE),
      id: `wp-${Date.now()}`,
    });
  };

  const openEdit = (item) => {
    setEditing({
      id: item.id,
      title: { ar: item.title?.ar || "", en: item.title?.en || "" },
      desc: { ar: item.desc?.ar || "", en: item.desc?.en || "" },
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.ar.trim() && !editing.title.en.trim()) return;

    mutateDraft((d) => {
      const list = Array.isArray(d.workPrinciples) ? [...d.workPrinciples] : [];
      const idx = list.findIndex((x) => x.id === editing.id);
      if (idx >= 0) list[idx] = editing;
      else list.push(editing);
      d.workPrinciples = list;
    });
    setEditing(null);
  };

  const handleDelete = (id) => {
    mutateDraft((d) => {
      d.workPrinciples = (d.workPrinciples || []).filter((x) => x.id !== id);
    });
  };

  const moveItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= principles.length) return;
    mutateDraft((d) => {
      const list = [...(d.workPrinciples || [])];
      const [moved] = list.splice(index, 1);
      list.splice(target, 0, moved);
      d.workPrinciples = list;
    });
  };

  return (
    <div className="space-y-5">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <Layers className="h-5 w-5 text-gold" />
            <span>{isRtl ? "قسم كيف أشتغل (مبادئ العمل)" : "How I Work (Principles)"}</span>
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {isRtl
              ? "أضف وعدّل واحذف وغيّر ترتيب بطاقات المبادئ التي تظهر في قسم كيف أشتغل."
              : "Add, edit, delete, and reorder principle cards shown in How I Work."}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-gold-rich to-gold px-4 py-2 text-xs font-bold text-navy-950 shadow-glow-gold"
        >
          <Plus className="h-4 w-4" />
          <span>{isRtl ? "إضافة مبدأ" : "Add Principle"}</span>
        </button>
      </div>

      {editing ? (
        <form
          onSubmit={handleSave}
          className="glass-panel-strong space-y-4 rounded-2xl border-gold/40 p-6"
        >
          <h3 className="font-display text-base font-bold text-gold">
            {principles.some((p) => p.id === editing.id)
              ? isRtl
                ? "تعديل المبدأ"
                : "Edit Principle"
              : isRtl
                ? "مبدأ جديد"
                : "New Principle"}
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
              <label className={labelCls}>{isRtl ? "الشرح المختصر (عربي)" : "Description (Arabic)"}</label>
              <textarea
                rows={2}
                required
                className={inputCls}
                value={editing.desc.ar}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, desc: { ...p.desc, ar: e.target.value } }))
                }
              />
            </div>
            <div>
              <label className={labelCls}>{isRtl ? "الشرح المختصر (إنجليزي)" : "Description (English)"}</label>
              <textarea
                rows={2}
                dir="ltr"
                className={inputCls}
                value={editing.desc.en}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, desc: { ...p.desc, en: e.target.value } }))
                }
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="submit"
              className="rounded-xl bg-gold px-5 py-2.5 text-xs font-bold text-navy-950"
            >
              {isRtl ? "اعتماد المبدأ" : "Apply Principle"}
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

      <div className="space-y-3">
        {principles.length === 0 ? (
          <div className="glass-panel rounded-2xl p-6 text-center text-xs text-slate-400">
            {isRtl ? "لا توجد مبادئ مضافة بعد." : "No principles added yet."}
          </div>
        ) : (
          principles.map((item, idx) => (
            <div
              key={item.id}
              className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gold/15 font-mono text-xs font-bold text-gold">
                    {idx + 1}
                  </span>
                  <h4 className="truncate font-display text-sm font-bold text-white">
                    {isRtl ? item.title?.ar || item.title?.en : item.title?.en || item.title?.ar}
                  </h4>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {isRtl ? item.desc?.ar || item.desc?.en : item.desc?.en || item.desc?.ar}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  aria-label={isRtl ? "تحريك للأعلى" : "Move up"}
                  className="rounded-lg border border-slate-500/30 p-2 text-slate-300 transition hover:border-gold hover:text-gold disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === principles.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  aria-label={isRtl ? "تحريك للأسفل" : "Move down"}
                  className="rounded-lg border border-slate-500/30 p-2 text-slate-300 transition hover:border-gold hover:text-gold disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  aria-label={isRtl ? "تعديل" : "Edit"}
                  className="inline-flex items-center gap-1 rounded-lg border border-gold/40 bg-gold/10 px-2.5 py-2 text-xs font-bold text-gold transition hover:bg-gold hover:text-navy-950"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  aria-label={isRtl ? "حذف" : "Delete"}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-400/35 bg-red-500/10 px-2.5 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
