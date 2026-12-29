import { normalizeCertificate, sortCertificates } from "./certificates";

/**
 * Builds normalized CV and Portfolio export payloads so edits made in Admin
 * immediately flow into PDF, DOCX, and PNG exports in both Arabic and English.
 */

export function buildDefaultCvData(data) {
  const info = data?.personalInfo || {};
  return {
    fullName: {
      ar: info.name?.ar || "محمد عبده السالمي",
      en: info.name?.en || "Mohammed Abdo Al-Salmi",
    },
    jobTitle: {
      ar: info.jobTitle?.ar || "أخصائي علوم حاسب | مطوّر ومصمم ويب | مطوّر تطبيقات فلاتر",
      en: info.jobTitle?.en || "Computer Science Specialist | Web & Flutter Developer",
    },
    education: {
      ar: "بكالوريوس علوم الحاسب — جامعة ذمار (كلية الحاسبات والمعلوماتية) • تقدير جيد جداً 87%",
      en: "B.Sc. in Computer Science — Dhamar University (Faculty of Computers & Informatics) • Very Good 87%",
    },
    summary: {
      ar: "أخصائي علوم حاسب ومطوّر تطبيقات Flutter ومواقع ويب حديثة مقيم في الرياض، شغوف بتحويل الأفكار إلى منتجات رقمية عالية الأداء تجمع بين الأساس الهندسي المتين والتصميم العصري وتقنيات الذكاء الاصطناعي وتحليل البيانات.",
      en: "Computer Science specialist, Flutter mobile developer, and modern web designer based in Riyadh, Saudi Arabia. Passionate about turning real-world ideas into high-performance digital products combining solid engineering, refined UI/UX, BI analytics, and AI workflows.",
    },
    highlights: {
      ar: [
        "تطوير أكثر من 10 مشاريع حقيقية تشمل تطبيقات Flutter ومواقع ويب ولوحات Power BI.",
        "خبرة عملية في تصميم وتنفيذ أكثر من 443 مشروع دعاية وتصميم جرافيك وخدمة أكثر من 638 عميلاً.",
        "دبلوم حاسوب ودبلوم سكرتارية ودبلوم لغة إنجليزية بالإضافة إلى التخصص الأكاديمي في علوم الحاسب.",
      ],
      en: [
        "Delivered 10+ real-world projects across Flutter apps, bilingual web platforms, and Power BI dashboards.",
        "Hands-on experience delivering 443+ graphic design & advertising projects serving 638+ clients.",
        "Completed diplomas in Computer Science Tools, Secretarial Studies, and English alongside B.Sc. in CS.",
      ],
    },
    languages: [
      {
        name: { ar: "العربية", en: "Arabic" },
        level: { ar: "اللغة الأم", en: "Native" },
      },
      {
        name: { ar: "الإنجليزية", en: "English" },
        level: { ar: "جيد جداً", en: "Very Good" },
      },
    ],
    portfolioSummary: {
      ar: "أقدّم في ملف الأعمال هذا نظرة شاملة ومنظمة على خبراتي، مهاراتي التقنية والتجارية، أبرز المشاريع المنفّذة، الشهادات، وآراء العملاء والشركاء الذين سعدت بالتعاون معهم.",
      en: "This portfolio presents a structured overview of my professional journey, technical and business skill sets, selected delivered projects, certifications, and client testimonials.",
    },
    selectedProjectsCount: 6,
    showProfilePhoto: true,
    showCertificates: true,
    showProjects: true,
    showHighlights: true,
    footerNote: {
      ar: "السيرة الذاتية المحدّثة — الرياض، المملكة العربية السعودية",
      en: "Updated Curriculum Vitae — Riyadh, Saudi Arabia",
    },
  };
}

