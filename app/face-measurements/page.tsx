import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MeasureApp } from "@/components/measure/MeasureApp";
import { faceLengthGuideSections } from "@/lib/face-length-guide";
import { pageMeta, siteUrl } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "How to Measure Your Face — Face Measurements Step by Step",
  description:
    "Face measurements you can take yourself: face length from hairline to chin, cheekbone width, and the length-to-width ratio, with mirror-and-ruler and photo methods for beginners.",
  path: "/face-measurements/" as Parameters<typeof pageMeta>[0]["path"],
});

const faqs = [
  {
    q: "How do I measure my face at home without a caliper?",
    a: "A rigid ruler or a tailor's measuring tape is enough. Stand square to a mirror, keep your head level, and measure face length from the hairline to the chin tip, then the widest cheek-to-cheek span. Divide length by width for the ratio. A straight-on photo with two marked points works just as well if the mirror feels awkward.",
  },
  {
    q: "Where exactly does face length start?",
    a: "Most guides measure from the hairline to the tip of the chin. If your hairline is high or receding, note that you used the hairline window — the same face reads lower when measured from the visible forehead top instead. Pick one window and stay consistent.",
  },
  {
    q: "What is a typical face length to width ratio?",
    a: "Most faces land between roughly 1.3 and 1.5 times longer than wide. The golden ratio construction convention uses about 1.618, but that is a drawing grid, not a pass mark — treat your number as a proportion reading, not a score.",
  },
  {
    q: "Is a photo or a mirror more accurate for face measurements?",
    a: "A straight-on, eye-level photo is usually easier to re-check, because you can mark landmarks on it and measure later. The main risks in both methods are the same: a tilted or turned head, a wide-angle selfie lens, and inconsistent landmark choices. Face the camera squarely and use the same landmarks every time.",
  },
  {
    q: "What should I do with my numbers?",
    a: "Bring them to the free calculator on the homepage, which computes all eleven ratio checks from one photo, or read the face shape guide to see what your length and width pattern says about your shape. Both run in your browser and need no signup.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: "How to Measure Your Face — Face Measurements Step by Step",
      description:
        "Measure face length, cheekbone width, and the length-to-width ratio yourself, with mirror-and-ruler and photo methods for beginners.",
      url: `${siteUrl}/face-measurements/`,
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

function FaceLengthGuideParagraph({ text, className }: { text: string; className: string }) {
  const nodes: ReactNode[] = [];
  let rest = text;
  let key = 0;
  while (rest.length > 0) {
    const start = rest.indexOf("[");
    const mid = start >= 0 ? rest.indexOf("](", start) : -1;
    const end = mid >= 0 ? rest.indexOf(")", mid + 2) : -1;
    if (start < 0 || mid < 0 || end < 0) {
      nodes.push(rest);
      break;
    }
    if (start > 0) nodes.push(rest.slice(0, start));
    const label = rest.slice(start + 1, mid);
    const href = rest.slice(mid + 2, end);
    nodes.push(
      <Link key={key} className="text-link underline underline-offset-4" href={href}>
        {label}
      </Link>,
    );
    key += 1;
    rest = rest.slice(end + 1);
  }
  return <p className={className}>{nodes}</p>;
}

export default function FaceMeasurementsPage() {
  return (
    <main className="mx-auto max-w-[1120px] px-4 pt-4 pb-12 min-[900px]:px-12 min-[900px]:pt-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section>
        <div className="max-w-3xl">
          <h1 className="text-[clamp(2.6rem,5vw,3.8rem)] leading-none text-ink">
            Face Measurements: How to Measure Your Face Yourself
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Add a straight-on, eye-level photo to measure face length.
          </p>
        </div>
        <div id="site-tool-slot" data-tool-handoff="measure" className="mt-3">
          <MeasureApp embedded />
        </div>
      </section>

      {faceLengthGuideSections.map((section) => (
        <section key={section.id} id={section.id} className="mt-16 max-w-3xl">
          <h2 className="text-3xl text-ink">{section.heading}</h2>
          {section.paragraphs.map((paragraph, index) => (
            <FaceLengthGuideParagraph
              key={`${section.id}-${index}`}
              text={paragraph}
              className={index === 0 ? "mt-3 leading-7 text-ink" : "mt-4 leading-7 text-ink"}
            />
          ))}
        </section>
      ))}

      <section className="mt-16 max-w-3xl">
        <p className="mt-5 text-lg leading-8 text-ink">
          Most people guess their face measurements by eye — and the eye is exactly what gets fooled. A mirror shows a
          moving, front-lit, slightly flattered version of your face, and a selfie lens quietly reshapes it. This page
          shows you how to take real face measurements instead: face length from hairline to chin, the widest
          cheek-to-cheek width, and the length-to-width ratio between them, with a ruler and a mirror or one
          straight-on photo.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Everything below is measurable: each step names its landmarks, the tool to use, and the number you write
          down. At the end you will have three numbers you can carry into the calculator, the face shape guide, or any
          proportion discussion with actual figures behind it.
        </p>
        <Link
          className="mt-8 inline-flex items-center justify-center bg-ink px-7 py-3.5 rounded-lg font-semibold text-paper hover:opacity-90 transition"
          href="/"
        >
          Check your measurements in the free calculator &rarr;
        </Link>
        <p className="mt-3 text-sm text-muted">Runs in your browser. Photo never leaves your device. No signup.</p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Before you start: what you need</h2>
        <ul className="mt-4 space-y-3 leading-7 text-ink list-disc pl-5">
          <li>
            <strong>A rigid ruler or tailor&rsquo;s tape</strong> marked in millimeters. A soft tape follows the curve
            of the face; a rigid ruler is better held flat against a photo. Either works — pick one and stay with it.
          </li>
          <li>
            <strong>A mirror</strong> you can stand square in front of, or a helper with a phone camera at your eye
            level.
          </li>
          <li>
            <strong>Pulled-back hair</strong> so the hairline is visible, and a neutral, relaxed expression.
          </li>
          <li>
            <strong>Something to write with.</strong> Write down each number as you take it; do not trust memory
            across five measurements.
          </li>
        </ul>
        <p className="mt-4 leading-7 text-muted">
          Level head is the single most important condition. A chin lifted or dropped by even a few degrees shortens
          or stretches the length reading, and a head turned slightly to one side hides part of one cheek from the
          width reading. Look straight ahead, not up or down, and keep the eye line horizontal throughout.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Step 1 — Measure face length (hairline to chin)</h2>
        <p className="mt-3 leading-7 text-muted">
          Face length runs down the vertical midline of your face. The two landmarks are the hairline — where the
          hair actually begins at the center of the forehead — and the chin tip, the lowest point of the bony chin at
          the center.
        </p>
        <ol className="mt-4 space-y-3 leading-7 text-ink list-decimal pl-5">
          <li>Stand square to the mirror, head level, hair pulled back so the hairline is clearly visible.</li>
          <li>
            Place the zero end of the ruler at the center of your hairline. If you are using a tape against your skin,
            hold the top end against the hairline with one finger.
          </li>
          <li>
            Run the tape straight down the midline — over the brow, past the nose (measure across it, not around it),
            to the tip of the chin.
          </li>
          <li>Read the number to the nearest millimeter and write it down. This is your face length.</li>
        </ol>
        <p className="mt-4 leading-7 text-muted">
          Beginner shortcut: if measuring your own face in a mirror keeps going wrong (it does for most people — your
          arm bends, the tape drifts), take a straight-on photo instead and mark the hairline and chin points on the
          screen or a printout, then measure between the marks. The photo method is described fully in Step 4.
        </p>
        <p className="mt-2 leading-7 text-muted">
          Note which window you used. Guides differ between the hairline and the visible forehead top; the hairline
          window reads longer. Once you have read your ratio, the{" "}
          <Link className="text-link underline underline-offset-4" href="/golden-ratio-face-examples/">
            golden ratio face examples
          </Link>{" "}
          page shows exactly how much this window choice can move a claimed number.
        </p>
        <p className="mt-2 leading-7 text-muted">
          A{" "}
          <Link className="text-link underline underline-offset-4" href="/golden-ratio-face-examples/#golden-ratio-face-png">
            golden ratio face PNG
          </Link>{" "}
          shows the same construction grid on an example diagram: what the lines mark, how to read them, and how that
          differs from measuring your own photo on this page.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Step 2 — Measure face width (cheek to cheek)</h2>
        <p className="mt-3 leading-7 text-muted">
          Face width for the length-to-width ratio means the widest horizontal span across the cheekbones — usually
          just below and slightly outside the outer corners of the eyes, where the face is at its broadest.
        </p>
        <ol className="mt-4 space-y-3 leading-7 text-ink list-decimal pl-5">
          <li>Still square to the mirror with the head level, find the highest, widest point of each cheekbone with your fingertips.</li>
          <li>
            Hold the tape horizontally across the face, touching both cheekbone points. It should stay level — check
            that both ends sit at the same height in the mirror.
          </li>
          <li>Read the number to the nearest millimeter and write it down. This is your face width.</li>
        </ol>
        <p className="mt-4 leading-7 text-muted">
          On the photo method, face width is easier: mark the left and right cheekbone edges directly on the image and
          measure between the marks. Do not include the ears, and do not follow the outline around the cheeks — you
          want the straight horizontal distance, because that is what every ratio on this site uses.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Step 3 — Calculate the length-to-width ratio</h2>
        <p className="mt-3 leading-7 text-muted">
          The ratio everyone quotes when they talk about facial proportion is simply face length divided by face
          width, both in the same units (millimeters are easiest).
        </p>
        <p className="mt-4 rounded-xl border border-line bg-white p-4 text-ink">
          ratio = face length &divide; face width
        </p>
        <p className="mt-4 leading-7 text-muted">
          Worked example: 190 mm of hairline-to-chin length over 130 mm of cheek-to-cheek width gives 190 &divide; 130
          &asymp; 1.46. That face is about 1.46 times longer than it is wide — a completely ordinary reading. Most
          faces land between roughly 1.3 and 1.5. The golden ratio construction convention of about 1.618 sits above
          that everyday band; it is an artist&rsquo;s grid, not a target your face has to hit.
        </p>
        <p className="mt-4 leading-7 text-muted">
          If your number comes out below about 1.2, first re-check the length measurement: a high hairline measured
          from the visible forehead, or a slightly lifted chin during the reading, are the two most common causes.
          Re-measure once before drawing any conclusion.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Step 4 — The photo-assisted method (easiest for beginners)</h2>
        <p className="mt-3 leading-7 text-muted">
          A single straight-on photo makes every measurement repeatable, and it is what the calculator consumes
          anyway.
        </p>
        <ol className="mt-4 space-y-3 leading-7 text-ink list-decimal pl-5">
          <li>
            Have someone shoot you, or prop the phone at your eye level. The lens must be at eye height and pointed
            straight at you — no upward or downward angle, no wide-angle selfie at arm&rsquo;s length.
          </li>
          <li>Face the camera squarely: both ears equally visible, eye line horizontal, neutral expression.</li>
          <li>
            Mark the four points on the photo: center hairline, chin tip, left cheekbone edge, right cheekbone edge.
          </li>
          <li>Measure hairline-to-chin and cheek-to-cheek between the marks, then divide as in Step 3.</li>
        </ol>
        <p className="mt-4 leading-7 text-muted">
          If you skip the ruler entirely, the{" "}
          <Link className="text-link underline underline-offset-4" href="/">
            golden ratio face calculator on the homepage
          </Link>{" "}
          computes all eleven proportion and symmetry checks for you from the same straight-on photo — you place the
          landmarks and the arithmetic happens in your browser. Use this page&rsquo;s manual method to understand what
          the tool is measuring; use the tool to stop doing it by hand.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">What to do with your three numbers</h2>
        <p className="mt-3 leading-7 text-muted">
          Face length, face width, and their ratio are the inputs three other pages on this site build on:
        </p>
        <ul className="mt-4 space-y-3 leading-7 text-ink list-disc pl-5">
          <li>
            The{" "}
            <Link className="text-link underline underline-offset-4" href="/face-shape-guide/">
              face shape guide
            </Link>{" "}
            uses length, cheekbone width, forehead width, and jaw width together to match one of the seven standard
            shapes — this page&rsquo;s first two measurements are half of that set.
          </li>
          <li>
            The{" "}
            <Link className="text-link underline underline-offset-4" href="/facial-thirds-test/">
              facial thirds test
            </Link>{" "}
            splits the same hairline-to-chin span vertically into upper, middle, and lower bands.
          </li>
          <li>
            The{" "}
            <Link className="text-link underline underline-offset-4" href="/face-symmetry-test/">
              face symmetry test
            </Link>{" "}
            compares the left and right halves — worth checking before you trust any width reading, since a turned
            head fakes unevenness.
          </li>
        </ul>
        <p className="mt-4 leading-7 text-muted">
          These measurements describe geometry in one photo. They are a drawing and styling reference on this site,
          not a medical or beauty verdict. If you want to see the same proportions as a drawing grid, a{" "}
          <Link className="text-link underline underline-offset-4" href="/templates/">golden ratio face template</Link>{" "}
          puts the lines directly over a photo in any editor.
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
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/">
          <h2 className="text-lg text-ink">Golden ratio calculator</h2>
          <p className="mt-2 text-sm leading-6 text-muted">All eleven ratio checks from one photo, computed in your browser.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/face-shape-guide/">
          <h2 className="text-lg text-ink">Face shape guide</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Turn your measurements into one of the seven standard face shapes.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/facial-thirds-test/">
          <h2 className="text-lg text-ink">Facial thirds test</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Split the same hairline-to-chin span into three vertical bands.</p>
        </Link>
      </section>
    </main>
  );
}
