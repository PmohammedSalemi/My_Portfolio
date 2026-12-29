/**
 * =====================================================================
 * ملف المحتوى الرئيسي القابل للتعديل بالكامل (src/data/content.js)
 * =====================================================================
 * عدّل بياناتك هنا فقط دون الحاجة لتعديل أي ملف برمجي آخر.
 * لتغيير صورتك الشخصية: استبدل ملف public/profile.jpg فقط وستتحدث في كل الموقع.
 * لتغيير سيرتك الذاتية المرفوعة: ضع ملف public/cv.pdf وغيّر useCustomCvFile إلى true.
 */

export const siteConfig = {
  // اللغة الافتراضية عند فتح الموقع ("ar" للعربية أو "en" للإنجليزية)
  defaultLanguage: "ar",

  // المظهر الافتراضي ("dark" للوضع الداكن أو "light" للوضع الفاتح)
  defaultTheme: "dark",

  // هنا مسار صورتك الشخصية — فقط استبدل الملف داخل مجلد public بنفس الاسم
  profileImage: "/profile.jpg",

  // إذا أردت رفع ملف PDF جاهز لسيرتك الذاتية، ضعه في public/cv.pdf واجعل القيمة true
  useCustomCvFile: false,
  customCvPath: "/cv.pdf",

  // سنة حقوق الملكية في الفوتر
  copyrightYear: "2026",

  // رابط إرسال نموذج التواصل (يصل مباشرة إلى بريدك بعد التفعيل لمرة واحدة من بريدك)
  contactFormEndpoint: "https://formsubmit.co/ajax/pmohammadsalemi@gmail.com",
};

// =====================================================================
// البيانات الشخصية الأساسية وروابط التواصل
// =====================================================================
export const personalInfo = {
  // هنا عدّل اسمك
  name: {
    ar: "محمد عبده السالمي",
    en: "Mohammed Abdo Al-Salmi",
  },
  shortName: {
    ar: "محمد السالمي",
    en: "Mohammed Al-Salmi",
  },
  brandMark: "M.AL-SALMI",

  // هنا عدّل تخصصك
  major: {
    ar: "علوم الحاسب",
    en: "Computer Science",
  },

  // هنا عدّل مسماك الوظيفي
  jobTitle: {
    ar: "أخصائي علوم حاسب | مطوّر ومصمم ويب | رائد أعمال تقني",
    en: "Computer Science Specialist | Web Developer & Designer | Tech Entrepreneur",
  },

  // هنا عدّل موقعك الحالي ورابط خرائط جوجل
  location: {
    ar: "الرياض، المملكة العربية السعودية",
    en: "Riyadh, Saudi Arabia",
  },
  googleMapsUrl: "https://www.google.com/maps/place/Riyadh,+Saudi+Arabia",

  // هنا عدّل بريدك الإلكتروني
  email: "pmohammadsalemi@gmail.com",

  // هنا عدّل رقم الواتساب (مع رمز الدولة بدون مسافات في رابط الواتساب)
  whatsappDisplay: "+966501063909",
  whatsappNumber: "966501063909",

  // هنا عدّل روابط حساباتك في منصات التواصل الاجتماعي
  socials: {
    github: {
      // هنا ضع رابط حسابك في GitHub
      url: "https://github.com/YOUR_GITHUB_USERNAME",
      handle: "github.com/YOUR_GITHUB_USERNAME",
      isPlaceholder: true,
    },
    linkedin: {
      // هنا ضع رابط حسابك في LinkedIn
      url: "https://www.linkedin.com/in/mohammed-abdo-al-salmi-125437458",
      handle: "linkedin.com/in/mohammed-abdo-al-salmi-125437458",
      isPlaceholder: false,
    },
    instagram: {
      url: "https://instagram.com/mhmdbdhlslmy5",
      handle: "@mhmdbdhlslmy5",
      isPlaceholder: false,
    },
    x: {
      // هنا ضع رابط حسابك في منصة X (تويتر سابقاً)
      url: "https://x.com/YOUR_X_USERNAME",
      handle: "@YOUR_X_USERNAME",
      isPlaceholder: true,
    },
    snapchat: {
      // هنا ضع رابط حسابك في Snapchat
      url: "https://www.snapchat.com/add/YOUR_SNAPCHAT_USERNAME",
      handle: "@YOUR_SNAPCHAT_USERNAME",
      isPlaceholder: true,
    },
    whatsapp: {
      url: "https://wa.me/966501063909",
      handle: "+966501063909",
      isPlaceholder: false,
    },
    email: {
      url: "mailto:pmohammadsalemi@gmail.com",
      handle: "pmohammadsalemi@gmail.com",
      isPlaceholder: false,
    },
  },
};

