import { notFound } from "next/navigation";
import { readPortfolioData } from "@/lib/dataStore";
import { normalizePortfolioData } from "@/lib/portfolioDefaults";
import ArticleDetailClient from "@/components/sections/ArticleDetailClient";

export const dynamic = "force-dynamic";

export default async function ArticlePage({ params }) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id || "");

  const raw = await readPortfolioData();
  const data = normalizePortfolioData(raw);
  const article = (data.articles || []).find(
    (art) => art.id === decodedId && art.status === "published"
  );

  if (!article) {
    notFound();
  }

  return (
    <ArticleDetailClient
      article={article}
      whatsappNumber={data.personalInfo?.whatsappNumber}
      ownerName={data.personalInfo?.name}
    />
  );
}
