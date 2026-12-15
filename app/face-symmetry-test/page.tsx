import Link from "next/link";
import { EmbedMeasure } from "@/components/measure/EmbedMeasure";
import { pageMeta, siteUrl } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Face Symmetry Test — Check Your Facial Symmetry From a Photo",
  description:
    "A symmetrical face means the two halves match in width and height. Take the free in-browser test, see the three mirror checks, and why exact matches are rare.",
  path: "/face-symmetry-test/",
});

const checks = [
  {
    name: "Eye width, left vs right",
    ratio: "1.0",
    text: "The horizontal span of each eye, measured from the inner corner to the outer corner, divided side by side.",
  },
  {
    name: "Brow height, left vs right",
    ratio: "1.0",
    text: "The vertical position of each brow at the same landmark, compared across the midline. Rotate the frame so the eye line is horizontal first.",
  },
  {
    name: "Mouth-corner height, left vs right",
    ratio: "1.0",
    text: "The vertical position of each corner of the mouth, compared across the midline. A one-sided smile is the most common flag here.",
  },
];

const faqs = [
  {
    q: "What is a perfectly symmetrical face?",
    a: "One where the left and right halves are mirror images: matching eye widths, brow heights, and mouth-corner positions, with a side-to-side ratio of exactly 1.0. Perfect symmetry is vanishingly rare in real faces.",
  },
  {
    q: "Is a slightly asymmetrical face normal?",
    a: "Yes. Every face shows some difference between the two sides, from chewing habits, sleeping position, or the way you smile. Small differences are ordinary and usually invisible to other people.",
  },
  {
    q: "Which side is left and which is right?",
    a: "In this test, left and right mean the side that appears on the left or right of the photo — not the subject's anatomical left or right. Mirrored selfies can flip the labels, so keep the convention in mind when comparing photos.",
  },
  {
    q: "Why does my face look more asymmetrical in some photos?",
    a: "Camera angle. Turning the head left or right makes the far side look shorter and the near side wider, even when the face itself is balanced. Face the camera squarely at eye level and avoid wide-angle selfie lenses.",
  },
  {
    q: "How do I test my face symmetry for free?",
    a: "Upload a straight-on still photo in the facial symmetry test on this page, place the landmarks, and the three symmetry checks compute side-to-side ratios in your browser. The photo never leaves your device and there is no signup. This is a photo test, not a live camera feed.",
  },
];

