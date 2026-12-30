import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { EmbedMeasure } from "@/components/measure/EmbedMeasure";
import { pageMeta, siteUrl } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Face Shape Guide — Square, Oval, Diamond & How to Tell",
  description:
    "How to tell your face shape from one photo: compare the four widths and the length-to-width ratio, then match the square, oval, diamond, round, heart, oblong, or triangle profile that fits.",
  path: "/face-shape-guide/",
});

type Shape = {
  id: string;
  name: string;
  aka?: string;
  markers: string[];
  widest: string;
  jaw: string;
  notes: string;
};

const shapes: Shape[] = [
  {
    id: "oval",
    name: "Oval",
    markers: [
      "Face length is noticeably greater than cheekbone width.",
      "Cheekbones are the widest point; the forehead is slightly wider than the jaw.",
      "The jawline is rounded, not angular.",
    ],
    widest: "Cheekbones",
    jaw: "Soft, rounded",
    notes:
      "The most common reference shape in grooming and eyewear guides — most other shapes are described by how they differ from this one. If your length-to-width ratio reads high and your angles are soft, you are likely here. Oval is also the generous category: faces that only slightly miss another shape's test often land back here, which is why strict measurement moves some self-reported ovals into oblong or heart territory.",
  },
  {
    id: "square",
    name: "Square",
    markers: [
      "Face length and cheekbone width are close to each other.",
      "Forehead, cheekbones, and jaw share nearly the same width.",
      "The jaw has strong, defined angles.",
    ],
    widest: "Even — forehead to jaw",
    jaw: "Angular, wide",
    notes:
      "The giveaway versus oval is the combination of short length and hard corners: measure the jaw angle against the hairline-to-chin line in a straight-on photo and the width will not taper. Round faces also measure close to even, but without the corner — if all three widths tie and the jaw corner is visibly sharp, you are square, not round.",
  },
  {
    id: "diamond",
    name: "Diamond",
    markers: [
      "Cheekbones are clearly the widest point of the face.",
      "The forehead is narrow relative to the cheekbones.",
      "The chin is pointed and the jawline tapers steeply.",
    ],
    widest: "High cheekbones",
    jaw: "Narrow, tapering to a point",
    notes:
      "The rarest shape in most surveys and the one most often confused with oval. The test: compare forehead width to cheekbone width. Oval keeps a gentle taper top to bottom; diamond has a distinct pinch at the temples with wide, high cheekbones. The pointed chin plus that temple pinch is what separates diamond from every tapering neighbor.",
  },
  {
    id: "round",
    name: "Round",
    markers: [
      "Face length and width are close, like a square face.",
      "Cheekbones are the widest point, but softly.",
      "No sharp jaw corners — the outline is curved.",
    ],
    widest: "Cheekbones",
    jaw: "Curved, no corner",
    notes:
      "Square and round measure almost identically on length-versus-width. The separator is angularity: look at the back corners of the jaw in a straight-on photo. Full cheeks and a shorter chin reinforce the read. Because soft tissue can add the fullness, a weight change can push a measured oval into round-adjacent territory without the bone proportions moving at all.",
  },
  {
    id: "oblong",
    name: "Oblong (rectangular)",
    aka: "rectangle, oblong face shape",
    markers: [
      "Face length is clearly the largest number, greater than oval.",
      "Forehead, cheekbones, and jaw are about equal in width.",
      "The sides of the face run straight down.",
    ],
    widest: "Even — straight sides",
    jaw: "Can be angular or soft, but never wide",
    notes:
      "Think square stretched vertically: even widths all the way down, but a long window. Hairline and chin position matter here — a high hairline can make any face read oblong in a photo, so read the length from the window your measurement method actually chose, and stay consistent when you re-check.",
  },
  {
    id: "heart",
    name: "Heart",
    aka: "triangle-inverted, widow's peak",
    markers: [
      "The forehead and temples are the widest part.",
      "The face narrows steadily toward the chin.",
      "The chin is pointed; a widow's peak hairline is common.",
    ],
    widest: "Forehead / temples",
    jaw: "Narrow, pointed chin",
    notes:
      "The mirror image of a triangle face: widest at the top. Diamond is the confusable cousin — diamond also has a narrow forehead and pointed chin, so check the cheekbones: heart peaks at the temples, diamond peaks lower at the cheekbone arch. A widow's peak hairline is a supporting sign, not a test on its own.",
  },
  {
    id: "triangle",
    name: "Triangle (pear)",
    markers: [
      "The jaw is the widest part of the face.",
      "Width decreases going up: jaw wider than cheekbones, cheekbones wider than forehead.",
      "The chin is broad rather than pointed.",
    ],
    widest: "Jaw",
    jaw: "Broad, full",
    notes:
      "Least frequently reported shape. The forehead-to-jaw widening is the whole test — a square face is even from forehead to jaw, so if your jaw measures wider than your temples you are outside square. The broad chin is the second confirming sign; a wide jaw with a pointed chin usually means the read belongs to another row of the table below.",
  },
];

