import {
  IBM_Plex_Sans_Arabic,
  Cairo,
  Inter,
  Space_Grotesk,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { readPortfolioDataCached } from "@/lib/dataStore";

export const revalidate = 300;

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
  preload: true,
});

const cairo = Cairo({
  subsets: ["arabic"],
  weight: ["700", "800"],
  variable: "--font-cairo",
  display: "swap",
  preload: false,
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
  preload: false,
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

export const metadata = {
  metadataBase: new URL("https://mohammed-alsalmi.dev"),
  title: "محمد عبده السالمي | أخصائي علوم حاسب ومطوّر ويب — Mohammed Abdo Al-Salmi",
  description:
    "الموقع الشخصي والأعمال الرسمية لمحمد عبده السالمي — أخصائي علوم حاسب ومطوّر ومصمم ويب ورائد أعمال تقني في الرياض. Official portfolio of Mohammed Abdo Al-Salmi, Computer Science Specialist & Web Developer in Riyadh, Saudi Arabia.",
  keywords: [
    "محمد عبده السالمي",
    "Mohammed Abdo Al-Salmi",
    "علوم الحاسب",
    "Computer Science",
    "مطوّر ويب الرياض",
    "Web Developer Riyadh",
    "Next.js",
    "React",
    "AI Tools",
  ],
  authors: [{ name: "Mohammed Abdo Al-Salmi" }],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Mohammed Abdo Al-Salmi | محمد عبده السالمي",
    description:
      "I turn ideas into real digital products with code and creativity — أحوّل الأفكار إلى منتجات رقمية حقيقية بالكود والإبداع.",
    type: "website",
    locale: "ar_SA",
    alternateLocale: ["en_US"],
    images: ["/profile.jpg"],
  },
};

export default async function RootLayout({ children }) {
  const initialData = await readPortfolioDataCached();
  const fontVars = [
    ibmArabic.variable,
    cairo.variable,
    inter.variable,
    spaceGrotesk.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return (
    <html lang="ar" dir="rtl" className={`dark ${fontVars}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("ms-portfolio-theme");if(t==="light"){document.documentElement.classList.remove("dark");}else{document.documentElement.classList.add("dark");}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-accent/30 selection:text-ink">
        <AppProvider initialData={initialData}>{children}</AppProvider>
      </body>
    </html>
  );
}
