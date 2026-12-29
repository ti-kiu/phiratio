import Link from "next/link";
import type { Metadata } from "next";
import { EmbedMeasure } from "@/components/measure/EmbedMeasure";
import { pageMeta, siteUrl } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Face Shape Guide — Square, Oval, Diamond & How to Tell",
  description:
    "How to tell your face shape from one photo: measure face length and the three widths, then match the result to the square, oval, diamond, round, heart, oblong, or triangle profile that fits.",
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
      "The most common reference shape in grooming and eyewear guides — most other shapes are described by how they differ from this one. If your length-to-width ratio reads high and your angles are soft, you are likely here.",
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
      "The giveaway versus oval is the combination of short length and hard corners: measure the jaw angle against the hairline-to-chin line in a straight-on photo and the width will not taper. Round faces also measure close to even, but without the corner.",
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
      "The rarest shape in most surveys and the one most often confused with oval. The test: compare forehead width to cheekbone width. Oval keeps a gentle taper top to bottom; diamond has a distinct pinch at the temples with wide, high cheekbones.",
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
      "Square and round measure almost identically on length-versus-width. The separator is angularity: look at the back corners of the jaw in a straight-on photo. Full cheeks and a shorter chin reinforce the read.",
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
      "Think square stretched vertically: even widths all the way down, but a long window. Hairline and chin position matter here — a high hairline can make any face read oblong in a photo, so measure from the actual hairline, not the visible forehead.",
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
      "The mirror image of a triangle face: widest at the top. Diamond is the confusable cousin — diamond also has a narrow forehead and pointed chin, so check the cheekbones: heart peaks at the temples, diamond peaks lower at the cheekbone arch.",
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
      "Least frequently reported shape. The forehead-to-jaw widening is the whole test — a square face is even from forehead to jaw, so if your jaw measures wider than your temples you are outside square.",
  },
];