// =====================================================================
// النصوص الكاملة للواجهة (عربي + إنجليزي بنسبة 100%)
// =====================================================================
export const uiText = {
  ar: {
    nav: {
      about: "عني",
      skills: "المهارات",
      journey: "مسيرتي",
      projects: "المشاريع",
      certificates: "الشهادات",
      services: "الخدمات",
      blog: "المدونة",
      contact: "تواصل معي",
    },
    controls: {
      switchToEn: "EN",
      switchToAr: "عربي",
      darkMode: "الوضع الداكن",
      lightMode: "الوضع الفاتح",
      menuOpen: "فتح القائمة",
      menuClose: "إغلاق القائمة",
      backToTop: "العودة للأعلى",
      whatsappTooltip: "تحدث معي الآن على واتساب",
    },
    socialTooltips: {
      github: "جاري فتح حسابي على GitHub...",
      linkedin: "جاري فتح صفحتي على LinkedIn...",
      instagram: "جاري فتح حسابي على Instagram...",
      x: "جاري فتح حسابي على X...",
      snapchat: "جاري فتح حسابي على Snapchat...",
      whatsapp: "جاري فتح محادثة واتساب مباشرة...",
      email: "تم نسخ البريد الإلكتروني بنجاح ✓",
      placeholderNote: "يمكنك تحديث هذا الرابط من ملف src/data/content.js",
    },
    hero: {
      greetingBadge: "متاح لمشاريع وتعاون تقني جديد",
      typingLines: [
        "> مرحباً بالعالم، أنا محمد...",
        "> أحوّل الأفكار إلى منتجات رقمية...",
        "> علوم الحاسب • الويب • الذكاء الاصطناعي",
        "> أصمم تجارب رقمية سريعة وفاخرة",
      ],
      tagline: "أحوّل الأفكار إلى منتجات رقمية حقيقية بالكود والإبداع",
      buttons: {
        downloadAtsCv: "تحميل سيفي ATS",
        downloadPortfolio: "تحميل البورتفوليو",
        contactMe: "تواصل معي",
        viewWork: "استعراض أعمالي",
        visitGithub: "زيارة GitHub",
        visitLinkedin: "زيارة LinkedIn",
      },
      photoAlt: "الصورة الشخصية لمحمد عبده السالمي",
      statusTag: "الرياض • متصل الآن",
    },
    stats: [
      { value: "+3", label: "سنوات خبرة" },
      { value: "+18", label: "مشروعاً منجزاً" },
      { value: "+14", label: "عميلاً سعيداً" },
      { value: "+20", label: "مهارة وتقنية" },
    ],
    sections: {
      about: {
        tag: "// 01. عني",
        title: "من شغف علوم الحاسب إلى بناء المنتجات الرقمية",
        subtitle: "قصة تجمع بين الأساس الأكاديمي المتين وعقلية ريادة الأعمال وبناء الحلول الحديثة.",
        tabTitle: "about_mohammed.md",
        paragraphs: [
          "أنا محمد عبده السالمي، أخصائي علوم حاسب مقيم في الرياض، شغوف بتحويل المشكلات الواقعية إلى أنظمة ومنصات رقمية متكاملة تجمع بين الأداء الفائق والجمال البصري.",
          "بدأت رحلتي من أسس الخوارزميات وهياكل البيانات وتطوير البرمجيات، وتوسعت سريعاً نحو تطوير وتصميم تطبيقات الويب الحديثة وتوظيف أدوات الذكاء الاصطناعي لتسريع الابتكار ورفع جودة التنفيذ.",
          "اليوم أعمل بعقلية رائد الأعمال التقني: لا أكتفي بكتابة كود نظيف فحسب، بل أفكر في تجربة المستخدم، قابلية التوسع، والقيمة التجارية الحقيقية لكل منتج أبنيه.",
        ],
        infoCards: {
          locationLabel: "الموقع الحالي",
          emailLabel: "البريد الإلكتروني",
          whatsappLabel: "واتساب",
          majorLabel: "التخصص",
          openMaps: "عرض الرياض على خرائط جوجل",
          copyEmail: "نسخ البريد الإلكتروني",
          copied: "تم النسخ ✓",
          chatNow: "محادثة مباشرة",
        },
        quickFactsTitle: "ملخص سريع",
        quickFacts: [
          { key: "الاسم", val: "محمد عبده السالمي" },
          { key: "التخصص", val: "علوم الحاسب" },
          { key: "الموقع", val: "الرياض، السعودية" },
          { key: "التركيز", val: "تطوير الويب • AI • المنتجات الرقمية" },
        ],
      },
      skills: {
        tag: "// 02. المهارات والأدوات",
        title: "مهاراتي التقنية والتجارية",
        subtitle: "مزيج متوازن بين هندسة البرمجيات وتصميم الواجهات وأدوات الذكاء الاصطناعي وقيادة الأعمال.",
        toolsTitle: "الأدوات التي أتقنها",
        toolsSubtitle: "بيئة عمل متكاملة تساعدني على التسليم بسرعة وجودة عالية.",
      },
      journey: {
        tag: "// 03. مسيرتي",
        title: "الخبرات والرحلة المهنية",
        subtitle: "من الأحدث إلى الأقدم — محطات عملية صنعت خبرتي في التطوير والتصميم وريادة الأعمال.",
        achievementsLabel: "أبرز الإنجازات",
      },
      projects: {
        tag: "// 04. المشاريع",
        title: "أعمالي المختارة",
        subtitle: "مجموعة من المشاريع الرقمية في الويب والتطبيقات والذكاء الاصطناعي والأعمال.",
        filters: [
          { id: "all", label: "الكل" },
          { id: "web", label: "ويب" },
          { id: "apps", label: "تطبيقات" },
          { id: "ai", label: "ذكاء اصطناعي" },
          { id: "business", label: "أعمال" },
        ],
        viewProject: "عرض المشروع",
        viewCode: "الكود على GitHub",
        modalClose: "إغلاق",
        modalTechTitle: "التقنيات المستخدمة",
        modalHighlightsTitle: "أبرز المزايا",
        modalRoleLabel: "دوري في المشروع",
        modalDateLabel: "تاريخ المشروع",
        modalStatusLabels: {
          live: "متاح الآن",
          in_progress: "قيد التطوير",
          completed: "مكتمل",
        },
        modalMetricsTitle: "أرقام المشروع",
        modalDesignDecisionTitle: "قرار تصميمي أو تقني وسببه",
        modalConstraintTitle: "قيد أو مشكلة واجهتني",
        modalLimitationsTitle: "حدود ما لا يفعله المشروع",
        modalTestimonialTitle: "شهادة العميل",
        livePreviewBtn: "معاينة المشروع",
        sourceCodeBtn: "الكود على GitHub",
        whatsappContactBtn: "تواصل عبر واتساب",
        whatsappProjectMsg: "مرحباً محمد، شاهدت مشروعك",
        noProjects: "لا توجد مشاريع في هذا التصنيف حالياً.",
      },
      certificates: {
        tag: "// 05. الشهادات",
        title: "شهاداتي ودوراتي في علوم الحاسب",
        subtitle: "تعلّم مستمر وتوثيق للمهارات والشهادات المهنية والأكاديمية.",
        issuedBy: "الجهة المانحة",
        dateLabel: "التاريخ",
        viewImage: "تكبير الصورة",
        verifyBtn: "التحقق من الشهادة",
        typeCertificate: "شهادة",
        typeCourse: "دورة",
        featuredBadge: "مميزة",
        credentialIdLabel: "رقم الاعتماد",
        emptyState: "لا توجد شهادات أو دورات منشورة حالياً. يمكنك إضافتها من لوحة التحكم.",
      },
      ambitions: {
        tag: "// 06. طموحاتي",
        title: "رؤيتي وأهدافي المستقبلية",
        subtitle: "خارطة طريق واضحة نحو بناء أثر تقني وريادي مستدام في المملكة والمنطقة.",
      },
      services: {
        tag: "// 07. الخدمات",
        title: "كيف يمكنني مساعدتك؟",
        subtitle: "أقدم حلولاً رقمية متكاملة مصممة بدقة لتحقيق أهدافك التجارية والتقنية.",
        requestService: "اطلب الخدمة الآن",
      },
      testimonials: {
        tag: "// 08. آراء العملاء",
        title: "ماذا يقول العملاء والشركاء؟",
        subtitle: "انطباعات حقيقية تعكس جودة التنفيذ وسرعة التواصل والالتزام بالمواعيد.",
      },
      blog: {
        tag: "// 09. المدونة وأفكاري",
        title: "مقالات قصيرة في علوم الحاسب والذكاء الاصطناعي",
        subtitle: "خواطر تقنية ودروس عملية أشاركها من خلال تجربتي اليومية.",
        readMore: "قراءة المقال",
        closeArticle: "إغلاق المقال",
        minRead: "دقائق قراءة",
      },
      contact: {
        tag: "// 10. تواصل معي",
        title: "لنبدأ بناء مشروعك القادم معاً",
        subtitle: "هل لديك فكرة موقع أو متجر أو منتج تقني؟ أرسل لي رسالة وسأعود إليك في أقرب وقت.",
        formTabTitle: "send_message.ts",
        nameLabel: "الاسم الكامل",
        namePlaceholder: "اكتب اسمك هنا...",
        emailLabel: "البريد الإلكتروني",
        emailPlaceholder: "example@email.com",
        messageLabel: "رسالتك",
        messagePlaceholder: "أخبرني باختصار عن فكرة مشروعك أو استفسارك...",
        sendButton: "إرسال الرسالة",
        sendingButton: "جاري الإرسال...",
        successTitle: "تم إرسال رسالتك بنجاح! ✓",
        successBody: "شكراً لتواصلك معي. تم توجيه رسالتك إلى pmohammadsalemi@gmail.com وسأرد عليك قريباً بإذن الله.",
        fallbackBody: "تم تجهيز رسالتك وفتح تطبيق البريد لإرسالها مباشرة إلى pmohammadsalemi@gmail.com، أو يمكنك التواصل فوراً عبر واتساب.",
        sendAnother: "إرسال رسالة أخرى",
        openMailApp: "فتح عبر تطبيق البريد",
        directChannelsTitle: "قنوات التواصل المباشر",
        validationError: "يرجى تعبئة جميع الحقول والتأكد من صحة البريد الإلكتروني.",
      },
    },
    cvModal: {
      title: "السيرة الذاتية — محمد عبده السالمي",
      subtitle: "نسخة قابلة للطباعة والحفظ كملف PDF بجودة عالية ودعم كامل للعربية.",
      printButton: "حفظ / طباعة كملف PDF",
      closeButton: "إغلاق",
      tip: "من نافذة الطباعة اختر الوجهة: Save as PDF / حفظ كملف PDF.",
      summaryTitle: "النبذة المهنية",
      skillsTitle: "المهارات التقنية والتجارية",
      experienceTitle: "الخبرات المهنية",
      projectsTitle: "أبرز المشاريع",
      certsTitle: "الشهادات والدورات",
      educationTitle: "التعليم",
      educationValue: "علوم الحاسب — المملكة العربية السعودية",
    },
    footer: {
      bio: "أخصائي علوم حاسب ومطوّر ومصمم ويب، أبني تجارب رقمية سريعة وملهمة من الرياض إلى العالم.",
      quickLinksTitle: "روابط سريعة",
      socialTitle: "تواصل معي",
      copyright: "جميع الحقوق محفوظة © 2026 محمد عبده السالمي",
      builtWith: "صُمّم وبُني بعناية باستخدام Next.js و Tailwind CSS",
    },
  },

  en: {
    nav: {
      about: "About",
      skills: "Skills",
      journey: "Journey",
      projects: "Projects",
      certificates: "Certificates",
      services: "Services",
      blog: "Blog",
      contact: "Contact",
    },
    controls: {
      switchToEn: "EN",
      switchToAr: "عربي",
      darkMode: "Dark Mode",
      lightMode: "Light Mode",
      menuOpen: "Open menu",
      menuClose: "Close menu",
      backToTop: "Back to top",
      whatsappTooltip: "Chat with me now on WhatsApp",
    },
    socialTooltips: {
      github: "Opening my GitHub account...",
      linkedin: "Opening my LinkedIn page...",
      instagram: "Opening my Instagram profile...",
      x: "Opening my X profile...",
      snapchat: "Opening my Snapchat profile...",
      whatsapp: "Opening direct WhatsApp chat...",
      email: "Email copied successfully ✓",
      placeholderNote: "Update this link inside src/data/content.js",
    },
    hero: {
      greetingBadge: "Available for new projects & collaborations",
      typingLines: [
        "> Hello World, I'm Mohammed...",
        "> Turning ideas into digital products...",
        "> Computer Science • Web • AI Tools",
        "> Crafting fast, luxurious experiences",
      ],
      tagline: "I turn ideas into real digital products with code and creativity",
      buttons: {
        downloadAtsCv: "Download ATS CV",
        downloadPortfolio: "Download Portfolio",
        contactMe: "Contact Me",
        viewWork: "View My Work",
        visitGithub: "Visit GitHub",
        visitLinkedin: "Visit LinkedIn",
      },
      photoAlt: "Portrait of Mohammed Abdo Al-Salmi",
      statusTag: "Riyadh • Online",
    },
    stats: [
      { value: "+3", label: "Years Experience" },
      { value: "+18", label: "Projects Completed" },
      { value: "+14", label: "Happy Clients" },
      { value: "+20", label: "Skills & Tools" },
    ],
    sections: {
      about: {
        tag: "// 01. About Me",
        title: "From Computer Science passion to real digital products",
        subtitle: "A journey blending solid academic foundations, modern product design, and tech entrepreneurship.",
        tabTitle: "about_mohammed.md",
        paragraphs: [
          "I'm Mohammed Abdo Al-Salmi, a Computer Science specialist based in Riyadh, Saudi Arabia, passionate about turning real-world challenges into refined digital systems and web products.",
          "My journey began with core algorithms, data structures, and software engineering, expanding quickly into modern web development, UI/UX design, and AI-powered workflows that accelerate execution without compromising quality.",
          "Today I operate with a tech entrepreneur mindset: writing clean code is just the foundation—what truly drives me is usability, scalability, and measurable business value.",
        ],
        infoCards: {
          locationLabel: "Current Location",
          emailLabel: "Email Address",
          whatsappLabel: "WhatsApp",
          majorLabel: "Major",
          openMaps: "Open Riyadh in Google Maps",
          copyEmail: "Copy Email",
          copied: "Copied ✓",
          chatNow: "Chat Directly",
        },
        quickFactsTitle: "Quick Profile",
        quickFacts: [
          { key: "Name", val: "Mohammed Abdo Al-Salmi" },
          { key: "Major", val: "Computer Science" },
          { key: "Location", val: "Riyadh, Saudi Arabia" },
          { key: "Focus", val: "Web Dev • AI • Digital Products" },
        ],
      },
      skills: {
        tag: "// 02. Skills & Stack",
        title: "Technical & Business Skills",
        subtitle: "A balanced toolkit combining software engineering, modern UI design, AI tools, and leadership.",
        toolsTitle: "Tools I Master",
        toolsSubtitle: "An integrated workflow built for speed, precision, and maintainability.",
      },
      journey: {
        tag: "// 03. My Journey",
        title: "Experience Timeline",
        subtitle: "From newest to oldest — milestones shaping my career in web engineering and tech entrepreneurship.",
        achievementsLabel: "Key Achievements",
      },
      projects: {
        tag: "// 04. Projects",
        title: "Featured Work",
        subtitle: "A curated selection of projects across web platforms, apps, AI tools, and digital business.",
        filters: [
          { id: "all", label: "All" },
          { id: "web", label: "Web" },
          { id: "apps", label: "Apps" },
          { id: "ai", label: "AI" },
          { id: "business", label: "Business" },
        ],
        viewProject: "View Project",
        viewCode: "Code on GitHub",
        modalClose: "Close",
        modalTechTitle: "Technologies Used",
        modalHighlightsTitle: "Key Highlights",
        modalRoleLabel: "My Role",
        modalDateLabel: "Project Date",
        modalStatusLabels: {
          live: "Live Now",
          in_progress: "In Progress",
          completed: "Completed",
        },
        modalMetricsTitle: "Project Metrics",
        modalDesignDecisionTitle: "Design / Technical Decision & Rationale",
        modalConstraintTitle: "Constraint or Challenge Faced",
        modalLimitationsTitle: "Project Boundaries & Limitations",
        modalTestimonialTitle: "Client Testimonial",
        livePreviewBtn: "Live Preview",
        sourceCodeBtn: "Code on GitHub",
        whatsappContactBtn: "Contact on WhatsApp",
        whatsappProjectMsg: "Hi Mohammed, I saw your project",
        noProjects: "No projects match this filter yet.",
      },
      certificates: {
        tag: "// 05. Certificates",
        title: "Computer Science Certificates & Courses",
        subtitle: "Continuous learning and verified academic and professional credentials.",
        issuedBy: "Issued by",
        dateLabel: "Date",
        viewImage: "Zoom Image",
        verifyBtn: "Verify Credential",
        typeCertificate: "Certificate",
        typeCourse: "Course",
        featuredBadge: "Featured",
        credentialIdLabel: "Credential ID",
        emptyState: "No published certificates or courses yet.",
      },
      ambitions: {
        tag: "// 06. Ambitions",
        title: "Vision & Future Roadmap",
        subtitle: "A focused plan toward building impactful technology ventures across Saudi Arabia and beyond.",
      },
      services: {
        tag: "// 07. Services",
        title: "How Can I Help You?",
        subtitle: "End-to-end digital solutions crafted with precision to elevate your brand and business.",
        requestService: "Request Service",
      },
      testimonials: {
        tag: "// 08. Testimonials",
        title: "What Clients & Partners Say",
        subtitle: "Honest feedback highlighting quality execution, clear communication, and reliable delivery.",
      },
      blog: {
        tag: "// 09. Blog & Ideas",
        title: "Short Articles on CS & AI",
        subtitle: "Practical notes, engineering thoughts, and lessons from building digital products.",
        readMore: "Read Article",
        closeArticle: "Close Article",
        minRead: "min read",
      },
      contact: {
        tag: "// 10. Contact",
        title: "Let's Build Your Next Project",
        subtitle: "Have an idea for a website, store, app, or tech consultation? Send a message and I'll reply soon.",
        formTabTitle: "send_message.ts",
        nameLabel: "Full Name",
        namePlaceholder: "Enter your full name...",
        emailLabel: "Email Address",
        emailPlaceholder: "example@email.com",
        messageLabel: "Your Message",
        messagePlaceholder: "Tell me briefly about your project or inquiry...",
        sendButton: "Send Message",
        sendingButton: "Sending...",
        successTitle: "Message sent successfully! ✓",
        successBody: "Thank you for reaching out. Your message has been routed to pmohammadsalemi@gmail.com and I'll respond shortly.",
        fallbackBody: "Your message is ready and your email client can send it directly to pmohammadsalemi@gmail.com, or chat instantly on WhatsApp.",
        sendAnother: "Send another message",
        openMailApp: "Open in Email App",
        directChannelsTitle: "Direct Channels",
        validationError: "Please complete all fields with a valid email address.",
      },
    },
    cvModal: {
      title: "Curriculum Vitae — Mohammed Abdo Al-Salmi",
      subtitle: "Print-ready A4 resume styled for crisp vector PDF export in English & Arabic.",
      printButton: "Save / Print as PDF",
      closeButton: "Close",
      tip: "In the print dialog, choose destination: Save as PDF.",
      summaryTitle: "Professional Summary",
      skillsTitle: "Technical & Business Skills",
      experienceTitle: "Experience",
      projectsTitle: "Selected Projects",
      certsTitle: "Certificates & Courses",
      educationTitle: "Education",
      educationValue: "Computer Science — Saudi Arabia",
    },
    footer: {
      bio: "Computer Science specialist, web developer & designer crafting fast, inspiring digital products from Riyadh to the world.",
      quickLinksTitle: "Quick Links",
      socialTitle: "Connect",
      copyright: "All Rights Reserved © 2026 Mohammed Abdo Al-Salmi",
      builtWith: "Designed & built with care using Next.js & Tailwind CSS",
    },
  },
};

