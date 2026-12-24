"use client";

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { uiText } from "@/data/content";
import defaultData from "@/data/data.json";

const AppContext = createContext(null);

export function AppProvider({ initialData, children }) {
  const [data, setData] = useState(initialData || defaultData);
  const [lang, setLangState] = useState(
    (initialData || defaultData).siteConfig?.defaultLanguage || "ar"
  );
  const [theme, setThemeState] = useState(
    (initialData || defaultData).siteConfig?.defaultTheme || "dark"
  );
  const [toast, setToast] = useState(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);

  // Sync if server passes updated initialData on refresh/navigation
  useEffect(() => {
    if (initialData) setData(initialData);
  }, [initialData]);

  // Hydrate persisted preferences after mount to prevent SSR mismatch
  useEffect(() => {
    try {
      const savedLang = window.localStorage.getItem("ms-portfolio-lang");
      const savedTheme = window.localStorage.getItem("ms-portfolio-theme");
      if (savedLang === "ar" || savedLang === "en") setLangState(savedLang);
      if (savedTheme === "dark" || savedTheme === "light") setThemeState(savedTheme);
    } catch {
      // Ignore storage access errors in private browsing
    }
  }, []);

  // Apply lang, RTL/LTR direction, and document title whenever language or data changes
  useEffect(() => {
    const html = document.documentElement;
    const isArabic = lang === "ar";
    html.lang = lang;
    html.dir = isArabic ? "rtl" : "ltr";
    const fullName = data?.personalInfo?.name?.[lang] || (isArabic ? "محمد عبده السالمي" : "Mohammed Abdo Al-Salmi");
    const isAdminRoute = window.location.pathname.startsWith("/admin");
    if (!isAdminRoute) {
      document.title = isArabic
        ? `${fullName} | أخصائي علوم حاسب ومطوّر ويب`
        : `${fullName} | Computer Science Specialist & Web Developer`;
    }
    try {
      window.localStorage.setItem("ms-portfolio-lang", lang);
    } catch {}
  }, [lang, data]);

  // Apply dark/light mode class on <html>
  useEffect(() => {
    const html = document.documentElement;
    if (theme === "dark") {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
    try {
      window.localStorage.setItem("ms-portfolio-theme", theme);
    } catch {}
  }, [theme]);

  const setLang = useCallback((nextLang) => {
    if (nextLang === "ar" || nextLang === "en") {
      setLangState(nextLang);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const showToast = useCallback((message, variant = "info", duration = 2800) => {
    const id = Date.now();
    setToast({ id, message, variant });
    window.setTimeout(() => {
      setToast((current) => (current && current.id === id ? null : current));
    }, duration);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const t = useMemo(() => uiText[lang] || uiText.ar, [lang]);

  const value = useMemo(
    () => ({
      data,
      setData,
      lang,
      isRtl: lang === "ar",
      setLang,
      theme,
      isDark: theme === "dark",
      toggleTheme,
      t,
      toast,
      showToast,
      dismissToast,
      cvModalOpen,
      setCvModalOpen,
    }),
    [data, lang, setLang, theme, toggleTheme, t, toast, showToast, dismissToast, cvModalOpen]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
