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

const fifthsChecks = [
  {
    name: "Inter-eye distance / eye width",
    guide: "1.0",
    text: "The gap between the inner corners compared to one eye's width. The five-eye drawing convention treats these as equal, so the guide is 1.0.",
  },
  {
    name: "Face width / five-eye width",
    guide: "1.0",
    text: "The full face width divided by five times one eye width. In the same convention the face should span five eye widths, so the guide is again 1.0.",
  },
  {
    name: "Outer-eye width / face width",
    guide: "0.60",
    text: "From the outer corner of one eye to the outer corner of the other, over the full face width. The five-eye construction fixes this at three fifths, an exact 3/5, so the guide shows 0.60 rather than a rounded rule of thumb.",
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
    a: "Use the facial thirds calculator at the top of this page: upload a straight-on still photo, place the landmarks, then read the Mid-face height / lower-face height row and toggle the thirds-and-fifths overlay. No signup. The photo stays on your device.",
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

      {/* Section 1: tool and direct answer */}
      <section className="max-w-3xl">
        <h1 className="text-[clamp(2.6rem,5vw,3.8rem)] leading-none text-ink">Facial Thirds Test</h1>
        <p className="mt-4 text-base leading-7 text-muted">
          Upload a straight-on photo, place the landmarks, and the thirds math runs entirely in your browser.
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
        <p className="mt-4 leading-7 text-muted">
          This facial thirds calculator measures thirds in your browser: upload a photo, place the feature points, and
          read the upper, middle, and lower thirds shares, the midface to lower face ratio, and the thirds and fifths
          overlay drawn on the same photo.
        </p>
        <Link
          className="mt-8 inline-flex items-center justify-center bg-ink px-7 py-3.5 rounded-lg font-semibold text-paper hover:opacity-90 transition"
          href="#measure-embed"
        >
          Run the free facial thirds test &rarr;
        </Link>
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

      {/* Section 2: what the three bands cover — said once */}
      <section className="mt-16">
        <h2 className="text-3xl text-ink">What the three bands cover</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          Classic facial thirds are three stacked bands of roughly equal height, and this page states that idea once and
          keeps it in one place. The upper third runs from the hairline — or the visible forehead top in a photo where
          the hairline is hidden — down to the brow line. The middle third runs from the brow line to the base of the
          nose. The lower third runs from the nose base to the chin tip. Drawing grids often treat those three bands as
          equal; real faces usually sit close to that idea without matching it exactly, which is why the tool reports a
          number instead of a verdict.
        </p>
        <p className="mt-4 max-w-3xl leading-7 text-muted">
          Use a straight-on still taken at eye level. A turned or tilted head shortens one band and stretches another, so
          the ratio can look off even when the face itself is balanced. The tool levels head tilt automatically, but it
          cannot undo a turned head, and a wide-angle selfie enlarges the middle of the face. Hair pulled back from the
          forehead, a neutral expression, and soft front light all make the landmark lines easier to place, which is what
          the numbers depend on.
        </p>
      </section>

      {/* Section 3: the midface to lower face ratio — one section */}
      <section className="mt-16">
        <h2 className="text-3xl text-ink">The midface to lower face ratio</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          The midface to lower face ratio is the numeric check behind the thirds idea. Mid-face height runs from the brow
          line to the base of the nose (the landmark called subnasale). Lower-face height runs from the subnasale to the
          chin tip (menton). Dividing the first by the second gives a unitless number, and the thirds guide for that
          number is {MID_FACE_GUIDE}: bands of equal height. The result carries no unit — the millimeters or pixels cancel
          out — as long as both distances are measured in the same unit on a level photo.
        </p>
        <h3 className="mt-6 text-xl text-ink">Primary source and formula</h3>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          The reference comes from this site&rsquo;s locked measurement catalog (data/measurements.v1.json), row
          &ldquo;mid-face over lower face&rdquo;, independent reference {MID_FACE_GUIDE}, labeled &ldquo;Thirds
          guide&rdquo;. The 1.0 encodes the classical equal-thirds drawing convention, not a medical standard and not a
          golden-ratio row. The formula is ratio = mid-face height ÷ lower-face height, and the table reports the
          difference from the guide rounded to two decimals.
        </p>
        <h3 className="mt-6 text-xl text-ink">A worked example</h3>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          The example separates what you supply from what the catalog already contains.
        </p>
        <ul className="mt-4 max-w-3xl list-disc pl-5 leading-7 text-muted">
          <li>
            Required inputs, measured on your photo: brow line to nose base = 61.0 mm; nose base to chin tip = 62.0 mm.
          </li>
          <li>
            Decoded values, read from the catalog rather than the photo: thirds guide {MID_FACE_GUIDE} (unitless);
            formula mid-face ÷ lower-face; difference rule result − guide at two decimals.
          </li>
        </ul>
        <p className="mt-4 max-w-3xl leading-7 text-muted">
          Divide: 61.0 ÷ 62.0 = 0.98387…, shown as 0.98. The difference from the guide is 0.98 − 1.00 = −0.02, so the
          mid-face band reads slightly shorter than the lower band. Independent check: 0.98387 × 62.0 mm = 61.0 mm,
          which matches the input, so the division is right. Reversing the two inputs would give 62.0 ÷ 61.0 = 1.02 —
          the order matters, and the tool fixes the order in the row definition.
        </p>
        <p className="mt-4 max-w-3xl leading-7 text-muted">
          One missing input means no result. If the chin is out of frame, the brow is covered by hair, or a landmark
          cannot be placed, the lower-face distance is unknown and the tool shows &ldquo;not measurable&rdquo; instead of
          inventing a number. No partial ratio, no fallback figure: the row simply stays empty until both distances
          exist.
        </p>
      </section>

      {/* Section 4: the thirds and fifths overlay — one section */}
      <section className="mt-16">
        <h2 className="text-3xl text-ink">The thirds and fifths overlay</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          The thirds and fifths overlay is the visual half of the test, and this page describes it once, in one place.
          Toggling it draws three equal height bands across the selected face window and five equal width columns across
          it, directly on your photo, so you can see where the brow, nose base, and chin sit relative to the guide lines
          instead of trusting the table alone.
        </p>
        <p className="mt-4 max-w-3xl leading-7 text-muted">
          The overlay is not a golden-ratio row. It carries no φ and no derived visible-window number of its own — the
          bands are plain equal divisions of the window you selected, drawn from the same landmarks as the ratio table.
          That makes it a drawing and layout aid: the thirds bands sit behind the ratio row you just read, and the fifths
          columns back the companion checks below. If the window runs from the visible forehead rather than the
          hairline, the overlay divides exactly that span, so it stays honest about what it covers.
        </p>
      </section>

      {/* Section 5: companion fifths checks */}
      <section className="mt-16">
        <h2 className="text-3xl text-ink">Companion fifths checks</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          In the same Thirds and fifths group of the results table, three width checks sit beside the vertical thirds.
          They describe width columns, not the vertical bands, so they answer a different question about the same photo.
        </p>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {fifthsChecks.map((c) => (
            <li key={c.name} className="py-4 flex gap-5 items-baseline">
              <span className="tabular-nums text-2xl text-ink font-semibold shrink-0 w-20">{c.guide}</span>
              <div>
                <p className="font-semibold text-ink">{c.name}</p>
                <p className="mt-1 text-sm leading-6 text-muted">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          These values are this site&rsquo;s design references, not a standard of appearance.
        </p>
      </section>

      {/* Section 6: how to run the test */}
      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">How to run the test</h2>
        <ol className="mt-4 space-y-3 leading-7 text-ink list-decimal pl-5">
          <li>Open the free calculator at the top of this page and upload a straight-on still photo (not a live camera feed).</li>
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

      {/* Section 7: keeping a copy of your numbers — reworded against the homepage */}
      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Keeping a copy of your numbers</h2>
        <p className="mt-3 leading-7 text-muted">
          Every ratio, the landmark drawing, and the thirds-and-fifths overlay stay free to read on screen, in the
          browser, for as long as the photo is open. Nothing about reading the results on this page requires payment or
          an account.
        </p>
        <p className="mt-4 leading-7 text-muted">
          When you want the session to outlive the tab, the calculator can save the marked-up photo as a high-resolution
          image together with a one-page PDF summary of the full table — the same rows you saw on screen, with the
          landmark drawing attached. That saved file is an optional one-time unlock inside the tool; the on-screen test
          itself never asks for it.
        </p>
      </section>

      {/* Section 8: questions */}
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