// =====================================================================
// المهارات (5 فئات) + الأدوات التي أتقنها
// =====================================================================
export const skillCategories = [
  {
    id: "languages",
    file: "languages.code",
    accent: "blue",
    title: { ar: "لغات البرمجة", en: "Programming Languages" },
    skills: [
      { name: "HTML5 & CSS3", level: 95 },
      { name: "JavaScript (ES6+)", level: 92 },
      { name: "Python", level: 86 },
      { name: "Java", level: 80 },
      { name: "C++", level: 78 },
    ],
  },
  {
    id: "web",
    file: "frontend.tsx",
    accent: "cyan",
    title: { ar: "تطوير الويب", en: "Web Development" },
    skills: [
      { name: "React.js", level: 92 },
      { name: "Next.js (App Router)", level: 90 },
      { name: "Tailwind CSS", level: 95 },
      { name: "Responsive & UI/UX", level: 93 },
    ],
  },
  {
    id: "databases",
    file: "databases.sql",
    accent: "gold",
    title: { ar: "قواعد البيانات", en: "Databases" },
    skills: [
      { name: "PostgreSQL & SQL", level: 84 },
      { name: "MySQL", level: 85 },
      { name: "Firebase / Firestore", level: 88 },
      { name: "Supabase", level: 82 },
    ],
  },
  {
    id: "ai",
    file: "ai_stack.prompt",
    accent: "blue",
    title: { ar: "أدوات الذكاء الاصطناعي", en: "AI Tools" },
    skills: [
      { name: "Antigravity", level: 95 },
      { name: "Cursor", level: 94 },
      { name: "Lovable", level: 90 },
      { name: "Bolt", level: 88 },
    ],
  },
  {
    id: "business",
    file: "business.strategy",
    accent: "gold",
    title: { ar: "مهارات الأعمال والقيادة", en: "Business Skills" },
    skills: [
      { name: { ar: "إدارة المشاريع", en: "Project Management" }, level: 90 },
      { name: { ar: "التسويق الرقمي", en: "Digital Marketing" }, level: 85 },
      { name: { ar: "قيادة الفرق", en: "Team Leadership" }, level: 88 },
      { name: { ar: "ريادة الأعمال التقنية", en: "Tech Entrepreneurship" }, level: 92 },
    ],
  },
];

