import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { HomeExplain } from "@/components/home/HomeExplain";
import { HomeGuides } from "@/components/home/HomeGuides";
import { MeasureApp } from "@/components/measure/MeasureApp";
import { HOME_META_DESCRIPTION, HOME_META_TITLE } from "@/lib/copy";
import { getFaqItems } from "@/lib/faq";
import { price } from "@/lib/pricing";
import { pageMeta, siteUrl } from "@/lib/seo";

export const metadata = pageMeta({
  title: HOME_META_TITLE,
  description: HOME_META_DESCRIPTION,
  path: "/",
});

export default function HomePage() {
  const faq = getFaqItems();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "PhiRatio",
        applicationCategory: "DesignApplication",
        operatingSystem: "Web",
        url: `${siteUrl}/`,
        description: "A golden ratio face calculator that measures facial proportions and overlays a reference grid in the browser.",
        offers: {
          "@type": "Offer",
          price: price.amount.toFixed(2),
          priceCurrency: price.currency,
          description: "One-time unlock for high-resolution export and a PDF report.",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };

  return (
    <main>
      <MeasureApp />
      <HomeGuides />
      <HomeExplain />
      <FaqList />
      <p className="mt-10 max-w-3xl leading-7 text-muted">
        Prefer an overlay you can drop on any photo? The{" "}
        <Link className="text-link underline underline-offset-4" href="/templates/">
          golden ratio face template
        </Link>{" "}
        library has transparent PNG and SVG grids for Canva, Figma, and Photoshop.
      </p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