const faqs: { q: string; a: ReactNode }[] = [
  {
    q: "What is my face shape?",
    a: (
      <>
        Your shape is decided by which of your four spans is largest — face length, cheek width, forehead width, or
        jaw width — and by whether the jaw corner is an angle or a curve. Take the numbers once: the{" "}
        <Link href="/face-measurements/" className="text-link underline underline-offset-4">
          face measurement guide
        </Link>{" "}
        walks through each one step by step. Then match the combination against the seven shapes on this page — every
        realistic combination maps to exactly one of them.
      </>
    ),
  },
  {
    q: "How do I find my face shape in one photo?",
    a: (
      <>
        Face the camera squarely at eye level, hair pulled back, neutral expression. Upload that photo to the tool
        above, place the landmarks it asks for, and compare the four spans it reads off the same points. A turned head
        or a wide-angle selfie distorts the widths, which is the most common reason people misclassify themselves. If
        you would rather take the numbers by hand, the{" "}
        <Link href="/face-measurements/" className="text-link underline underline-offset-4">
          photo-assisted measurement method
        </Link>{" "}
        covers the landmarks and the arithmetic.
      </>
    ),
  },
  {
    q: "What is the difference between a square face and a round face?",
    a: "Both measure short — length and width close together. The difference is the jaw: a square face has visible hard corners at the back of the jaw, a round face has a continuous curve. If you cannot tell from a photo, look at the shadow line under the ear — a corner creates an angle, a curve does not.",
  },
  {
    q: "Is oval face shape actually the most common?",
    a: "It is the most common label people self-report and the one most guides treat as the baseline, partly because the category is generous: faces only need a moderate length advantage and a soft jaw to qualify. Strict measurement moves some reported oval faces into oblong or heart territory.",
  },
  {
    q: "Does face shape change with age or weight?",
    a: "The bone measurements — length, widths, jaw angle — stay fixed, but soft tissue shifts the read. Cheek and jaw fullness from weight change can push a measured oval into round-adjacent territory, and age-related volume loss in the face can make a previously full mid-face read more diamond or oblong. Bone structure decides the shape; the photo reads the current soft-tissue version of it.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: "Face Shape Guide — Square, Oval, Diamond & How to Tell",
      description:
        "How to tell your face shape from one photo: compare the four widths and the length-to-width ratio, then match one of seven face shapes on this page.",
      url: `${siteUrl}/face-shape-guide/`,
      publisher: { "@type": "Organization", name: "PhiRatio", url: siteUrl },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: typeof f.a === "string" ? f.a : "See the face shape guide for the full answer with links to the measurement steps.",
        },
      })),
    },
  ],
};