// هنا عدّل قائمة "الأدوات التي أتقنها"
export const masteredTools = [
  { name: "Next.js", code: "NX", color: "#FFFFFF" },
  { name: "React", code: "RE", color: "#61DAFB" },
  { name: "Tailwind", code: "TW", color: "#38BDF8" },
  { name: "JavaScript", code: "JS", color: "#F7DF1E" },
  { name: "Python", code: "PY", color: "#3776AB" },
  { name: "Git & GitHub", code: "GH", color: "#E2E8F0" },
  { name: "VS Code", code: "VS", color: "#007ACC" },
  { name: "Antigravity", code: "AG", color: "#F5C451" },
  { name: "Cursor", code: "CR", color: "#60A5FA" },
  { name: "Lovable", code: "LV", color: "#EC4899" },
  { name: "Bolt", code: "BT", color: "#22D3EE" },
  { name: "Figma", code: "FG", color: "#A259FF" },
];

// =====================================================================
// الخبرات العملية (الخط الزمني — من الأحدث إلى الأقدم)
// هنا عدّل خبراتك أو أضف خبرة جديدة
// =====================================================================
export const experiences = [
  {
    id: "exp-1",
    date: { ar: "2024 — حتى الآن", en: "2024 — Present" },
    role: {
      ar: "مطوّر ومصمم ويب مستقل ورائد أعمال تقني",
      en: "Freelance Web Developer, Designer & Tech Entrepreneur",
    },
    company: {
      ar: "مبادرات ومشاريع مستقلة — الرياض",
      en: "Independent Ventures — Riyadh",
    },
    description: {
      ar: "قيادة تصميم وتطوير مواقع الأعمال والمتاجر الإلكترونية والمنصات التفاعلية للعملاء ورواد الأعمال مع التركيز على الأداء الفائق والهوية البصرية الفاخرة.",
      en: "Leading end-to-end design and development of business websites, e-commerce stores, and interactive platforms with a focus on speed and refined branding.",
    },
    achievements: {
      ar: [
        "إطلاق أكثر من 12 موقعاً ومنتجاً رقمياً متجاوباً بالكامل.",
        "تقليص زمن تسليم النماذج الأولية بنسبة 50% عبر توظيف أدوات الذكاء الاصطناعي.",
        "تحقيق معدلات رضا مرتفعة وتعاون مستمر مع عملاء داخل المملكة.",
      ],
      en: [
        "Shipped 12+ fully responsive web platforms and digital products.",
        "Cut prototype turnaround time by 50% through AI-accelerated engineering workflows.",
        "Maintained high client retention across projects in Saudi Arabia.",
      ],
    },
  },
  {
    id: "exp-2",
    date: { ar: "2023 — 2024", en: "2023 — 2024" },
    role: {
      ar: "مطوّر واجهات أمامية ومصمم تجربة مستخدم",
      en: "Front-End Developer & UI/UX Designer",
    },
    company: {
      ar: "مشاريع تقنية وتدريب تطبيقي",
      en: "Tech Studio & Applied Projects",
    },
    description: {
      ar: "تصميم وبناء واجهات مستخدم حديثة باستخدام React وNext.js وTailwind CSS، وتحويل النماذج التصميمية إلى تطبيقات سريعة وسهلة الاستخدام.",
      en: "Engineered modern user interfaces using React, Next.js, and Tailwind CSS, transforming concepts into fast, accessible production applications.",
    },
    achievements: {
      ar: [
        "بناء مكتبة مكونات واجهة قابلة لإعادة الاستخدام قللت وقت التطوير.",
        "تحسين سرعة تحميل الصفحات وتوافق الهواتف الذكية بنسبة ملحوظة.",
        "إعداد أنظمة تصميم تدعم اللغتين العربية (RTL) والإنجليزية (LTR) بسلاسة.",
      ],
      en: [
        "Built a reusable component library that streamlined feature delivery.",
        "Improved Core Web Vitals and mobile responsiveness across client builds.",
        "Standardized seamless Arabic (RTL) and English (LTR) design systems.",
      ],
    },
  },
  {
    id: "exp-3",
    date: { ar: "2022 — 2023", en: "2022 — 2023" },
    role: {
      ar: "باحث وطالب متخصص في علوم الحاسب",
      en: "Computer Science Specialist & Builder",
    },
    company: {
      ar: "أسس علوم الحاسب والمشاريع الأكاديمية",
      en: "Computer Science Foundations & Academic Labs",
    },
    description: {
      ar: "التعمق في الخوارزميات وهياكل البيانات وقواعد البيانات وهندسة البرمجيات، وتنفيذ مشاريع عملية باستخدام Python وJava وC++.",
      en: "Built strong foundations in algorithms, data structures, databases, and software engineering through hands-on projects in Python, Java, and C++.",
    },
    achievements: {
      ar: [
        "تطوير أنظمة برمجية متكاملة وإدارة قواعد بيانات علائقية بكفاءة.",
        "قيادة فرق عمل طلابية في مشاريع التخرج والأنظمة التطبيقية.",
        "الجمع بين التحليل البرمجي الدقيق وعرض الأفكار بأسلوب تقني واضح.",
      ],
      en: [
        "Developed full software systems backed by well-structured relational databases.",
        "Led collaborative student teams across capstone and applied engineering builds.",
        "Bridged algorithmic problem-solving with clean, human-centered product presentation.",
      ],
    },
  },
];

