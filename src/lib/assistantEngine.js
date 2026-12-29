function normalizeText(input = "") {
  return String(input)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pickAr(val, fallback = "") {
  if (!val) return fallback;
  if (typeof val === "string") return val.trim() || fallback;
  return (val.ar || val.en || fallback).trim();
}

function buildWhatsappUrl(whatsappNumber, message) {
  const cleanPhone = String(whatsappNumber || "966501063909").replace(/[^0-9]/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

const OUT_OF_SCOPE_KEYWORDS = [
  "سعر",
  "اسعار",
  "كم تكلف",
  "تكلفه",
  "بكم",
  "فلوس",
  "ميزانيه",
  "خصم",
  "عرض سعر",
  "موعد",
  "مواعيد",
  "متي تخلص",
  "مده التنفيذ",
  "وقت التسليم",
  "تسليم",
  "price",
  "pricing",
  "cost",
  "how much",
  "budget",
  "deadline",
  "timeline",
  "schedule",
  "طقس",
  "مباراه",
  "سياسه",
  "نكته",
  "وصفه",
  "ترجم",
  "اكتب لي كود",
];

const GREETING_KEYWORDS = [
  "السلام",
  "مرحبا",
  "هلا",
  "اهلا",
  "صباح",
  "مساء",
  "حيو",
  "hi",
  "hello",
  "hey",
];

const PROJECTS_KEYWORDS = [
  "مشاريع",
  "مشروع",
  "اعمالك",
  "شغلك",
  "بورتفوليو",
  "نماذج",
  "تطبيقات",
  "مواقع",
  "projects",
  "project",
  "work",
];

const SERVICES_KEYWORDS = [
  "خدمات",
  "خدمه",
  "وش تسوي",
  "تقدم",
  "تطوير",
  "تصميم",
  "متجر",
  "موقع",
  "تطبيق",
  "services",
  "service",
];

const SKILLS_KEYWORDS = [
  "مهارات",
  "مهاره",
  "ادوات",
  "اداه",
  "تقنيات",
  "تقنيه",
  "لغات",
  "برمجه",
  "تتقن",
  "خبره",
  "skills",
  "tools",
  "tech",
  "stack",
];

const ABOUT_KEYWORDS = [
  "من انت",
  "من هو",
  "عرفني",
  "نبذه",
  "عنك",
  "السيره",
  "شهادات",
  "شهاده",
  "دورات",
  "تخصص",
  "جامعه",
  "about",
  "who",
  "cv",
  "certificates",
];

const CONTACT_KEYWORDS = [
  "تواصل",
  "اتواصل",
  "اتصال",
  "رقم",
  "جوال",
  "واتس",
  "واتساب",
  "ايميل",
  "بريد",
  "لينكد",
  "حساب",
  "contact",
  "whatsapp",
  "email",
  "linkedin",
];

function includesAny(text, keywords) {
  return keywords.some((kw) => text.includes(normalizeText(kw)));
}

function scoreProjectMatch(normQuery, project) {
  const fields = [
    pickAr(project.title),
    project.title?.en || "",
    pickAr(project.shortDesc),
    pickAr(project.role),
    project.category || "",
    ...(Array.isArray(project.technologies) ? project.technologies : []),
  ];
  const combined = normalizeText(fields.join(" "));
  if (!combined) return 0;

  const titleAr = normalizeText(pickAr(project.title));
  const titleEn = normalizeText(project.title?.en || "");
  if (titleAr && normQuery.includes(titleAr)) return 10;
  if (titleEn && normQuery.includes(titleEn)) return 10;

  const queryTokens = normQuery.split(" ").filter((w) => w.length >= 3);
  let score = 0;
  for (const token of queryTokens) {
    if (titleAr.includes(token) || titleEn.includes(token)) {
      score += 4;
    } else if (combined.includes(token)) {
      score += 1;
    }
  }
  return score;
}

export function generateAssistantReply(userMessage, data, t) {
  const norm = normalizeText(userMessage);
  const personalInfo = data?.personalInfo || {};
  const projects = Array.isArray(data?.projects) ? data.projects : [];
  const services = Array.isArray(data?.services) ? data.services : [];
  const tools = Array.isArray(data?.masteredTools) ? data.masteredTools : [];
  const skillCategories = Array.isArray(data?.skillCategories) ? data.skillCategories : [];
  const certificates = Array.isArray(data?.certificates) ? data.certificates : [];

  const ownerName = pickAr(personalInfo.name, "محمد السالمي");
  const ownerTitle = pickAr(personalInfo.title, "مطور برمجيات وتقنية أعمال");
  const whatsappNumber = personalInfo.whatsappNumber || "966501063909";

  const outOfScopeActions = [
    {
      type: "whatsapp",
      label: "تواصل واتساب برسالة جاهزة",
      href: buildWhatsappUrl(
        whatsappNumber,
        `مرحباً ${ownerName}، حاب أستفسر عن تفاصيل العمل والتكلفة والموعد المناسب.`
      ),
    },
    {
      type: "download_portfolio",
      label: "تحميل البورتفوليو",
    },
  ];

  if (!norm) {
    return {
      text: `هلا فيك! اسألني عن ${ownerName}، مشاريعه، خدماته أو مهاراته.`,
      actions: [],
    };
  }

  // 1) Out of scope, pricing, or timeline questions
  if (includesAny(norm, OUT_OF_SCOPE_KEYWORDS)) {
    return {
      text: `أعتذر منك، الأسعار والمواعيد والأمور خارج شغلي يحددها ${ownerName} مباشرة حسب التفاصيل. تقدر تتواصل معه واتساب أو تحمّل البورتفوليو الحين.`,
      actions: outOfScopeActions,
    };
  }

  // 2) Specific project match (highest priority if query names or describes a project)
  let bestProject = null;
  let bestScore = 0;
  for (const proj of projects) {
    const score = scoreProjectMatch(norm, proj);
    if (score > bestScore) {
      bestScore = score;
      bestProject = proj;
    }
  }

  if (bestProject && bestScore >= 3) {
    const title = pickAr(bestProject.title);
    const shortDesc = pickAr(bestProject.shortDesc);
    const role = pickAr(bestProject.role);
    const techs = (bestProject.technologies || []).slice(0, 4).join("، ");
    const parts = [`مشروع «${title}»: ${shortDesc}`];
    if (role) parts.push(`دوري فيه: ${role}.`);
    if (techs) parts.push(`التقنيات: ${techs}.`);

    return {
      text: parts.join(" "),
      actions: [
        {
          type: "open_project",
          projectId: bestProject.id,
          label: `افتح مشروع ${title}`,
        },
        {
          type: "scroll_section",
          sectionId: "projects",
          label: "عرض قسم المشاريع",
        },
      ],
    };
  }

  // 3) Greeting
  if (includesAny(norm, GREETING_KEYWORDS) && norm.split(" ").length <= 4) {
    return {
      text: `أهلاً فيك! أنا مساعد ${ownerName} (${ownerTitle}). تفضل اسألني عن مشاريعه، خدماته، مهاراته أو طريقة التواصل.`,
      actions: [],
    };
  }

  // 4) Projects list
  if (includesAny(norm, PROJECTS_KEYWORDS)) {
    if (projects.length === 0) {
      return {
        text: "حالياً ما فيه مشاريع مضافة في الموقع. تقدر تتواصل واتساب للتفاصيل.",
        actions: outOfScopeActions,
      };
    }
    const topProjects = projects.slice(0, 3);
    const names = projects.map((p) => pickAr(p.title)).filter(Boolean).join("، ");
    return {
      text: `عنده ${projects.length} مشاريع منشورة في الموقع، منها: ${names}. تقدر تفتح أي مشروع مباشرة من هنا:`,
      actions: [
        ...topProjects.map((p) => ({
          type: "open_project",
          projectId: p.id,
          label: pickAr(p.title),
        })),
        {
          type: "scroll_section",
          sectionId: "projects",
          label: "كل المشاريع",
        },
      ],
    };
  }

  // 5) Services
  if (includesAny(norm, SERVICES_KEYWORDS)) {
    if (services.length === 0) {
      return {
        text: "يقدم خدمات تطوير المواقع والتطبيقات وحلول الأعمال الرقمية.",
        actions: [{ type: "scroll_section", sectionId: "services", label: "قسم الخدمات" }],
      };
    }
    const list = services.map((sv) => pickAr(sv.title)).filter(Boolean).join("، ");
    return {
      text: `أبرز الخدمات اللي يقدمها ${ownerName}: ${list}.`,
      actions: [
        { type: "scroll_section", sectionId: "services", label: "استعراض الخدمات" },
        {
          type: "whatsapp",
          label: "اطلب خدمة عبر واتساب",
          href: buildWhatsappUrl(
            whatsappNumber,
            `مرحباً ${ownerName}، أرغب بالاستفسار عن إحدى خدماتك.`
          ),
        },
      ],
    };
  }

  // 6) Skills & Tools
  if (includesAny(norm, SKILLS_KEYWORDS)) {
    const toolNames = tools
      .slice(0, 8)
      .map((tl) => tl?.name)
      .filter(Boolean)
      .join("، ");
    const catNames = skillCategories
      .slice(0, 4)
      .map((c) => pickAr(c.title))
      .filter(Boolean)
      .join("، ");

    const parts = [];
    if (toolNames) parts.push(`يتقن أدوات وتقنيات مثل: ${toolNames}.`);
    if (catNames) parts.push(`ومهاراته موزعة على: ${catNames}.`);
    if (parts.length === 0) {
      parts.push("يمتلك مهارات في تطوير الويب والتطبيقات وتقنية الأعمال.");
    }

    return {
      text: parts.join(" "),
      actions: [{ type: "scroll_section", sectionId: "skills", label: "قسم المهارات والأدوات" }],
    };
  }

  // 7) Contact
  if (includesAny(norm, CONTACT_KEYWORDS)) {
    const email = personalInfo.email ? ` أو على الإيميل ${personalInfo.email}` : "";
    return {
      text: `تقدر تتواصل مع ${ownerName} مباشرة على واتساب${email}.`,
      actions: [
        {
          type: "whatsapp",
          label: "تواصل واتساب برسالة جاهزة",
          href: buildWhatsappUrl(
            whatsappNumber,
            `مرحباً ${ownerName}، تواصلت معك عبر موقعك الشخصي.`
          ),
        },
        { type: "scroll_section", sectionId: "contact", label: "قسم التواصل" },
      ],
    };
  }

  // 8) About / Bio / Certificates
  if (includesAny(norm, ABOUT_KEYWORDS)) {
    const bio = pickAr(t?.sections?.about?.bio) || pickAr(data?.cv?.summary);
    const shortBio = bio ? bio.split(/[.!؟\n]/)[0].trim() + "." : `${ownerName} ${ownerTitle}.`;
    const certNote =
      certificates.length > 0 ? ` وعنده ${certificates.length} شهادات ودورات موثقة.` : "";

    return {
      text: `${shortBio}${certNote}`,
      actions: [
        { type: "scroll_section", sectionId: "about", label: "النبذة الشخصية" },
        { type: "download_portfolio", label: "تحميل البورتفوليو" },
      ],
    };
  }

  // 9) Polite fallback for anything else outside scope
  return {
    text: `أعتذر منك، اختصاصي فقط الإجابة عن ${ownerName} ومشاريعه وخدماته ومهاراته. إذا عندك استفسار خاص أو حاب تعرف أكثر، تواصل معه واتساب أو حمّل البورتفوليو.`,
    actions: outOfScopeActions,
  };
}
