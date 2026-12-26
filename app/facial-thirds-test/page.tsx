import Link from "next/link";
import { EmbedMeasure } from "@/components/measure/EmbedMeasure";
import { pageMeta, siteUrl } from "@/lib/seo";
import { formatReference, PHI, rowById } from "@/lib/measurements";

const PHI_TEXT = formatReference(PHI);
const midFaceValue = rowById("mid-face-over-lower-face")?.references.independent?.value;
const MID_FACE_GUIDE = midFaceValue === 1 ? "1.0" : midFaceValue != null ? formatReference(midFaceValue) : "1.0";
const chinClassic = rowById("chin-length-over-nose-to-mouth")?.classicThirdsComparison;
const CLASSIC_THIRDS_SPLIT = chinClassic != null ? String(chinClassic) : "2";

export const metadata = pageMeta({
  title: "Facial Thirds Test — Check Your Facial Thirds From a Photo",
  description:
    "Run a free facial thirds test on a still photo. See upper, middle, and lower thirds, the mid-face to lower-face check, and the in-browser overlay.",
  path: "/facial-thirds-test/",
});

const checks = [
  {
    name: "Mid-face height / lower-face height",
    ratio: "1.0",
    label: "Thirds guide",
    text: "Mid-face is brow line to the base of the nose (subnasale). Lower face is subnasale to the chin tip (menton). After the frame is leveled so the eye line is horizontal, the ratio compares those two bands. A value of 1.0 means they match in height.",
  },
  {
    name: "Thirds and fifths overlay",
    ratio: "grid",
    label: "Visual guide",
    text: "A drawing overlay that divides the selected face window into equal vertical thirds and horizontal fifths. It is not a golden-ratio row and has no φ or derived visible-window number of its own — it shows where the bands sit on the photo.",
  },
  {
    name: "Companion fifths checks",
    ratio: "fifths",
    label: "Fifths guide",
    text: "In the same Thirds and fifths group: inter-eye distance / eye width (1.0), face width / five-eye width (1.0), and outer-eye width / face width (exact 3/5). They describe width columns, not the vertical thirds.",
  },
];