// =====================================================================
// المشاريع (6 مشاريع مع صور Unsplash عالية الجودة وفلاتر)
// هنا أضف مشروع جديد أو احذف مشروعاً أو عدّل بياناته
// الفئات المتاحة للفلترة: "web" | "apps" | "ai" | "business"
// =====================================================================
export const projects = [
  {
    id: "proj-1",
    category: "ai",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80",
    title: {
      ar: "منصة مساعد الإنتاجية بالذكاء الاصطناعي",
      en: "AI Productivity Copilot Platform",
    },
    shortDesc: {
      ar: "مساعد ويب ذكي ينظم المهام، يلخص الاجتماعات، ويقترح خطط تنفيذ يومية لرواد الأعمال والفرق التقنية.",
      en: "A smart web assistant that organizes tasks, summarizes meetings, and generates daily action plans for founders.",
    },
    fullDesc: {
      ar: "منصة متكاملة صُمّمت لتقليل التشتت الرقمي عبر واجهة هادئة تدعم العربية والإنجليزية. تتيح للمستخدمين تحويل الأفكار المبعثرة إلى مهام واضحة وجداول زمنية قابلة للتنفيذ بسرعة فائقة.",
      en: "An end-to-end workspace engineered to eliminate digital clutter with a calm bilingual UI, turning scattered notes into prioritized tasks and executable roadmaps in seconds.",
    },
    technologies: ["Next.js", "React", "Tailwind CSS", "AI APIs"],
    highlights: {
      ar: ["دعم كامل للغتين العربية والإنجليزية", "لوحة تحكم فورية سريعة الاستجابة", "تصدير ملخصات المهام بنقرة واحدة"],
      en: ["Full Arabic RTL & English LTR support", "Real-time responsive dashboard", "One-click summary export"],
    },
    liveUrl: "https://github.com/YOUR_GITHUB_USERNAME",
    githubUrl: "https://github.com/YOUR_GITHUB_USERNAME",
  },
  {
    id: "proj-2",
    category: "business",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80",
    title: {
      ar: "لوحة تحليلات المبيعات والمشاريع",
      en: "Executive Sales & Growth Dashboard",
    },
    shortDesc: {
      ar: "نظام تحليلات أعمال حديث لعرض مؤشرات الأداء والإيرادات ومتابعة نمو المتاجر الإلكترونية.",
      en: "A modern business intelligence dashboard tracking KPIs, revenue trends, and e-commerce growth metrics.",
    },
    fullDesc: {
      ar: "واجهة قيادية تُمكّن أصحاب الشركات الناشئة والمتاجر من قراءة أداء المبيعات والعملاء لحظياً، مع تقارير واضحة وفلاتر زمنية ذكية وتصميم مريح للعين.",
      en: "An executive interface empowering startup founders and store owners to monitor sales, cohorts, and conversion performance in real time with clean visual hierarchy.",
    },
    technologies: ["React", "Next.js", "PostgreSQL", "Tailwind CSS"],
    highlights: {
      ar: ["رسوم بيانية تفاعلية واضحة", "تصفية البيانات حسب الفترة والمصدر", "تجربة سلسة على الجوال وسطح المكتب"],
      en: ["Clean interactive data visualizations", "Smart date and channel filtering", "Seamless mobile and desktop UX"],
    },
    liveUrl: "https://github.com/YOUR_GITHUB_USERNAME",
    githubUrl: "https://github.com/YOUR_GITHUB_USERNAME",
  },
  {
    id: "proj-3",
    category: "web",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80",
    title: {
      ar: "متجر إلكتروني فاخر للتقنية والإكسسوارات",
      en: "Luxury Tech E-Commerce Storefront",
    },
    shortDesc: {
      ar: "متجر إلكتروني متجاوب يتميز بتجربة تسوق سلسة، صفحات منتج أنيقة، وسلة مشتريات فورية.",
      en: "A sleek, responsive e-commerce storefront featuring fast browsing, refined product pages, and instant cart UX.",
    },
    fullDesc: {
      ar: "صُمّم المتجر لرفع معدل التحويل عبر سرعة التحميل الفائقة وتجربة الشراء البسيطة، مع دعم كامل لعرض المنتجات بالعربية والإنجليزية وتنظيم الفئات بوضوح.",
      en: "Engineered to maximize conversion through sub-second interactions, minimalist checkout flows, and crisp bilingual merchandising.",
    },
    technologies: ["Next.js", "Tailwind CSS", "Firebase", "Stripe Ready"],
    highlights: {
      ar: ["سرعة تحميل فائقة وتحسين SEO", "تصميم فخم يبرز جودة المنتجات", "سلة تسوق تفاعلية بدون إعادة تحميل"],
      en: ["Optimized performance & SEO", "Luxury product-first visual layout", "Instant zero-reload shopping cart"],
    },
    liveUrl: "https://github.com/YOUR_GITHUB_USERNAME",
    githubUrl: "https://github.com/YOUR_GITHUB_USERNAME",
  },
  {
    id: "proj-4",
    category: "apps",
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1000&q=80",
    title: {
      ar: "تطبيق دليل ذكي لإدارة الرحلات والخدمات",
      en: "Smart Travel & Companion Mobile App",
    },
    shortDesc: {
      ar: "تطبيق ذكي يساعد المستخدمين على تنظيم خططهم والوصول السريع للمواقع والخدمات المهمة.",
      en: "A companion app helping users organize itineraries and access essential nearby locations effortlessly.",
    },
    fullDesc: {
      ar: "تجربة تطبيق جوال مصممة لتكون واضحة وسهلة الاستخدام في كل لحظة، مع خرائط إرشادية وتنبيهات ذكية وواجهة متوازنة تدعم القراءة السريعة.",
      en: "A mobile-first companion experience focused on clarity under real-world conditions, featuring smart guidance, organized schedules, and effortless navigation.",
    },
    technologies: ["React Native", "Firebase", "Maps API", "UI/UX"],
    highlights: {
      ar: ["واجهة بسيطة مناسبة للاستخدام اليومي", "توجيه سريع للمواقع والخدمات", "دعم الوضع الليلي لراحة العين"],
      en: ["Intuitive everyday navigation", "Fast location & service guidance", "Eye-friendly dark mode support"],
    },
    liveUrl: "https://github.com/YOUR_GITHUB_USERNAME",
    githubUrl: "https://github.com/YOUR_GITHUB_USERNAME",
  },
  {
    id: "proj-5",
    category: "web",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80",
    title: {
      ar: "منصة ملف شخصي وإدارة مشاريع للمطورين",
      en: "Developer Portfolio & CMS Studio",
    },
    shortDesc: {
      ar: "قالب بورتفوليو احترافي ثنائي اللغة مستوحى من محررات الكود مع ملف بيانات واحد سهل التعديل.",
      en: "A bilingual developer portfolio template inspired by modern code editors with a single editable config file.",
    },
    fullDesc: {
      ar: "نظام عرض أعمال أنيق يتيح للمبرمجين ورواد الأعمال تحديث بياناتهم ومشاريعهم وصورهم خلال دقائق، مع دعم الحركات التفاعلية والوضعين الداكن والفاتح.",
      en: "An elegant portfolio system allowing engineers and founders to update bio, projects, and media in minutes, complete with micro-interactions and light/dark themes.",
    },
    technologies: ["Next.js", "JavaScript", "Tailwind CSS", "Lucide"],
    highlights: {
      ar: ["ملف بيانات موحّد وسهل التعديل", "تحويل فوري بين RTL و LTR", "تأثيرات بصرية ناعمة وسريعة"],
      en: ["Single easy-to-edit content file", "Instant RTL / LTR language switch", "Smooth 300ms hardware-accelerated FX"],
    },
    liveUrl: "https://github.com/YOUR_GITHUB_USERNAME",
    githubUrl: "https://github.com/YOUR_GITHUB_USERNAME",
  },
  {
    id: "proj-6",
    category: "business",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80",
    title: {
      ar: "نظام إدارة الفواتير والعملاء للمشاريع الصغيرة",
      en: "Smart Billing & Client Hub",
    },
    shortDesc: {
      ar: "منصة رقمية مبسطة لإدارة الفواتير وعروض الأسعار ومتابعة المدفوعات لأصحاب الأعمال والمستقلين.",
      en: "A streamlined web platform for invoicing, client proposals, and payment tracking for growing businesses.",
    },
    fullDesc: {
      ar: "يساعد هذا النظام رواد الأعمال والفرق الصغيرة على تنظيم علاقاتهم مع العملاء وإصدار فواتير مرتبة وقابلة للطباعة ومراقبة الحالة المالية بسهولة.",
      en: "Helps entrepreneurs and small teams organize client records, issue crisp printable invoices, and monitor cash flow with clarity.",
    },
    technologies: ["React", "Supabase", "Tailwind CSS", "PDF Export"],
    highlights: {
      ar: ["إصدار فواتير منظمة قابلة للطباعة", "إدارة قاعدة بيانات العملاء", "تنبيهات واضحة لحالة الدفع"],
      en: ["Clean print-ready invoice generation", "Structured client database", "Clear payment status indicators"],
    },
    liveUrl: "https://github.com/YOUR_GITHUB_USERNAME",
    githubUrl: "https://github.com/YOUR_GITHUB_USERNAME",
  },
];

