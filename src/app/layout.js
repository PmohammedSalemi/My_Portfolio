import {
  IBM_Plex_Sans_Arabic,
  Tajawal,
  Cairo,
  Inter,
  Poppins,
  Space_Grotesk,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { readPortfolioData } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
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
  const initialData = await readPortfolioData();
  const fontVars = [
    ibmArabic.variable,
    tajawal.variable,
    cairo.variable,
    inter.variable,
    poppins.variable,
    spaceGrotesk.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return (
    <html lang="ar" dir="rtl" className={`dark ${fontVars}`} suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-gold/30 selection:text-white">
        <AppProvider initialData={initialData}>{children}</AppProvider>
      </body>
    </html>
  );
}
