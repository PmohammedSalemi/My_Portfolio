"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2, Upload, Wrench } from "lucide-react";
import { TOOL_ICON_KEYS, TOOL_ICON_MAP, getToolIconComponent, getToolName } from "@/lib/toolIcons";

const inputCls =
  "w-full rounded-xl border border-slate-500/30 bg-navy-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition focus:border-gold focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-semibold text-slate-300";

const EMPTY_TOOL = {
  id: "",
  name: { ar: "", en: "" },
  code: "TL",
  color: "#60A5FA",
  iconType: "library",
  iconName: "code2",
  imageUrl: "",
};

function moveItem(arr, index, delta) {
  const next = index + delta;
  if (next < 0 || next >= arr.length) return;
  const [removed] = arr.splice(index, 1);
  arr.splice(next, 0, removed);
}

function ToolPreview({ tool }) {
  const color = tool.color || "#60A5FA";
  if (tool.iconType === "image" && tool.imageUrl) {
    return (
      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-navy-900 p-1.5">
        <img src={tool.imageUrl} alt="" className="h-full w-full object-contain" />
      </span>
    );
  }
  if (tool.iconType === "library" && tool.iconName) {
    const Icon = getToolIconComponent(tool.iconName);
    return (
      <span
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-navy-900"
        style={{ color }}
      >
        <Icon className="h-6 w-6" />
      </span>
    );
  }
  return (
    <span
      dir="ltr"
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-navy-900 font-mono text-sm font-bold"
      style={{ color }}
    >
      {tool.code || "TL"}
    </span>
  );
}

