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
      <section className="mx-auto max-w-[1120px] px-4 pb-14 min-[900px]:px-12">
        <p className="max-w-3xl leading-7 text-muted">
          Prefer to overlay the proportions yourself in Canva, Figma, or Photoshop? Download a free{" "}
          <Link href="/templates/" className="text-link underline underline-offset-4">
            golden ratio face template
          </Link>{" "}
          as a transparent PNG or SVG and place the same grid on any photo or drawing.
        </p>
      </section>
      <FaqList />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