export function normalizePortfolioData(raw) {
  if (!raw || typeof raw !== "object") return raw;
  const fallbackCv = buildDefaultCvData(raw);
  const existingCv = raw.cv && typeof raw.cv === "object" ? raw.cv : {};

  const cv = {
    ...fallbackCv,
    ...existingCv,
    fullName: {
      ar: existingCv.fullName?.ar || fallbackCv.fullName.ar,
      en: existingCv.fullName?.en || fallbackCv.fullName.en,
    },
    jobTitle: {
      ar: existingCv.jobTitle?.ar || fallbackCv.jobTitle.ar,
      en: existingCv.jobTitle?.en || fallbackCv.jobTitle.en,
    },
    education: {
      ar: existingCv.education?.ar || fallbackCv.education.ar,
      en: existingCv.education?.en || fallbackCv.education.en,
    },
    summary: {
      ar: existingCv.summary?.ar || fallbackCv.summary.ar,
      en: existingCv.summary?.en || fallbackCv.summary.en,
    },
    portfolioSummary: {
      ar: existingCv.portfolioSummary?.ar || existingCv.summary?.ar || fallbackCv.portfolioSummary.ar,
      en: existingCv.portfolioSummary?.en || existingCv.summary?.en || fallbackCv.portfolioSummary.en,
    },
    highlights: {
      ar: Array.isArray(existingCv.highlights?.ar) ? existingCv.highlights.ar : fallbackCv.highlights.ar,
      en: Array.isArray(existingCv.highlights?.en) ? existingCv.highlights.en : fallbackCv.highlights.en,
    },
    languages: Array.isArray(existingCv.languages) && existingCv.languages.length > 0
      ? existingCv.languages
      : fallbackCv.languages,
    footerNote: {
      ar: existingCv.footerNote?.ar || fallbackCv.footerNote.ar,
      en: existingCv.footerNote?.en || fallbackCv.footerNote.en,
    },
  };

  const masteredTools = (Array.isArray(raw.masteredTools) ? raw.masteredTools : []).map(
    (tool, idx) => {
      const nameObj =
        typeof tool.name === "string"
          ? { ar: tool.name, en: tool.name }
          : {
              ar: tool.name?.ar || tool.name?.en || "",
              en: tool.name?.en || tool.name?.ar || "",
            };
      return {
        id: tool.id || `tool-${idx}-${String(nameObj.en || nameObj.ar).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        name: nameObj,
        code: tool.code || String(nameObj.en || nameObj.ar).slice(0, 2).toUpperCase(),
        color: tool.color || "#1E63FF",
        iconType: tool.iconType || (tool.imageUrl ? "image" : tool.iconName ? "library" : "code"),
        iconName: tool.iconName || "code2",
        imageUrl: tool.imageUrl || "",
        skillGroupIds: Array.isArray(tool.skillGroupIds) ? tool.skillGroupIds : [],
      };
    }
  );

  const testimonials = (Array.isArray(raw.testimonials) ? raw.testimonials : []).map(
    (item, idx) => ({
      ...item,
      id: item.id || `test-${idx + 1}`,
      rating: typeof item.rating === "number" ? Math.max(1, Math.min(5, Math.round(item.rating))) : 5,
      photo: item.photo || "",
    })
  );

  const skillCategories = (Array.isArray(raw.skillCategories) ? raw.skillCategories : []).map(
    (cat, idx) => ({
      ...cat,
      id: cat.id || `cat-${idx + 1}`,
      file: cat.file || `${cat.id || "skills"}.code`,
      accent: cat.accent || "blue",
      title:
        typeof cat.title === "string"
          ? { ar: cat.title, en: cat.title }
          : { ar: cat.title?.ar || cat.title?.en || "", en: cat.title?.en || cat.title?.ar || "" },
      skills: (Array.isArray(cat.skills) ? cat.skills : []).map((sk) => ({
        name:
          typeof sk.name === "string"
            ? { ar: sk.name, en: sk.name }
            : { ar: sk.name?.ar || sk.name?.en || "", en: sk.name?.en || sk.name?.ar || "" },
        level: Math.max(1, Math.min(100, Number(sk.level) || 80)),
      })),
    })
  );

  const certificates = sortCertificates(
    (Array.isArray(raw.certificates) ? raw.certificates : []).map((cert, idx) =>
      normalizeCertificate(cert, idx)
    )
  );

  const normalizeBilingual = (val) => {
    if (typeof val === "string") return { ar: val, en: val };
    return {
      ar: val?.ar || "",
      en: val?.en || "",
    };
  };

  const validStatuses = new Set(["", "live", "in_progress", "completed"]);

  const projects = (Array.isArray(raw.projects) ? raw.projects : []).map((proj, idx) => {
    const rawMetrics = Array.isArray(proj.metrics) ? proj.metrics : [];
    const metrics = rawMetrics
      .map((m) => ({
        value: typeof m?.value === "string" ? m.value : String(m?.value ?? ""),
        label: normalizeBilingual(m?.label),
      }))
      .filter((m) => m.value.trim() || m.label.ar.trim() || m.label.en.trim());

    const rawTestimonial = proj.testimonial && typeof proj.testimonial === "object" ? proj.testimonial : {};

    return {
      ...proj,
      id: proj.id || `proj-${idx + 1}`,
      role: normalizeBilingual(proj.role),
      date: typeof proj.date === "string" ? proj.date : "",
      status: validStatuses.has(proj.status) ? proj.status : "",
      designDecision: normalizeBilingual(proj.designDecision),
      constraintProblem: normalizeBilingual(proj.constraintProblem),
      limitations: normalizeBilingual(proj.limitations),
      metrics,
      testimonial: {
        quote: normalizeBilingual(rawTestimonial.quote),
        clientName: normalizeBilingual(rawTestimonial.clientName),
      },
    };
  });

  const personalInfo = {
    ...(raw.personalInfo || {}),
    heroPositioning: {
      ar:
        raw.personalInfo?.heroPositioning?.ar ??
        "الواجهة الجميلة ما تكفي، لازم تشتغل وتنباع",
      en:
        raw.personalInfo?.heroPositioning?.en ??
        "A pretty interface isn't enough — it has to work and sell",
      highlightAr: raw.personalInfo?.heroPositioning?.highlightAr ?? "وتنباع",
      highlightEn: raw.personalInfo?.heroPositioning?.highlightEn ?? "sell",
    },
  };

  const DEFAULT_WORK_PRINCIPLES = [
    {
      id: "wp-1",
      title: { ar: "التصميم قبل الكود", en: "Design Before Code" },
      desc: {
        ar: "أخذ موافقة العميل على النموذج أولًا قبل كتابة سطر كود واحد.",
        en: "Getting client approval on the prototype first before writing code.",
      },
    },
    {
      id: "wp-2",
      title: { ar: "اختبار على مقاسات الشاشات", en: "Multi-Screen Testing" },
      desc: {
        ar: "أختبر على مقاسات شاشات مختلفة قبل التسليم لضمان تجربة متقنة.",
        en: "Testing across different screen sizes before delivery.",
      },
    },
    {
      id: "wp-3",
      title: { ar: "أرقام ونتائج واضحة", en: "Clear Numbers & Results" },
      desc: {
        ar: "كل مشروع له أرقام ونتائج واضحة مو وعود.",
        en: "Every project delivers clear numbers and results, not promises.",
      },
    },
    {
      id: "wp-4",
      title: { ar: "تسليم على مراحل", en: "Phased Delivery" },
      desc: {
        ar: "أسلّم على مراحل وترى التقدم أولًا بأول.",
        en: "Delivering in clear milestones so you see progress step by step.",
      },
    },
  ];

  const workPrinciples = Array.isArray(raw.workPrinciples)
    ? raw.workPrinciples.map((item, idx) => ({
        id: item?.id || `wp-${idx + 1}`,
        title: normalizeBilingual(item?.title),
        desc: normalizeBilingual(item?.desc),
      }))
    : DEFAULT_WORK_PRINCIPLES;

  const articles = (Array.isArray(raw.articles) ? raw.articles : []).map((art, idx) => ({
    id: art?.id || `article-${idx + 1}`,
    title: normalizeBilingual(art?.title),
    summary: normalizeBilingual(art?.summary),
    content: normalizeBilingual(art?.content),
    coverImage: typeof art?.coverImage === "string" ? art.coverImage : "",
    category: normalizeBilingual(art?.category),
    publishedAt: typeof art?.publishedAt === "string" ? art.publishedAt : "",
    status: art?.status === "published" ? "published" : "draft",
  }));

  return {
    ...raw,
    personalInfo,
    cv,
    masteredTools,
    testimonials,
    skillCategories,
    certificates,
    projects,
    workPrinciples,
    articles,
  };
}

export function getExportFilename(type, lang, format, data) {
  const rawName = (data?.cv?.fullName?.en || data?.personalInfo?.name?.en || "Mohammed_AlSalmi")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  const docLabel = type === "portfolio" ? "Portfolio" : "CV";
  const langLabel = lang === "ar" ? "AR" : "EN";
  return `${rawName}_${docLabel}_${langLabel}.${format}`;
}

export function getExportPngFilename(type, lang, pageNumber) {
  const docLabel = type === "portfolio" ? "Portfolio" : "CV";
  const langLabel = lang === "ar" ? "Arabic" : "English";
  return `${docLabel}-${langLabel}-Page-${pageNumber}.png`;
}

export function normalizeExportImageSrc(url) {
  if (!url) return "";
  if (url.startsWith("/") || url.startsWith("data:") || url.startsWith("blob:")) return url;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "images.unsplash.com") {
      return `/api/image-proxy?url=${encodeURIComponent(url)}`;
    }
  } catch {
    return "";
  }
  return url;
}