const faqs = [
  {
    q: "What is my face shape?",
    a: "Use the tool at the top of this page: load one straight-on photo or open the built-in sample, place or nudge the landmarks, and read the numbers the tool lists. Match the pattern — which span leads, whether length clearly beats width, whether the jaw corner is an angle or a curve — against the seven shapes below. The hands-on measuring steps live on the face measurements page, so this page stays a shape key, not a second tutorial.",
  },
  {
    q: "How do I find my face shape in one photo?",
    a: "Take one photo facing the camera squarely at eye level, hair pulled back, neutral expression — that single photo carries everything the shape check needs. A turned head or wide-angle selfie distorts the widths, which is the most common reason people misclassify themselves. The photo-assisted measuring method, step by step, is written on the face measurements page; bring the result back to the tool here and match it in the sections below.",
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
        "How to tell your face shape from one photo: read face length, cheek width, forehead width, and jaw width from the placed landmarks, then match one of seven face shapes on this page.",
      url: `${siteUrl}/face-shape-guide/`,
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

export default function FaceShapeGuidePage() {
  return (
    <main className="mx-auto max-w-[1120px] px-4 py-12 min-[900px]:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="max-w-3xl">
        <h1 className="text-[clamp(2.6rem,5vw,3.8rem)] leading-none text-ink">Face Shape Guide</h1>
        <p className="mt-5 text-lg leading-8 text-ink">
          Use the tool just below: load one photo or open the sample, and this page turns your readings into one of
          seven face shapes — square, oval, diamond, round, heart, oblong, or triangle.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Which width is largest, and whether the jaw corner is an angle or a curve, decides the match. The result
          appears below the tool, on this page. The page does not score attractiveness, does not add a second
          calculator, and leaves the measuring how-to to the measurements page.
        </p>
      </section>

      <section className="mt-16 max-w-3xl" id="upload-four-widths">
        <h2 className="text-3xl text-ink">The tool first: place, read, match here</h2>
        <p className="mt-3 leading-7 text-muted">
          Upload one straight-on, eye-level photo below and place the landmarks the tool asks for. Prefer not to hunt
          for a photo? Open the built-in sample — it arrives pre-placed and fully editable, so dragging any point
          shows immediately how the readings respond. The shape match stays on this page. If you would rather take
          the numbers yourself first,{" "}
          <Link href="/face-measurements/" className="text-link underline underline-offset-4">
            measure your own face length and width step by step
          </Link>{" "}
          before you upload.
        </p>
        <div id="site-tool-slot" data-tool-handoff="measure" className="mt-6">
          <EmbedMeasure
            mode="shape"
          />
        </div>
        <h3 className="mt-10 text-2xl text-ink">A complete example, from input to check</h3>
        <p className="mt-3 leading-7 text-muted">
          Open the sample photo. The landmarks arrive already placed, and each one is editable: drag a point and every
          reading updates at once. That is the whole input side — no second form, no retyping.
        </p>
        <p className="mt-3 leading-7 text-muted">
          Now the check, on illustrative numbers: a face that reads 190 tall, 130 across the cheeks, 118 at the
          temples, and 112 at the jaw corners. Height clearly beats width, so the short set — square and round — drops
          out first. The temples sit under the cheeks but not far under, so there is no diamond pinch and no heart
          taper; the jaw is not the widest span, so triangle is out too. One look at the back of the jaw shows a
          curve, not a corner. What survives is length ahead of width with gentle tapers and a soft jaw — oval. Had
          the temples pinched well under the cheeks instead, the same numbers would have read diamond. Numbers in, one
          name out — the same check you run on your own photo against the seven cards below.
        </p>
      </section>

      <section className="mt-16 max-w-3xl" id="measure-handoff">
        <h2 className="text-3xl text-ink">How to take each number lives on the measurements page</h2>
        <p className="mt-3 leading-7 text-muted">
          This page is the shape key, so it does not repeat the measuring course. Where each span starts and stops,
          which hairline window to use, the ruler-versus-photo choice, and the photo setup that keeps the numbers
          honest are written once, in full, on the{" "}
          <Link href="/face-measurements/" className="text-link underline underline-offset-4">
            face measurements page
          </Link>
          . Keep that page for method and this one for the match, and the two never disagree.
        </p>
        <p className="mt-4 leading-7 text-muted">
          If you already have your numbers, you need nothing from there — scroll back to the tool above and check
          them against the shapes below.
        </p>
      </section>

      <section className="mt-16 max-w-3xl" id="ratio-rows">
        <h2 className="text-3xl text-ink">Which ratio rows decide the shape</h2>
        <p className="mt-3 leading-7 text-muted">
          Do not start another calculator. The landmarks already feed the tool&rsquo;s ratio rows, and here those rows
          have exactly one job: naming the shape. No row is a score, and none of them grades the face.
        </p>
        <ul className="mt-5 space-y-3 leading-7 list-disc pl-5 text-ink">
          <li>
            <strong>Face length</strong> against face width splits the short set from the long set: a near-even
            length points at square or round, a clear length advantage points at oval or oblong.
          </li>
          <li>
            <strong>Cheek width</strong> is the comparison every remaining pair hinges on — the widest point sitting
            at the cheekbones keeps diamond, oval, and round alive; a forehead wider than the cheeks points at heart;
            a jaw wider than the cheeks points at triangle.
          </li>
          <li>
            <strong>Forehead width</strong> against cheek width separates oval from diamond — oval stays fairly full
            at the temples, diamond pinches narrow.
          </li>
          <li>
            <strong>Jaw width</strong> against the other two spans rules triangle in or out, and against the length
            reading it keeps oblong (even widths, long face) apart from square (even widths, short face).
          </li>
        </ul>
        <p className="mt-5 leading-7 text-muted">
          Read the rows once, match the pattern in the sections below, done. The rows compare proportions; they do
          not name the shape by themselves and do not turn the photo into a score.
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
        <h2 className="text-3xl text-ink">The seven face shapes</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          Match your readings against these seven cards — oval, square, diamond, round, oblong, heart, and triangle
          are the complete set. Your shape is named here by those widths, not by leaving for an attractiveness score.
        </p>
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

      <section className="mt-16 max-w-3xl" id="back-to-tool">
        <h2 className="text-3xl text-ink">Back to the tool</h2>
        <p className="mt-3 leading-7 text-muted">
          That is the whole page: tool first, shape key second, questions after. When you are ready, go back up, load
          a photo or the sample, and let the readings pick the shape — everything runs and stays in your browser.
        </p>
        <p className="mt-4">
          <a href="#upload-four-widths" className="text-link underline underline-offset-4">
            Return to the tool at the top &uarr;
          </a>
        </p>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/">
          <h2 className="text-lg text-ink">Face calculator</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Place landmarks on one photo and get all four measurements plus eleven ratio checks.</p>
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