// =====================================================================
// الشهادات والدورات (مع إمكانية رفع صورة شهادة مباشرة من الواجهة)
// هنا أضف شهاداتك الحقيقية أو عدّلها
// =====================================================================
export const certificates = [
  {
    id: "cert-1",
    title: {
      ar: "أساسيات علوم الحاسب وهندسة البرمجيات",
      en: "Computer Science & Software Engineering Fundamentals",
    },
    issuer: { ar: "تخصص أكاديمي — علوم الحاسب", en: "Academic Specialization — CS" },
    date: "2024",
    badge: "CS",
    color: "blue",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "cert-2",
    title: {
      ar: "تطوير واجهات الويب الحديثة بـ React & Next.js",
      en: "Modern Web Development with React & Next.js",
    },
    issuer: { ar: "شهادة تدريبية متخصصة", en: "Professional Training Track" },
    date: "2025",
    badge: "WEB",
    color: "cyan",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "cert-3",
    title: {
      ar: "تطبيقات الذكاء الاصطناعي وبناء المنتجات الذكية",
      en: "Applied AI Tools & Smart Product Building",
    },
    issuer: { ar: "ورشة عملية — AI Engineering", en: "Hands-on AI Engineering" },
    date: "2026",
    badge: "AI",
    color: "gold",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=900&q=80",
  },
];