const faqs = [
  {
    q: "What are facial thirds?",
    a: "Facial thirds split the face into three vertical bands: upper third (hairline or visible forehead to the brow), middle third (brow to the base of the nose), and lower third (base of the nose to the chin). In drawing guides those bands are often treated as roughly equal.",
  },
  {
    q: "What does this facial thirds test measure?",
    a: "On a straight-on still photo you upload, the calculator measures mid-face height over lower-face height against a thirds guide of 1.0, and can show the thirds-and-fifths overlay on the same landmarks. Work runs in your browser; the photo never leaves your device. This is a photo test, not a live camera feed.",
  },
  {
    q: "Does the tool also score the upper third by itself?",
    a: "There is no separate upper-third ratio row. The numeric thirds check is mid-face over lower-face. The upper band appears in the measuring window (hairline or visible forehead to chin) and in the thirds-and-fifths overlay that draws three equal height bands across that window.",
  },
  {
    q: "Is facial thirds the same as the golden ratio?",
    a: `No. The thirds guide uses ${MID_FACE_GUIDE} for equal mid-face and lower-face bands. Golden-ratio rows use ${PHI_TEXT} (or a derived visible-window reference). One related lower-face split — chin length / nose-to-mouth — is labeled a golden ratio reference of ${PHI_TEXT}; a classic thirds-style split of those same two segments is about ${CLASSIC_THIRDS_SPLIT}, and that is a different construction, not a fault in the face.`,
  },
  {
    q: "How do I run the facial thirds test for free?",
    a: "Open the golden ratio face calculator on this site, upload a straight-on still photo, place the landmarks, then read the Mid-face height / lower-face height row and toggle the thirds-and-fifths overlay. No signup. The photo stays on your device.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: "Facial Thirds Test — Check Your Facial Thirds From a Photo",
      description:
        "Run a free facial thirds test on a still photo. See upper, middle, and lower thirds, the mid-face to lower-face check, and the in-browser overlay.",
      url: `${siteUrl}/facial-thirds-test/`,
      publisher: { "@type": "Organization", name: "PhiRatio", url: siteUrl },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function FacialThirdsTestPage() {
  return (
    <main className="mx-auto max-w-[1120px] px-4 py-12 min-[900px]:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="max-w-3xl">
        <h1 className="text-[clamp(2.6rem,5vw,3.8rem)] leading-none text-ink">Facial Thirds Test</h1>
        <p className="mt-4 text-sm leading-6 text-muted">
          Need the grid as a file? The{" "}
          <Link href="/templates/" className="text-link underline underline-offset-4">
            golden ratio face template
          </Link>{" "}
          is a free transparent PNG or SVG you can overlay on any photo in your editor.
        </p>
        <p className="mt-5 text-lg leading-8 text-ink">
          Facial thirds divide a face into upper, middle, and lower bands — hairline or visible forehead to brow, brow to
          the base of the nose, and nose base to chin. This test checks those bands on a still photo you upload and
          compares mid-face height to lower-face height — the midface to lower face ratio — against a thirds guide of 1.0.
        </p>
        <p className="mt-4 leading-7 text-muted">
          The work happens in your browser. The photo never leaves your device, and there is no signup. This is a photo
          test, not a live camera feed — you place landmarks on one straight-on still, then read the ratios and overlay.
        </p>
        <Link
          className="mt-8 inline-flex items-center justify-center bg-ink px-7 py-3.5 rounded-lg font-semibold text-paper hover:opacity-90 transition"
          href="#measure-embed"
        >
          Run the free facial thirds test &rarr;
        </Link>
        <p className="mt-3 text-sm text-muted">
          Upload a still photo in the calculator, place the landmarks, and the ratios are computed in your browser.
        </p>
      </section>

      <div className="mt-12">
        <EmbedMeasure mode="thirds" />
      </div>

      {/* Diagram: three vertical thirds on a constructed face outline */}
      <section className="mt-14" aria-hidden="false">
        <div className="checker rounded-2xl border border-line p-4 max-w-xl mx-auto">
          <svg
            viewBox="0 0 420 520"
            className="w-full h-auto"
            role="img"
            aria-label="Diagram of facial thirds: upper third from hairline to brow, middle third from brow to nose base, lower third from nose base to chin"
          >
            <title>Facial thirds across the face height</title>
            <ellipse cx="210" cy="270" rx="150" ry="215" fill="none" stroke="#745812" strokeWidth="2.5" />
            {/* thirds lines */}
            <path d="M70 128 H350" stroke="#745812" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.7" />
            <path d="M70 270 H350" stroke="#745812" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.7" />
            <path d="M70 412 H350" stroke="#745812" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.7" />
            {/* brows */}
            <path
              d="M108 188 C135 175 165 174 186 182 M234 182 C255 174 285 175 312 188"
              fill="none"
              stroke="#1f2937"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* eyes */}
            <path d="M115 220 h65 M240 220 h65" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
            {/* nose + mouth */}
            <path d="M210 232 v58" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
            <path d="M192 290 H228" stroke="#1f2937" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M168 342 Q210 366 252 342" fill="none" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
            {/* labels */}
            <text x="40" y="100" textAnchor="start" fontSize="13" fill="#745812" fontFamily="inherit">
              1 · upper third
            </text>
            <text x="40" y="210" textAnchor="start" fontSize="13" fill="#745812" fontFamily="inherit">
              2 · middle third
            </text>
            <text x="40" y="350" textAnchor="start" fontSize="13" fill="#745812" fontFamily="inherit">
              3 · lower third
            </text>
            <text x="210" y="500" textAnchor="middle" fontSize="12" fill="#1f2937" fontFamily="inherit">
              mid-face ÷ lower-face → 1.0 guide
            </text>
          </svg>
        </div>
        <p className="mt-2 text-xs text-muted text-center max-w-xl mx-auto">
          Constructed reference diagram (not a photograph). Source: original PhiRatio artwork.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl text-ink">What facial thirds are</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          Classic facial thirds are three stacked bands of roughly equal height. The upper third runs from the hairline
          (or the visible forehead top in a photo) down to the brow line. The middle third runs from the brow line to
          the base of the nose. The lower third runs from the nose base to the chin tip. Drawing grids often treat
          those three bands as equal; real faces usually sit close to that idea without matching it exactly.
        </p>
        <p className="mt-4 max-w-3xl leading-7 text-muted">
          Use a straight-on still at eye level. A turned or tilted head shortens one band and stretches another, so the
          ratio can look off even when the face itself is balanced.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl text-ink">How this facial thirds test measures a photo</h2>
        <p className="mt-3 max-w-2xl leading-7 text-muted">
          The calculator does not invent a beauty score. It computes the locked mid-face / lower-face ratio, offers the
          thirds-and-fifths overlay, and keeps related fifths checks in the same results table.
        </p>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {checks.map((c) => (
            <li key={c.name} className="py-4 flex gap-5 items-baseline">
              <span className="tabular-nums text-2xl text-ink font-semibold shrink-0 w-20">{c.ratio}</span>
              <div>
                <h3 className="font-semibold text-ink">{c.name}</h3>
                <p className="mt-0.5 text-xs uppercase tracking-wider text-muted">{c.label}</p>
                <p className="mt-1 text-sm leading-6 text-muted">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          These values are this site&rsquo;s design references, not a standard of appearance.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">How to run the test</h2>
        <ol className="mt-4 space-y-3 leading-7 text-ink list-decimal pl-5">
          <li>Open the free calculator on the homepage and upload a straight-on still photo (not a live camera feed).</li>
          <li>Confirm the landmarks: hairline or visible forehead, brows, eye corners, nose base, mouth, and chin.</li>
          <li>Read Mid-face height / lower-face height in the Thirds and fifths group — the thirds guide is 1.0.</li>
          <li>Toggle the thirds-and-fifths overlay to see the equal-height bands drawn on the photo.</li>
        </ol>
        <p className="mt-4 leading-7 text-muted">
          Prefer a neutral expression and a level camera. If you only need transparent grids for another editor, the{" "}
          <Link href="/templates/" className="text-link underline underline-offset-4">
            free thirds-and-fifths templates
          </Link>{" "}
          are the same construction as a downloadable overlay.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl text-ink">Questions</h2>
        <dl className="mt-6 divide-y divide-line border-y border-line max-w-3xl">
          {faqs.map((f) => (
            <div key={f.q} className="py-4">
              <dt className="text-lg font-semibold text-ink">{f.q}</dt>
              <dd className="mt-2 leading-7 text-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/face-symmetry-test/">
          <h2 className="text-lg text-ink">Face symmetry test</h2>
          <p className="mt-2 text-sm leading-6 text-muted">The three left-right mirror checks that sit beside the thirds rows.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/templates/">
          <h2 className="text-lg text-ink">Free face templates</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Transparent PNG and SVG thirds-and-fifths grids to overlay in any editor.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/">
          <h2 className="text-lg text-ink">Golden ratio calculator</h2>
          <p className="mt-2 text-sm leading-6 text-muted">11 ratio checks plus the thirds-and-fifths overlay, computed in your browser.</p>
        </Link>
      </section>

      <p className="mt-4 text-sm text-muted">
        Want the raw numbers first? The{" "}
        <Link href="/face-measurements/" className="text-link underline underline-offset-4">
          face measurements
        </Link>{" "}
        guide walks through face length and cheekbone width with a ruler or a photo.
      </p>
    </main>
  );
}