export default function ToolsTab({ draft, mutateDraft, lang, flash }) {
  const isAr = lang === "ar";
  const tools = draft.masteredTools || [];
  const fileRef = useRef(null);

  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);

  const rememberMsg = isAr
    ? "اضغط «حفظ التغييرات» بالأعلى لحفظ التعديل في data.json."
    : "Click 'Save Changes' at the top to persist updates to data.json.";

  const openNew = () => {
    setEditing({ ...EMPTY_TOOL, id: `tool-${Date.now()}` });
  };

  const openEdit = (tool) => {
    setEditing({
      id: tool.id || `tool-${Date.now()}`,
      name:
        typeof tool.name === "string"
          ? { ar: tool.name, en: tool.name }
          : { ar: tool.name?.ar || "", en: tool.name?.en || "" },
      code: tool.code || "TL",
      color: tool.color || "#60A5FA",
      iconType: tool.iconType || (tool.imageUrl ? "image" : tool.iconName ? "library" : "code"),
      iconName: tool.iconName || "code2",
      imageUrl: tool.imageUrl || "",
      skillGroupIds: Array.isArray(tool.skillGroupIds) ? tool.skillGroupIds : [],
    });
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("target", "tool");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        flash(isAr ? "تعذر رفع الصورة (JPG/PNG/WebP أقل من 5MB)." : "Upload failed.", "err");
        return;
      }
      setEditing((prev) => ({ ...prev, iconType: "image", imageUrl: json.url }));
      flash(isAr ? "تم رفع أيقونة الأداة ✓" : "Tool icon uploaded ✓", "ok");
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
      name: {
        ar: editing.name.ar.trim() || editing.name.en.trim(),
        en: editing.name.en.trim() || editing.name.ar.trim(),
      },
      code: (editing.code || editing.name.en || "TL").slice(0, 3).toUpperCase(),
    };
    mutateDraft((d) => {
      if (!Array.isArray(d.masteredTools)) d.masteredTools = [];
      const idx = d.masteredTools.findIndex((t) => t.id === finalized.id);
      if (idx >= 0) {
        d.masteredTools[idx] = finalized;
      } else {
        d.masteredTools.push(finalized);
      }
    });
    setEditing(null);
    flash(rememberMsg, "ok");
  };

  const handleDelete = (idx) => {
    const ok = window.confirm(
      isAr ? "هل تريد حذف هذه الأداة؟" : "Delete this tool?"
    );
    if (!ok) return;
    mutateDraft((d) => {
      d.masteredTools.splice(idx, 1);
    });
    flash(rememberMsg, "ok");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <Wrench className="h-5 w-5 text-gold" />
            <span>{isAr ? "إدارة الأدوات التي أتقنها" : "Manage Tools I Master"}</span>
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {isAr
              ? "أضف أداة، احذفها، عدّل اسمها بالعربي والإنجليزي، وغيّر أيقونتها من مكتبة الأيقونات الجاهزة أو برفع صورة من جهازك."
              : "Add, edit, delete, reorder tools, and pick a ready-made icon or upload a custom image icon."}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-rich to-gold px-4 py-2.5 text-xs font-bold text-navy-950 shadow-glow-gold"
        >
          <Plus className="h-4 w-4" />
          <span>{isAr ? "إضافة أداة جديدة" : "Add New Tool"}</span>
        </button>
      </div>

      {/* Editor Panel */}
      {editing ? (
        <form
          onSubmit={applyEdit}
          className="glass-panel-strong space-y-5 rounded-2xl border-gold/40 p-6"
        >
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-lg font-bold text-gold">
              {tools.some((t) => t.id === editing.id)
                ? isAr ? "تعديل الأداة" : "Edit Tool"
                : isAr ? "أداة جديدة" : "New Tool"}
            </h3>
            <div className="flex items-center gap-3 rounded-xl border border-slate-500/20 bg-navy-950/70 px-3 py-2">
              <ToolPreview tool={editing} />
              <span className="text-xs font-semibold text-white">
                {editing.name[lang] || editing.name.en || editing.name.ar || (isAr ? "معاينة" : "Preview")}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={labelCls}>{isAr ? "اسم الأداة (عربي)" : "Tool Name (AR)"}</label>
              <input
                required
                className={inputCls}
                value={editing.name.ar}
                onChange={(e) => setEditing((p) => ({ ...p, name: { ...p.name, ar: e.target.value } }))}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "اسم الأداة (إنجليزي)" : "Tool Name (EN)"}</label>
              <input
                required
                dir="ltr"
                className={inputCls}
                value={editing.name.en}
                onChange={(e) => setEditing((p) => ({ ...p, name: { ...p.name, en: e.target.value } }))}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "نوع الأيقونة" : "Icon Type"}</label>
              <select
                className={inputCls}
                value={editing.iconType}
                onChange={(e) => setEditing((p) => ({ ...p, iconType: e.target.value }))}
              >
                <option value="library">{isAr ? "أيقونة جاهزة من المكتبة" : "Icon Library"}</option>
                <option value="image">{isAr ? "رفع صورة أيقونة" : "Uploaded Image"}</option>
                <option value="code">{isAr ? "رمز مختصر (حرفين)" : "Monogram Code"}</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>{isAr ? "اللون" : "Icon Color"}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={editing.color}
                  onChange={(e) => setEditing((p) => ({ ...p, color: e.target.value }))}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-slate-500/30 bg-navy-950 p-0.5"
                />
                <input
                  dir="ltr"
                  className={inputCls}
                  value={editing.color}
                  onChange={(e) => setEditing((p) => ({ ...p, color: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {editing.iconType === "code" ? (
            <div className="max-w-xs">
              <label className={labelCls}>{isAr ? "الرمز المختصر (2–3 أحرف)" : "Short Code (2-3 chars)"}</label>
              <input
                dir="ltr"
                maxLength={3}
                className={inputCls}
                value={editing.code}
                onChange={(e) => setEditing((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
              />
            </div>
          ) : null}

          {editing.iconType === "image" ? (
            <div>
              <label className={labelCls}>{isAr ? "رابط صورة الأيقونة أو ارفع صورة" : "Icon Image URL or Upload"}</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  dir="ltr"
                  className={inputCls}
                  placeholder="/api/media/uploads/..."
                  value={editing.imageUrl}
                  onChange={(e) => setEditing((p) => ({ ...p, imageUrl: e.target.value }))}
                />
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleUploadImage}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-gold/45 bg-gold/15 px-4 py-2 text-xs font-bold text-gold hover:bg-gold hover:text-navy-950"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? "..." : isAr ? "رفع صورة من الجهاز" : "Upload Icon"}</span>
                </button>
              </div>
            </div>
          ) : null}

          {editing.iconType === "library" ? (
            <div>
              <label className={labelCls}>{isAr ? "اختر أيقونة من المكتبة" : "Pick an Icon"}</label>
              <div className="grid grid-cols-6 gap-2 rounded-2xl border border-slate-500/25 bg-navy-950/70 p-3 sm:grid-cols-9 md:grid-cols-12">
                {TOOL_ICON_KEYS.map((key) => {
                  const { Icon, label } = TOOL_ICON_MAP[key];
                  const active = editing.iconName === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      title={label}
                      onClick={() => setEditing((p) => ({ ...p, iconName: key }))}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                        active
                          ? "border-gold bg-gold/20 text-gold shadow-glow-gold"
                          : "border-slate-500/20 bg-navy-900 text-slate-300 hover:border-electric hover:text-white"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="flex gap-2.5">
            <button type="submit" className="rounded-xl bg-gold px-5 py-2.5 text-xs font-bold text-navy-950">
              {isAr ? "اعتماد الأداة" : "Apply Tool"}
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

      {/* Tools Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool, idx) => (
          <div
            key={tool.id || idx}
            className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-3.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <ToolPreview tool={tool} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">
                  {getToolName(tool, lang)}
                </p>
                <p className="truncate font-mono text-[10px] text-slate-400">
                  {tool.iconType === "image"
                    ? isAr ? "صورة مخصصة" : "Custom Image"
                    : tool.iconType === "library"
                      ? `${isAr ? "أيقونة" : "Icon"}: ${tool.iconName}`
                      : `${isAr ? "رمز" : "Code"}: ${tool.code}`}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => mutateDraft((d) => moveItem(d.masteredTools, idx, -1))}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === tools.length - 1}
                onClick={() => mutateDraft((d) => moveItem(d.masteredTools, idx, 1))}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(tool)}
                className="rounded-lg p-1.5 text-electric-bright hover:bg-electric/20"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(idx)}
                className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