const symmetryFaqs = [
  {
    q: "Do I need a professional photo for the test?",
    a: "No. Any recent phone photo taken straight on works. Stand square to the camera at eye level, keep the head level, and use even light from the front. Avoid wide-angle selfies at arm's length — they bend proportions at the edges of the frame. A neutral expression is best, because a one-sided smile moves the mouth corners and can read as asymmetry that is not structural.",
  },
  {
    q: "What does the ratio number on each check mean?",
    a: "Each check divides the photo-left measurement by the photo-right one. A result of 1.0 means the two sides match exactly on that landmark. A result of 1.08 means the left side measures eight percent larger than the right. The closer the number sits to 1.0, the closer the two halves are on that check — but every real face sits slightly off 1.0, and that is expected rather than a flaw.",
  },
  {
    q: "Can I save or share my results?",
    a: "Yes. After the three mirror checks finish, you can export a record of the measurements from this page. The exported file is generated in your browser from the landmarks you placed, so the photo itself is never uploaded to a server. Exporting a record after each new photo makes it easy to compare across dates, hairstyles, or lighting setups.",
  },
  {
    q: "Is a face symmetry test a beauty score?",
    a: "No. The test reports geometry: how far the two halves differ on three landmark pairs in one photo. It does not produce an attractiveness rating, a rank, or a verdict on appearance, and the reference values are design references, not a standard that anyone should try to meet. Treat the numbers as information about the photo, not as a judgment of the face.",
  },
  {
    q: "Why do two photos of the same face give different ratios?",
    a: "Because the measurement includes the camera. Head yaw, tilt, lens distance, and expression all shift landmark positions. A five-degree turn is enough to move a ratio visibly off 1.0. For the most stable comparison, take two photos days apart with the same framing and a neutral expression, and expect small variation even then.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: "Face Symmetry Test — What It Measures and How",
      description:
        "A symmetrical face means the two halves match in width and height. The free in-browser test shows the three mirror checks and why most faces are not exact.",
      url: `${siteUrl}/face-symmetry-test/`,
      publisher: { "@type": "Organization", name: "PhiRatio", url: siteUrl },
    },
    {
      "@type": "FAQPage",
      mainEntity: [...faqs, ...symmetryFaqs].map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function FaceSymmetryTestPage() {
  return (
    <main className="mx-auto max-w-[1120px] px-4 py-12 min-[900px]:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="max-w-3xl">
        <h1 className="text-[clamp(2.6rem,5vw,3.8rem)] leading-none text-ink">Face Symmetry Test</h1>
        <p className="mt-5 text-lg leading-8 text-ink">
          A facial symmetry test checks whether the two halves match: the same eye widths, brow heights, and
          mouth-corner positions on each side of the midline. This symmetrical face test runs on the photo you upload
          here and gives you a side-to-side ratio — 1.0 means an exact match.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Most real faces land close to 1.0 but not on it, and that is normal. What the measurement is good for is
          separating true facial asymmetry from camera effects — a turned head can fake a lopsided face.
        </p>
        <p className="mt-3 text-sm text-muted">
          Upload a still photo on this page, place the landmarks, and the ratios are computed in your browser. The photo
          never leaves your device, and there is no signup.
        </p>
        <p className="mt-3 leading-7 text-muted">
          The photo symmetry measurement tool sits directly below. Scroll to it, upload one straight-on photo, and it
          runs three left-right mirror comparisons — eye width, brow height, and mouth-corner height — and returns a
          ratio for each. Everything happens in your browser: the photo never leaves your device, and once the checks
          finish you can export a record of the numbers to keep or compare later.
        </p>
      </section>

      <div className="mt-14">
        <EmbedMeasure mode="symmetry" />
      </div>

      {/* Diagram: mirrored landmarks on a constructed face outline */}
      <section className="mt-14" aria-hidden="false">
        <div className="checker rounded-2xl border border-line p-4 max-w-xl mx-auto">
          <svg viewBox="0 0 420 520" className="w-full h-auto" role="img" aria-label="Diagram of the three symmetry checks: eye width, brow height, and mouth-corner height compared across the face midline">
            <title>Three symmetry checks across the midline</title>
            <ellipse cx="210" cy="270" rx="150" ry="215" fill="none" stroke="#745812" strokeWidth="2.5" />
            <path d="M210 60 V470" stroke="#745812" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.55" />
            {/* eyes */}
            <path d="M115 220 h65 M240 220 h65" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
            <path d="M147 214 v12 M273 214 v12" stroke="#1f2937" strokeWidth="2" />
            {/* brows */}
            <path d="M108 188 C135 175 165 174 186 182 M234 182 C255 174 285 175 312 188" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
            {/* nose + mouth */}
            <path d="M210 232 v58" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
            <path d="M168 342 Q210 366 252 342" fill="none" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
            {/* arrows */}
            <path d="M115 246 H180 M240 246 H305" stroke="#745812" strokeWidth="1.5" markerStart="url(#tick)" markerEnd="url(#tick)" />
            <defs>
              <marker id="tick" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="6" markerHeight="6">
                <path d="M3 0 v6" stroke="#745812" strokeWidth="1.2" />
              </marker>
            </defs>
            <text x="210" y="40" textAnchor="middle" fontSize="15" fill="#1f2937" fontFamily="inherit">midline</text>
            <text x="210" y="262" textAnchor="middle" fontSize="13" fill="#745812" fontFamily="inherit">1 · eye width L vs R</text>
            <text x="210" y="160" textAnchor="middle" fontSize="13" fill="#745812" fontFamily="inherit">2 · brow height L vs R</text>
            <text x="210" y="400" textAnchor="middle" fontSize="13" fill="#745812" fontFamily="inherit">3 · mouth-corner height L vs R</text>
          </svg>
        </div>
        <p className="mt-2 text-xs text-muted text-center max-w-xl mx-auto">
          Constructed reference diagram (not a photograph). Source: original PhiRatio artwork.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl text-ink">How a symmetrical face is measured</h2>
        <p className="mt-3 max-w-2xl leading-7 text-muted">
          Left and right mean the side that appears on the left or right of the image, not the subject&rsquo;s
          anatomical left or right. Height checks are taken after rotating the measurement frame so the eye line is horizontal.
        </p>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {checks.map((c) => (
            <li key={c.name} className="py-4 flex gap-5 items-baseline">
              <span className="tabular-nums text-2xl text-ink font-semibold shrink-0">{c.ratio}</span>
              <div>
                <h3 className="font-semibold text-ink">{c.name}</h3>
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
        <h2 className="text-3xl text-ink">What causes facial asymmetry</h2>
        <p className="mt-3 leading-7 text-muted">
          Before reading anything into your numbers, know that photos exaggerate. Real causes of small, stable
          differences between the two halves include:
        </p>
        <ul className="mt-4 space-y-3 leading-7 text-ink list-disc pl-5">
          <li><strong className="text-ink">Camera geometry</strong> — head turned, tilted, or shot on a wide-angle lens at arm&rsquo;s length. The single biggest source of fake asymmetry.</li>
          <li><strong className="text-ink">Expression habits</strong> — smiling or raising the brows more strongly on one side.</li>
          <li><strong className="text-ink">Chewing preference</strong> — regularly chewing on one side can build more muscle there over years.</li>
          <li><strong className="text-ink">Sleeping position</strong> — long-term side sleeping is a commonly cited soft-tissue factor.</li>
        </ul>
        <p className="mt-4 leading-7 text-muted">
          None of these is a beauty verdict. The tool measures geometry in one photo; it is a design reference, not a
          medical or beauty assessment.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Is my face symmetrical? How to check in one photo</h2>
        <p className="mt-3 leading-7 text-muted">
          The fastest way to answer the question is one straight-on photo measured against its own midline. You do not
          need special equipment: a recent phone photo where you face the camera squarely at eye level is enough. Stand
          square to the lens, keep the head level, and use even light from the front so a shadow does not read as a
          smaller eye or a higher brow. A neutral expression helps too, because a one-sided smile moves the mouth
          corners and creates a difference that is not structural.
        </p>
        <p className="mt-4 leading-7 text-muted">
          The photo symmetry measurement tool on this page does the measuring for you. Upload one still photo, place the
          landmarks it asks for, and it runs three left-right mirror comparisons — eye width, brow height, and
          mouth-corner height — and gives you a ratio for each. Everything runs in your browser: the photo never leaves
          your device, nothing is uploaded to a server, and once the three checks finish you can export a record of the
          numbers to keep or to compare against a later photo. A ratio of 1.0 on a check means the two sides match
          exactly there; anything close to 1.0 is a matched pair. If one number lands noticeably off, retake the photo
          once before concluding anything — framing, not the face, is the usual culprit.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">How much left-right difference is normal</h2>
        <p className="mt-3 leading-7 text-muted">
          Every face has some difference between the two halves, and the amount that shows up in a photo is larger than
          most people expect. On the three checks this page measures, differences of a few percent between photo-left
          and photo-right are ordinary. A ratio of 1.03 on eye width, or 1.05 on brow height, sits well inside the range
          you will see across ordinary faces. Perfect 1.0 readings are vanishingly rare, and a face that produced them
          on every landmark would look uncanny rather than ideal.
        </p>
        <p className="mt-4 leading-7 text-muted">
          What matters more than any single number is the pattern. If all three checks land close to 1.0, the two halves
          of the face match closely on that photo. If one check is far off while the other two sit near 1.0, look first
          at the photo itself: a slightly turned head moves one check while leaving the others roughly stable. And if
          the same check is off across several photos taken on different days with the same framing, the difference is
          more likely real. Run the tool on two or three photos before drawing any conclusion — one photo is a sample,
          not a verdict. The numbers here are geometry, not a beauty judgment, and nothing in the normal range needs
          fixing.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Why one side differs: sleep side, chewing side, camera</h2>
        <p className="mt-3 leading-7 text-muted">
          When the same check comes back off 1.0 across several photos, three everyday causes explain most cases. The
          first is the camera. A head turned a few degrees makes the far side look narrower and the near side wider, and
          a lens held at arm&rsquo;s length bends proportions at the edges of the frame. This is why the tool asks for a
          straight-on, eye-level photo: it removes the largest source of fake asymmetry before any number is read.
        </p>
        <p className="mt-4 leading-7 text-muted">
          The second is the chewing side. Habitually chewing on one side exercises that masseter more, and over years
          the jawline on the favored side can read slightly fuller. The third is the sleep side. Long-term pressure on
          one cheek is a commonly cited soft-tissue factor, and many people notice the side they sleep on looks a little
          different in the morning. Both effects are small, gradual, and usual — most people favor one side for
          chewing, sleeping, or both. Expression habits belong in the same list: raising one brow or smiling more on one
          side trains the same kind of one-sided difference.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Measure with the tool, note which of the three checks moves, then compare across photos taken on different
          days. Camera effects vary photo to photo; chewing and sleep patterns stay stable.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Can facial asymmetry be improved? What actually helps</h2>
        <p className="mt-3 leading-7 text-muted">
          Start by separating photo asymmetry from facial asymmetry, because most of what people notice in a photo is
          the first kind. When a measurement looks off, retake the photo squarely at eye level with a neutral
          expression and even light before treating the number as real. In a large share of cases the second photo
          lands close to 1.0 and the &ldquo;problem&rdquo; disappears — the face never changed, only the framing did.
        </p>
        <p className="mt-4 leading-7 text-muted">
          If a small difference holds steady across well-taken photos, the honest answer is that most everyday causes
          are either habits or plain variation. What actually helps in daily terms: balance chewing between the two
          sides, notice a strong one-sided expression habit, and if you always sleep on the same side, switching
          occasionally costs nothing. These are mild influences, not a program, and a normal-range difference needs no
          intervention at all. What the measurements are genuinely useful for is tracking: export the record after each
          photo, keep the framing consistent, and you will see whether anything changes over months instead of
          guessing from memory. Nothing on this page is a medical assessment; for concerns about a real, recent, or
          progressing change in the face, the right next step is a clinician, not a photo tool.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl text-ink">Symmetrical face FAQ</h2>
        <dl className="mt-6 divide-y divide-line border-y border-line max-w-3xl">
          {symmetryFaqs.map((f) => (
            <div key={f.q} className="py-4">
              <dt className="text-lg font-semibold text-ink">{f.q}</dt>
              <dd className="mt-2 leading-7 text-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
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
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/facial-thirds-test/">
          <h2 className="text-lg text-ink">Facial thirds test</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Upper, middle, and lower thirds — the vertical bands that sit beside the mirror checks.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/templates/">
          <h2 className="text-lg text-ink">Golden ratio face templates</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Transparent PNG and SVG grids to overlay in any editor.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/">
          <h2 className="text-lg text-ink">Golden ratio calculator</h2>
          <p className="mt-2 text-sm leading-6 text-muted">11 ratio and symmetry checks computed in your browser.</p>
        </Link>
      </section>
    </main>
  );
}