export default function FaceShapeGuidePage() {
  return (
    <main className="mx-auto max-w-[1120px] px-4 py-12 min-[900px]:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="max-w-3xl">
        <h1 className="text-[clamp(2.6rem,5vw,3.8rem)] leading-none text-ink">Face Shape Guide</h1>
        <p className="mt-5 text-lg leading-8 text-ink">
          This face shape guide is how to tell face shape from the four spans the site tool already reads off your
          photo. Compare face length, cheek width, forehead width, and jaw width, then match one of the seven shapes —
          square, oval, diamond, round, heart, oblong, or triangle — on this page.
        </p>
        <p className="mt-4 leading-7 text-muted">
          The measuring itself lives on the measurement page; this page only names the shape. Every width comparison
          below is a judgment you can make from numbers the embedded tool produces right here, so the match never
          turns into a second calculator and never scores attractiveness.
        </p>
      </section>

      <section className="mt-16 max-w-3xl" id="upload-four-widths">
        <h2 className="text-3xl text-ink">Upload a photo and place the landmarks</h2>
        <p className="mt-3 leading-7 text-muted">
          Upload one straight-on, eye-level photo in the site measure tool below and place the landmarks it asks for.
          The tool runs on this page, and the shape match stays on it — the four spans you need for every comparison
          below come off those same points. If you want to understand each landmark and take the numbers by hand
          first, the{" "}
          <Link href="/face-measurements/" className="text-link underline underline-offset-4">
            step-by-step face measurement guide
          </Link>{" "}
          covers all of it.
        </p>
        <div id="site-tool-slot" data-tool-handoff="measure" className="mt-6">
          <EmbedMeasure
            mode="shape"
          />
        </div>
        <p className="mt-5 leading-7 text-muted">
          Then one visual check: is the back corner of the jaw an angle (square) or a curve (everything else)? The
          four spans plus that one answer cover all seven shapes. If one side of the face looks clearly different from
          the other,{" "}
          <Link href="/face-symmetry-test/" className="text-link underline underline-offset-4">
            check the left-right pairs first
          </Link>{" "}
          — a turned head can throw the width readings off before you ever compare them.
        </p>
      </section>

      <section className="mt-16 max-w-3xl" id="four-width-verdicts">
        <h2 className="text-3xl text-ink">What each of the four widths tells you</h2>
        <p className="mt-3 leading-7 text-muted">
          Each of the four spans casts one vote for a shape. Here is the one-sentence verdict each vote carries — the
          landmark placement and the arithmetic behind the numbers are on the measurement page, not here.
        </p>
        <ul className="mt-5 space-y-3 leading-7 list-disc pl-5 text-ink">
          <li>
            <strong>Face length</strong> — the longest span in almost every face; it only becomes decisive when it
            towers over the widths, which pushes the read toward oblong.
          </li>
          <li>
            <strong>Cheek width</strong> — when the cheekbones are the widest of the three widths, the answer lives in
            the oval, diamond, and round family, and the jaw check picks the member.
          </li>
          <li>
            <strong>Forehead width</strong> — a forehead wider than the cheekbones points at heart; a forehead clearly
            narrower than the cheekbones points at diamond.
          </li>
          <li>
            <strong>Jaw width</strong> — a jaw wider than both upper widths points at triangle; all three widths
            nearly equal points at square or oblong, decided by length.
          </li>
        </ul>
        <p className="mt-5 leading-7 text-muted">
          How those four spans are defined and taken — hairline to chin, temple to temple, cheekbone to cheekbone,
          jaw corner to jaw corner — is the{" "}
          <Link href="/face-measurements/" className="text-link underline underline-offset-4">
            measurement page&rsquo;s job
          </Link>
          . This page only compares the results.
        </p>
      </section>

      <section className="mt-16 max-w-3xl" id="ratio-in-one-line">
        <h2 className="text-3xl text-ink">The length-to-width ratio, in one line</h2>
        <p className="mt-3 leading-7 text-muted">
          Face length divided by face width — most faces land between roughly 1.3 and 1.5 — is the single number that
          separates the long shapes (oblong, oval) from the compact ones (square, round). The full algorithm, with the
          worked example and both measuring windows, is the{" "}
          <Link href="/face-measurements/" className="text-link underline underline-offset-4">
            length-to-width ratio section of the measurement guide
          </Link>
          .
        </p>
      </section>

      <section className="mt-16 max-w-3xl" id="look-alike-pairs">
        <h2 className="text-3xl text-ink">How the three look-alike pairs split</h2>
        <p className="mt-3 leading-7 text-muted">
          Square and round, oval and diamond, and heart and diamond can share a width. One check splits each pair
          once you have already read the four widths.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-ink">
                <th className="py-3 pr-4 font-semibold">Pair</th>
                <th className="py-3 pr-4 font-semibold">The single test that separates them</th>
              </tr>
            </thead>
            <tbody>
              {[
                { pair: "Square vs round", test: "Jaw corner: angle = square, curve = round. The measurements are otherwise nearly identical." },
                { pair: "Oval vs diamond", test: "Forehead width: oval stays fairly full at the temples, diamond pinches narrow. Both have a soft jaw." },
                { pair: "Heart vs diamond", test: "Where the widest point sits: temples = heart, cheekbone arch = diamond. Both taper to a pointed chin." },
              ].map((row) => (
                <tr key={row.pair} className="border-b border-line align-top">
                  <td className="py-3 pr-4 font-semibold text-ink whitespace-nowrap">{row.pair}</td>
                  <td className="py-3 pr-4 leading-7 text-muted">{row.test}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16" id="read-shape-here">
        <h2 className="text-3xl text-ink">Read the shape here, do not leave for a score</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          Match the seven face shapes on this page from the four widths you already read. Oval, square, diamond, round,
          oblong, heart, and triangle are the whole set. Your shape is named here by those widths, not by leaving for
          an attractiveness score.
        </p>
        <h3 className="mt-8 text-2xl text-ink">The seven face shapes</h3>
        <div className="mt-6 space-y-10">
          {shapes.map((s) => (
            <article key={s.id} id={s.id} className="rounded-2xl border border-line p-6 md:p-8 bg-white">
              <h3 className="text-2xl text-ink">
                {s.name}
                {s.aka ? <span className="ml-2 text-base font-normal text-muted">({s.aka})</span> : null}
              </h3>
              <div className="mt-4 grid gap-6 md:grid-cols-[1.4fr_1fr]">
                <ul className="space-y-2 leading-7 text-ink list-disc pl-5">
                  {s.markers.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="font-semibold text-muted uppercase tracking-wider text-xs">Widest point</dt>
                    <dd className="mt-1 text-ink">{s.widest}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-muted uppercase tracking-wider text-xs">Jawline</dt>
                    <dd className="mt-1 text-ink">{s.jaw}</dd>
                  </div>
                </dl>
              </div>
              <p className="mt-5 leading-7 text-muted">{s.notes}</p>
            </article>
          ))}
        </div>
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
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/face-measurements/">
          <h2 className="text-lg text-ink">Face measurements</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Step-by-step landmark placement and the length-to-width ratio, by ruler or photo.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/facial-thirds-test/">
          <h2 className="text-lg text-ink">Facial thirds test</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Upper, middle, and lower thirds — useful when shape reads hinge on the lower third.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/face-symmetry-test/">
          <h2 className="text-lg text-ink">Symmetry test</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Shape reads assume the two halves match — check the mirror pairs first.</p>
        </Link>
      </section>

      <p className="mt-12 text-sm leading-6 text-muted max-w-3xl">
        PhiRatio&rsquo;s shape guidance is a design and styling reference, not a medical or beauty assessment. Shape
        categories are conventions — any face is one photo and four measurements away from its label.
      </p>
    </main>
  );
}
