"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, FolderPlus, Plus, Trash2 } from "lucide-react";

const inputCls =
  "w-full rounded-xl border border-slate-500/30 bg-navy-950/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 transition focus:border-gold focus:outline-none";
const labelCls = "mb-1 block text-[11px] font-semibold text-slate-300";

function moveItem(arr, index, delta) {
  const next = index + delta;
  if (next < 0 || next >= arr.length) return;
  const [removed] = arr.splice(index, 1);
  arr.splice(next, 0, removed);
}

export default function SkillsTab({ draft, mutateDraft, lang, flash }) {
  const isAr = lang === "ar";
  const categories = draft.skillCategories || [];

  // Add category form
  const [showNewCat, setShowNewCat] = useState(false);
  const [catAr, setCatAr] = useState("");
  const [catEn, setCatEn] = useState("");
  const [catFile, setCatFile] = useState("");
  const [catAccent, setCatAccent] = useState("blue");

  // Quick add skill form
  const [skillCatId, setSkillCatId] = useState(categories[0]?.id || "");
  const [newSkillAr, setNewSkillAr] = useState("");
  const [newSkillEn, setNewSkillEn] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState(85);

  const rememberMsg = isAr
    ? "اضغط «حفظ التغييرات» بالأعلى لحفظ التعديل في data.json."
    : "Click 'Save Changes' at the top to persist updates to data.json.";

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!catAr.trim() && !catEn.trim()) return;
    const id = `cat-${Date.now()}`;
    const safeFile =
      catFile.trim() ||
      `${(catEn.trim() || "skills").toLowerCase().replace(/[^a-z0-9]+/g, "_")}.code`;
    mutateDraft((d) => {
      d.skillCategories.push({
        id,
        file: safeFile,
        accent: catAccent,
        title: {
          ar: catAr.trim() || catEn.trim(),
          en: catEn.trim() || catAr.trim(),
        },
        skills: [],
      });
    });
    setSkillCatId(id);
    setCatAr("");
    setCatEn("");
    setCatFile("");
    setCatAccent("blue");
    setShowNewCat(false);
    flash(rememberMsg, "ok");
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillAr.trim() && !newSkillEn.trim()) return;
    const targetId = categories.some((c) => c.id === skillCatId) ? skillCatId : categories[0]?.id;
    if (!targetId) return;
    mutateDraft((d) => {
      const cat = d.skillCategories.find((c) => c.id === targetId);
      if (cat) {
        cat.skills.push({
          name: {
            ar: newSkillAr.trim() || newSkillEn.trim(),
            en: newSkillEn.trim() || newSkillAr.trim(),
          },
          level: Math.max(1, Math.min(100, Number(newSkillLevel) || 80)),
        });
      }
    });
    setNewSkillAr("");
    setNewSkillEn("");
    setNewSkillLevel(85);
    flash(rememberMsg, "ok");
  };

  const handleDeleteCategory = (idx, title) => {
    const ok = window.confirm(
      isAr
        ? `هل تريد حذف الفئة «${title}» وجميع المهارات بداخلها؟`
        : `Delete category "${title}" and all skills inside it?`
    );
    if (!ok) return;
    mutateDraft((d) => {
      d.skillCategories.splice(idx, 1);
    });
    flash(rememberMsg, "ok");
  };

  return (
    <div className="space-y-6">
      {/* Header + Add Category Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            {isAr ? "إدارة فئات المهارات والمهارات" : "Manage Skill Categories & Skills"}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {isAr
              ? "أضف عناوين رئيسية/فئات جديدة تحت «مهاراتي التقنية والتجارية»، عدّل أسماءها بالعربي والإنجليزي، أعد ترتيبها، وتحكم بكل مهارة داخلها."
              : "Add new headings/categories, edit bilingual names, reorder categories, and add/edit/delete every skill inside."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewCat((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-rich to-gold px-4 py-2.5 text-xs font-bold text-navy-950 shadow-glow-gold"
        >
          <FolderPlus className="h-4 w-4" />
          <span>{isAr ? "إضافة فئة / عنوان رئيسي جديد" : "Add New Category"}</span>
        </button>
      </div>

      {/* New Category Form */}
      {showNewCat ? (
        <form
          onSubmit={handleAddCategory}
          className="glass-panel-strong space-y-4 rounded-2xl border-gold/40 p-5"
        >
          <h3 className="text-sm font-bold text-gold">
            {isAr ? "فئة مهارات جديدة" : "New Skill Category"}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={labelCls}>{isAr ? "اسم الفئة (عربي)" : "Title (Arabic)"}</label>
              <input
                required
                className={inputCls}
                placeholder={isAr ? "مثال: تطوير تطبيقات Flutter" : "Arabic title"}
                value={catAr}
                onChange={(e) => setCatAr(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "اسم الفئة (إنجليزي)" : "Title (English)"}</label>
              <input
                required
                dir="ltr"
                className={inputCls}
                placeholder="e.g. Cloud & DevOps"
                value={catEn}
                onChange={(e) => setCatEn(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "اسم الملف في البطاقة" : "Window Tab Label"}</label>
              <input
                dir="ltr"
                className={inputCls}
                placeholder="devops.yml"
                value={catFile}
                onChange={(e) => setCatFile(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "اللون" : "Accent"}</label>
              <select
                className={inputCls}
                value={catAccent}
                onChange={(e) => setCatAccent(e.target.value)}
              >
                <option value="blue">Blue</option>
                <option value="cyan">Cyan</option>
                <option value="gold">Gold</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-xl bg-gold px-5 py-2 text-xs font-bold text-navy-950"
            >
              {isAr ? "إضافة الفئة" : "Create Category"}
            </button>
            <button
              type="button"
              onClick={() => setShowNewCat(false)}
              className="rounded-xl border border-slate-500/35 px-4 py-2 text-xs text-slate-300"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
          </div>
        </form>
      ) : null}

      {/* Quick Add Skill Form */}
      {categories.length > 0 ? (
        <form
          onSubmit={handleAddSkill}
          className="glass-panel space-y-4 rounded-2xl border-gold/25 p-5"
        >
          <h3 className="text-sm font-bold text-white">
            {isAr ? "إضافة مهارة جديدة داخل فئة" : "Add Skill to Category"}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={labelCls}>{isAr ? "اختر الفئة" : "Category"}</label>
              <select
                className={inputCls}
                value={categories.some((c) => c.id === skillCatId) ? skillCatId : categories[0].id}
                onChange={(e) => setSkillCatId(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title?.[lang] || c.title?.ar || c.title?.en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>{isAr ? "اسم المهارة (عربي)" : "Skill Name (AR)"}</label>
              <input
                className={inputCls}
                placeholder={isAr ? "مثال: تطوير تطبيقات فلاتر" : "Arabic name"}
                value={newSkillAr}
                onChange={(e) => setNewSkillAr(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>{isAr ? "اسم المهارة (إنجليزي)" : "Skill Name (EN)"}</label>
              <input
                dir="ltr"
                className={inputCls}
                placeholder="e.g. Flutter"
                value={newSkillEn}
                onChange={(e) => setNewSkillEn(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>
                {isAr ? "نسبة الإتقان" : "Proficiency"}:{" "}
                <span className="font-mono text-gold">{newSkillLevel}%</span>
              </label>
              <input
                type="range"
                min={1}
                max={100}
                value={newSkillLevel}
                onChange={(e) => setNewSkillLevel(Number(e.target.value))}
                className="mt-2.5 w-full accent-gold"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-electric px-4 py-2 text-xs font-bold text-white hover:bg-electric-deep"
          >
            <Plus className="h-4 w-4" />
            <span>{isAr ? "إضافة المهارة" : "Add Skill"}</span>
          </button>
        </form>
      ) : null}

      {/* Editable Category Cards */}
      <div className="space-y-4">
        {categories.map((cat, cIdx) => {
          const catTitle =
            typeof cat.title === "string"
              ? { ar: cat.title, en: cat.title }
              : { ar: cat.title?.ar || "", en: cat.title?.en || "" };

          return (
            <div key={cat.id} className="glass-panel rounded-2xl p-5">
              {/* Category Header Controls */}
              <div className="flex flex-wrap items-end gap-3 border-b border-slate-500/20 pb-4">
                <div className="min-w-[160px] flex-1">
                  <label className={labelCls}>{isAr ? "عنوان الفئة (عربي)" : "Category (AR)"}</label>
                  <input
                    className={inputCls}
                    value={catTitle.ar}
                    onChange={(e) =>
                      mutateDraft((d) => {
                        const t = d.skillCategories[cIdx];
                        t.title = { ...(typeof t.title === "string" ? { ar: t.title, en: t.title } : t.title), ar: e.target.value };
                      })
                    }
                  />
                </div>
                <div className="min-w-[160px] flex-1">
                  <label className={labelCls}>{isAr ? "عنوان الفئة (إنجليزي)" : "Category (EN)"}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={catTitle.en}
                    onChange={(e) =>
                      mutateDraft((d) => {
                        const t = d.skillCategories[cIdx];
                        t.title = { ...(typeof t.title === "string" ? { ar: t.title, en: t.title } : t.title), en: e.target.value };
                      })
                    }
                  />
                </div>
                <div className="w-32">
                  <label className={labelCls}>{isAr ? "اسم التبويب" : "File Label"}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={cat.file || ""}
                    onChange={(e) =>
                      mutateDraft((d) => {
                        d.skillCategories[cIdx].file = e.target.value;
                      })
                    }
                  />
                </div>
                <div className="w-24">
                  <label className={labelCls}>{isAr ? "اللون" : "Accent"}</label>
                  <select
                    className={inputCls}
                    value={cat.accent || "blue"}
                    onChange={(e) =>
                      mutateDraft((d) => {
                        d.skillCategories[cIdx].accent = e.target.value;
                      })
                    }
                  >
                    <option value="blue">Blue</option>
                    <option value="cyan">Cyan</option>
                    <option value="gold">Gold</option>
                  </select>
                </div>
                <div className="flex items-center gap-1.5 pb-0.5">
                  <button
                    type="button"
                    disabled={cIdx === 0}
                    onClick={() => mutateDraft((d) => moveItem(d.skillCategories, cIdx, -1))}
                    title={isAr ? "تحريك للأعلى" : "Move up"}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-500/30 bg-navy-900 text-slate-200 hover:border-gold hover:text-gold disabled:opacity-35"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={cIdx === categories.length - 1}
                    onClick={() => mutateDraft((d) => moveItem(d.skillCategories, cIdx, 1))}
                    title={isAr ? "تحريك للأسفل" : "Move down"}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-500/30 bg-navy-900 text-slate-200 hover:border-gold hover:text-gold disabled:opacity-35"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cIdx, catTitle[lang] || catTitle.ar)}
                    title={isAr ? "حذف الفئة" : "Delete category"}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Skills Inside Category */}
              <div className="mt-4 space-y-2">
                {(cat.skills || []).map((sk, sIdx) => {
                  const skName =
                    typeof sk.name === "string"
                      ? { ar: sk.name, en: sk.name }
                      : { ar: sk.name?.ar || "", en: sk.name?.en || "" };
                  return (
                    <div
                      key={`${cat.id}-sk-${sIdx}`}
                      className="grid items-center gap-2 rounded-xl border border-slate-500/20 bg-navy-950/60 p-2.5 sm:grid-cols-12"
                    >
                      <input
                        className={`${inputCls} text-xs sm:col-span-4`}
                        placeholder={isAr ? "اسم المهارة (عربي)" : "Name (AR)"}
                        value={skName.ar}
                        onChange={(e) =>
                          mutateDraft((d) => {
                            const s = d.skillCategories[cIdx].skills[sIdx];
                            s.name = {
                              ...(typeof s.name === "string" ? { ar: s.name, en: s.name } : s.name),
                              ar: e.target.value,
                            };
                          })
                        }
                      />
                      <input
                        dir="ltr"
                        className={`${inputCls} text-xs sm:col-span-4`}
                        placeholder="Name (EN)"
                        value={skName.en}
                        onChange={(e) =>
                          mutateDraft((d) => {
                            const s = d.skillCategories[cIdx].skills[sIdx];
                            s.name = {
                              ...(typeof s.name === "string" ? { ar: s.name, en: s.name } : s.name),
                              en: e.target.value,
                            };
                          })
                        }
                      />
                      <div className="flex items-center gap-1.5 sm:col-span-2">
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={sk.level}
                          onChange={(e) =>
                            mutateDraft((d) => {
                              d.skillCategories[cIdx].skills[sIdx].level = Math.max(
                                1,
                                Math.min(100, Number(e.target.value) || 0)
                              );
                            })
                          }
                          className="w-full rounded-lg border border-slate-500/30 bg-navy-900 px-2 py-2 text-center font-mono text-xs text-gold"
                        />
                        <span className="font-mono text-xs text-slate-400">%</span>
                      </div>
                      <div className="flex items-center justify-end gap-1 sm:col-span-2">
                        <button
                          type="button"
                          disabled={sIdx === 0}
                          onClick={() =>
                            mutateDraft((d) => moveItem(d.skillCategories[cIdx].skills, sIdx, -1))
                          }
                          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={sIdx === cat.skills.length - 1}
                          onClick={() =>
                            mutateDraft((d) => moveItem(d.skillCategories[cIdx].skills, sIdx, 1))
                          }
                          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            mutateDraft((d) => {
                              d.skillCategories[cIdx].skills.splice(sIdx, 1);
                            })
                          }
                          className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {(cat.skills || []).length === 0 ? (
                  <p className="py-2 text-center text-xs text-slate-500">
                    {isAr ? "لا توجد مهارات في هذه الفئة بعد." : "No skills in this category yet."}
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