// =====================================================================
// طموحاتي (3 بطاقات: قصير / متوسط / بعيد المدى)
// =====================================================================
export const ambitions = [
  {
    id: "short",
    color: "cyan",
    timeframe: { ar: "قصير المدى • 2026", en: "Short-Term • 2026" },
    title: { ar: "بناء منتجات ويب مؤثرة", en: "Launch Impactful Web Products" },
    description: {
      ar: "توسيع معرض أعمالي بمشاريع حقيقية تخدم السوق السعودي، وتقديم خدمات تطوير وتصميم ويب عالية الجودة لرواد الأعمال والشركات.",
      en: "Grow my portfolio with high-value products tailored to the Saudi market and partner with founders to launch standout web platforms.",
    },
  },
  {
    id: "mid",
    color: "blue",
    timeframe: { ar: "متوسط المدى • 2–3 سنوات", en: "Mid-Term • 2–3 Years" },
    title: { ar: "إطلاق شركة تقنية ناشئة", en: "Build a Tech Startup" },
    description: {
      ar: "تأسيس منصة SaaS مدعومة بالذكاء الاصطناعي تحل تحديات حقيقية للأعمال الصغيرة والمتوسطة وتقودها فريق تقني طموح.",
      en: "Found an AI-powered SaaS venture solving real operational challenges for SMEs alongside a talented engineering team.",
    },
  },
  {
    id: "long",
    color: "gold",
    timeframe: { ar: "بعيد المدى • رؤية مستقبلية", en: "Long-Term • Vision" },
    title: { ar: "قيادة أثر تقني مستدام", en: "Lead Lasting Tech Impact" },
    description: {
      ar: "المساهمة الفاعلة في مسيرة التحول الرقمي ورؤية السعودية 2030 عبر بناء حلول مبتكرة وتمكين الجيل القادم من المطوّرين.",
      en: "Contribute meaningfully to Vision 2030 digital transformation by building enduring tech ventures and mentoring future builders.",
    },
  },
];

// =====================================================================
// الخدمات (4 خدمات احترافية)
// =====================================================================
export const services = [
  {
    id: "websites",
    icon: "globe",
    accent: "blue",
    code: "service.web()",
    title: { ar: "بناء المواقع الإلكترونية", en: "Building Websites" },
    description: {
      ar: "تصميم وتطوير مواقع تعريفية ومشاريع شخصية وشركات فاخرة وسريعة الاستجابة ومهيأة لمحركات البحث وباللغتين العربية والإنجليزية.",
      en: "Custom-crafted personal, corporate, and landing websites that are blazing fast, SEO-ready, mobile-first, and seamlessly bilingual.",
    },
  },
  {
    id: "ecommerce",
    icon: "bag",
    accent: "gold",
    code: "service.store()",
    title: { ar: "بناء المتاجر الإلكترونية", en: "Building E-Commerce Stores" },
    description: {
      ar: "متاجر إلكترونية عصرية تركز على تجربة الشراء السلسة وإبراز قيمة منتجاتك ورفع معدل التحويل على جميع الأجهزة.",
      en: "Conversion-focused online storefronts designed for effortless shopping, crisp product storytelling, and reliable performance.",
    },
  },
  {
    id: "apps",
    icon: "smartphone",
    accent: "cyan",
    code: "service.app()",
    title: { ar: "بناء التطبيقات", en: "Building Apps" },
    description: {
      ar: "تطوير تطبيقات ويب وجوال عملية بواجهات واضحة وأداء متزن يربط أفكارك بمستخدميك بسهولة ومرونة.",
      en: "Building functional web and mobile applications with clean interfaces, scalable architecture, and delightful everyday UX.",
    },
  },
  {
    id: "consulting",
    icon: "sparkles",
    accent: "blue",
    code: "service.ai()",
    title: { ar: "استشارات التقنية والذكاء الاصطناعي", en: "Tech & AI Consulting" },
    description: {
      ar: "مساعدتك في اختيار التقنيات المناسبة وتوظيف أدوات الذكاء الاصطناعي لتسريع عملك وتقليل التكاليف وبناء ميزة تنافسية.",
      en: "Guiding founders and teams on stack selection, MVP strategy, and integrating modern AI tools to move faster with confidence.",
    },
  },
];

// =====================================================================
// آراء العملاء (3 شهادات مع صور)
// =====================================================================
export const testimonials = [
  {
    id: "test-1",
    name: { ar: "أ. عبدالله العتيبي", en: "Abdullah Al-Otaibi" },
    role: { ar: "مؤسس متجر رقمي — الرياض", en: "E-Commerce Founder — Riyadh" },
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    quote: {
      ar: "محمد يتميز بذوق تصميمي راقٍ وفهم تقني عميق. سلّم موقعنا قبل الموعد وبجودة تفوق التوقعات على الجوال وسطح المكتب.",
      en: "Mohammed combines refined design taste with deep technical skill. He delivered ahead of schedule with outstanding polish on both mobile and desktop.",
    },
  },
  {
    id: "test-2",
    name: { ar: "م. سارة القحطاني", en: "Sarah Al-Qahtani" },
    role: { ar: "مديرة مشاريع تقنية", en: "Tech Project Manager" },
    photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
    quote: {
      ar: "العمل مع محمد مريح جداً؛ تواصله واضح، يستوعب المتطلبات بسرعة، ويقترح دائماً تحسينات ذكية ترفع قيمة المنتج النهائي.",
      en: "Working with Mohammed is effortless. His communication is crystal clear, and he proactively suggests smart UX improvements that elevate the final product.",
    },
  },
  {
    id: "test-3",
    name: { ar: "فيصل الدوسري", en: "Faisal Al-Dosari" },
    role: { ar: "رائد أعمال ومستشار", en: "Entrepreneur & Advisor" },
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    quote: {
      ar: "أعجبني دمجه الرائع بين علوم الحاسب وأدوات الذكاء الاصطناعي الحديثة؛ استطاع تحويل فكرتنا الأولية إلى نموذج رقمي مبهر خلال وقت قياسي.",
      en: "His blend of Computer Science fundamentals and modern AI workflows is impressive. He turned our rough concept into a stunning working product in record time.",
    },
  },
];

// =====================================================================
// المدونة / أفكاري (3 مقالات قصيرة في علوم الحاسب والذكاء الاصطناعي)
// =====================================================================
export const blogPosts = [
  {
    id: "post-1",
    date: { ar: "10 ديسمبر 2026", en: "December 10, 2026" },
    readTime: "4",
    category: { ar: "الذكاء الاصطناعي", en: "AI Engineering" },
    title: {
      ar: "كيف غيّرت أدوات الذكاء الاصطناعي سرعة بناء المنتجات الرقمية؟",
      en: "How AI Tools Transformed the Speed of Building Digital Products",
    },
    excerpt: {
      ar: "أدوات مثل Antigravity وCursor وLovable لم تستبدل المبرمج، بل ضاعفت قدرته على تحويل الأفكار إلى منتجات حقيقية.",
      en: "Tools like Antigravity, Cursor, and Lovable didn't replace engineers—they multiplied how fast we ship real ideas.",
    },
    content: {
      ar: [
        "قبل سنوات قليلة كان بناء نموذج أولي متكامل يحتاج أسابيع طويلة من الإعداد والكتابة المتكررة. اليوم، بفضل أدوات الذكاء الاصطناعي الحديثة مثل Antigravity وCursor وLovable وBolt، يمكن للمطوّر أن يركز على جوهر الفكرة وتجربة المستخدم وبنية النظام.",
        "السر الحقيقي ليس في الاعتماد الأعمى على الذكاء الاصطناعي، بل في امتلاك أساس متين في علوم الحاسب يسمح لك بتوجيه الأداة، مراجعة جودة الكود، وضمان الأداء والأمان وتنظيم المعمارية.",
        "المطوّر الذي يجمع بين الفهم الهندسي الدقيق وإتقان أدوات AI يصبح قادراً على بناء قيمة مضاعفة في وقت قياسي.",
      ],
      en: [
        "Just a few years ago, shipping a polished MVP required weeks of repetitive boilerplate and setup. Today, with AI workflows like Antigravity, Cursor, Lovable, and Bolt, builders can spend far more energy on product strategy, UX, and architecture.",
        "The real advantage isn't blind generation—it's having strong Computer Science fundamentals so you can guide the tools effectively, audit code quality, and guarantee performance, accessibility, and maintainability.",
        "Engineers who pair deep CS thinking with modern AI fluency can deliver extraordinary value in a fraction of the traditional timeline.",
      ],
    },
  },
  {
    id: "post-2",
    date: { ar: "28 نوفمبر 2026", en: "November 28, 2026" },
    readTime: "3",
    category: { ar: "علوم الحاسب", en: "Computer Science" },
    title: {
      ar: "لماذا تظل أساسيات علوم الحاسب أهم استثمار للمطوّر؟",
      en: "Why Computer Science Fundamentals Remain Your Best Investment",
    },
    excerpt: {
      ar: "الأطر البرمجية تتغير كل عام، لكن التفكير الخوارزمي وهياكل البيانات وتصميم الأنظمة هي المهارة التي تدوم.",
      en: "Frameworks shift every year, but algorithmic thinking, data structures, and system design compound forever.",
    },
    content: {
      ar: [
        "في عالم التقنية المتسارع تظهر مكتبات وأطر عمل جديدة باستمرار، لكن المبادئ الأساسية لعلوم الحاسب مثل التعقيد الزمني، هيكلة البيانات، وقواعد البيانات العلائقية تظل الأساس الذي يُبنى عليه كل شيء.",
        "عندما تفهم كيف تعمل الذاكرة وكيف تُنظم الطلبات بين العميل والخادم، يصبح تعلّم أي تقنية جديدة مسألة أيام لا شهور.",
        "لذلك أنصح كل مطوّر طموح بالموازنة بين بناء المشاريع العملية الحديثة وتقوية أساسه الأكاديمي والهندسي باستمرار.",
      ],
      en: [
        "In fast-moving tech ecosystems, libraries come and go constantly. Yet Computer Science fundamentals—algorithmic complexity, data structures, networking, and database modeling—remain the bedrock behind every great product.",
        "Once you understand how systems actually behave under the hood, picking up a new framework becomes a matter of days rather than months.",
        "That balance—shipping real modern projects while deepening core CS intuition—is what turns a coder into a dependable engineer.",
      ],
    },
  },
  {
    id: "post-3",
    date: { ar: "14 نوفمبر 2026", en: "November 14, 2026" },
    readTime: "3",
    category: { ar: "تصميم الواجهات", en: "UI/UX & Design" },
    title: {
      ar: "سر الواجهات الفاخرة: التوازن، التباين، وراحة العين",
      en: "The Secret Behind Luxurious Interfaces: Balance, Contrast & Calm",
    },
    excerpt: {
      ar: "الفخامة في الويب لا تعني كثرة المؤثرات، بل اختيار دقيق للألوان والمسافات البيضاء والتدرج البصري.",
      en: "Luxury on the web isn't visual noise—it's intentional spacing, crisp hierarchy, and effortless readability.",
    },
    content: {
      ar: [
        "كثير من المواقع تفقد جاذبيتها بسبب ازدحام العناصر وكثرة الألوان والحركات المبالغ فيها. التصميم الاحترافي يبدأ بإعطاء كل عنصر مساحة تنفّس مريحة وهدفاً واضحاً.",
        "عند دعم اللغتين العربية والإنجليزية، يجب احترام خصوصية كل لغة في الاتجاه والخطوط وتباعد السطور حتى تبدو كل نسخة وكأنها صُمّمت خصيصاً لها.",
        "البساطة الذكية مع لمسات تفاعلية دقيقة وسريعة (300ms) هي ما يجعل المستخدم يتذكر موقعك ويستمتع بتصفحه.",
      ],
      en: [
        "Many websites lose their elegance through clutter, harsh colors, and exaggerated animations. Great design starts by giving every element room to breathe and a clear purpose.",
        "When building bilingual Arabic and English sites, each language deserves native typography, line height, and RTL/LTR balance so neither feels like an afterthought.",
        "Thoughtful restraint paired with snappy, purposeful micro-interactions (around 300ms) is what makes an interface feel truly unforgettable.",
      ],
    },
  },
];
