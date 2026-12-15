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
      mainEntity: faqs.map((f) => ({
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
        <h2 className="text-3xl text-ink">What counts as a symmetrical face</h2>
        <p className="mt-3 leading-7 text-muted">
          A symmetrical face is one where the left and right halves match when compared across the midline — the same
          eye widths, the same brow heights, and the same mouth-corner positions. In practice the judgment is numeric:
          each pair of landmarks is measured side to side and written as a ratio, where 1.0 is a perfect match.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Two other checks are common when judging facial symmetry. One is the mirror test — flip a photo horizontally
          and compare; a fairly symmetrical face still looks like the same person flipped. The other is the midline
          overlay: draw a vertical line through the center of the face between the eyes and down through the nose and
          philtrum, then check how far each paired landmark sits from it.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Symmetry percentages you see quoted online are usually this idea expressed as a score — the closer every
          side-to-side ratio is to 1.0, the higher the percentage. There is no single official scale, so treat any
          score as a rough guide rather than a certified measurement.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">How much asymmetry is normal</h2>
        <p className="mt-3 leading-7 text-muted">
          Every face is a little asymmetrical. A perfectly symmetrical face is vanishingly rare — most people who are
          described as having a symmetrical face still show side-to-side ratios somewhere in the 0.95 to 1.05 range on
          typical landmark pairs. Differences inside that band are usually invisible to other people in conversation
          or photos.
        </p>
        <p className="mt-4 leading-7 text-muted">
          A useful reference point: a deviation of about 3–5% from an exact match is well within the ordinary range for
          facial symmetry, and larger one-sided differences — for example, one mouth corner resting noticeably higher
          than the other at rest — are still common and usually harmless. What tends to draw attention is not the
          asymmetry itself but a strong, consistent tilt in expression or posture.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Keep in mind that measurements shift between photos. Head angle, lens distance, and lighting all move the
          numbers, so judge asymmetry from a straight-on photo at eye level before concluding anything about your face.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Why faces are asymmetrical</h2>
        <p className="mt-3 leading-7 text-muted">
          Facial asymmetry comes from a mix of genetics and habit. The underlying bone structure of the two halves is
          never an exact mirror, and soft tissue — muscle and fat — adds its own differences on top. Small asymmetries
          are the default state of a human face, not a defect.
        </p>
        <ul className="mt-4 space-y-3 leading-7 text-ink list-disc pl-5">
          <li><strong className="text-ink">Expression habits</strong> — smiling, squinting, or raising the brows more strongly on one side trains the muscles asymmetrically over years.</li>
          <li><strong className="text-ink">Chewing preference</strong> — favoring one side when chewing can develop the masseter muscle more on that side.</li>
          <li><strong className="text-ink">Sleeping position</strong> — long-term pressure on one side of the face is a commonly cited soft-tissue factor.</li>
          <li><strong className="text-ink">Development and age</strong> — the two halves grow and age at slightly different rates, so asymmetry can increase gradually over time.</li>
        </ul>
        <p className="mt-4 leading-7 text-muted">
          None of these makes a face worse. They explain why a symmetrical face in the strict sense does not exist —
          and why small measured differences say nothing about how a face looks to others.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Can facial asymmetry be improved</h2>
        <p className="mt-3 leading-7 text-muted">
          Partly, and mostly in the soft tissue rather than the bone. If your asymmetry comes from habit, changing the
          habit is the first step: notice a one-sided smile, chew on both sides, and vary your sleeping position. These
          changes are slow and modest, but they are free and risk-free.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Presentation also matters more than measurement. A haircut with volume on the flatter side, a slight head
          posture correction, and squaring up to the camera all change how symmetric a face appears in photos — often
          more than the underlying ratios change. Facial exercises are widely promoted but the evidence that they
          reshape bone or permanently even out muscle is weak.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Cosmetic and medical options exist, from non-surgical treatments to orthodontic or surgical correction of
          structural differences. They carry cost and risk, and they are warranted for functional problems or a
          significant difference — not for closing a 0.97 ratio to 1.0. For most people, ordinary facial asymmetry is
          simply not something others perceive.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Is my face symmetrical? How to check in one photo</h2>
        <p className="mt-3 leading-7 text-muted">
          The quickest way to check whether your face is symmetrical is one straight-on photo and a ruler across it —
          or, faster, the photo symmetry test embedded on this page. Start with the photo itself. Face the camera
          squarely, keep the lens at eye level, and stand far enough back that a wide-angle selfie lens is not doing
          the shaping. A photo taken straight on is the only fair input; a three-quarter turn will manufacture a
          lopsided face out of a balanced one.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Then run the actual check. The tool on this page asks you to place paired landmarks — the corners of each
          eye, the peaks of each brow, and the corners of the mouth — and runs three left-versus-right mirror
          comparisons across the midline: eye width, brow height, and mouth-corner height. Each pair comes back as a
          side-to-side ratio, where 1.0 is an exact match. Everything is computed in your browser and the photo never
          leaves your device, so there is nothing to sign up for and nothing uploaded anywhere.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Read the three ratios together rather than one at a time. A single number near 0.97 with the other two at
          1.0 is an ordinary face; three numbers all far from 1.0 usually point back at the photo — head turn, tilt,
          or lens distance — rather than the face. When the reading is done, export the record so you have the
          numbers and the marked-up preview saved, and retake the photo later under the same conditions if you want a
          fair before-and-after comparison.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">How much left-right difference is normal</h2>
        <p className="mt-3 leading-7 text-muted">
          More difference than most people expect. Studies that measure faces directly rather than judging photos
          find small left-right differences in essentially every face, including faces that other people describe as
          perfectly symmetrical. On the side-to-side ratios this test produces, that means most people land in a band
          around 0.95 to 1.05 rather than on 1.0 exactly, and a few points off in either direction is the norm, not
          the exception.
        </p>
        <p className="mt-4 leading-7 text-muted">
          A practical way to think about it: a deviation of roughly 3–5% from an exact match sits comfortably inside
          the ordinary range, and even a visibly detectable difference — one mouth corner resting a little higher, one
          eye a touch narrower — is common and rarely anything more than a quirk. What tends to be noticed by other
          people is not the raw difference but a consistent, strong tilt: a permanent one-sided smile, a habitual head
          cant, or an eyebrow held high in expression. Those read as character more than asymmetry.
        </p>
        <p className="mt-4 leading-7 text-muted">
          It also matters how you measured. The tool on this page levels the eye line first, because a slightly tilted
          photo invents vertical differences that the face does not have. Even so, two photos of the same face taken
          on different days can move a ratio by a few points through lighting, expression, and lens. So before
          deciding that a number means anything, take a straight-on photo at eye level, run the three mirror checks,
          export the record, and compare against a second photo taken the same way rather than against a single
          reading.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Why one side differs: sleep side, chewing side, camera</h2>
        <p className="mt-3 leading-7 text-muted">
          Three everyday habits explain most of the measurable left-right difference in a face. The first is the side
          you sleep on. Years of pressing one cheek into a pillow biases the soft tissue on that side — a commonly
          cited factor in gradual asymmetry, and one of the few you can act on by varying sleep position or sleeping
          on your back.
        </p>
        <p className="mt-4 leading-7 text-muted">
          The second is the side you chew on. Favoring one side when chewing develops the masseter muscle there, so
          the jawline on the working side can read fuller over time. Chewing evenly on both sides is the usual
          suggestion, and dentists also point out that a worn or missing tooth on one side can push chewing onto the
          other without you noticing. The third is the camera, which is responsible for most of the asymmetry people
          actually see in photos: a head turned even slightly toward one side shortens the far side and widens the
          near one, a tilted frame moves every height comparison, and a wide-angle selfie lens at arm&rsquo;s length
          exaggerates whatever is closest to it — usually one cheek and one ear.
        </p>
        <p className="mt-4 leading-7 text-muted">
          That is why the test on this page insists on a straight-on photo and levels the eye line before measuring:
          it strips out the camera&rsquo;s contribution so the three mirror ratios reflect the face, not the angle.
          If a ratio looks off, retake the photo square to the lens at eye level and run the checks again. The tool
          runs entirely in your browser and never uploads the photo, so retaking and re-measuring costs nothing, and
          the exported record keeps each attempt comparable.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Can facial asymmetry be improved? What actually helps</h2>
        <p className="mt-3 leading-7 text-muted">
          Partly — mostly in the soft tissue and in presentation, very little in the underlying bone. If a habit is
          the driver, changing the habit is the honest first step: catch the one-sided smile, distribute chewing
          across both sides, and vary your sleep position or sleep on your back. These changes are slow and modest —
          think months, not weeks — but they are free, safe, and they target the actual cause rather than its photo
          shadow.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Presentation changes more than measurement does. A haircut with volume on the flatter side, a balanced brow
          shape, even lighting from the front, and squaring up to the camera all shift how symmetric a face appears —
          often far more than the ratios themselves move. Facial exercises are heavily marketed, but the evidence
          that they reshape bone or permanently even out muscle is weak; treating them as harmless rather than
          effective is the fair description. Posture work helps the appearance of symmetry mainly by fixing a
          habitual head tilt that photos were faithfully recording.
        </p>
        <p className="mt-4 leading-7 text-muted">
          Medical and cosmetic routes exist, from non-surgical fillers to orthodontic or surgical correction of
          structural differences, and they are worth a professional conversation when a difference is significant or
          functional — chewing, breathing, jaw comfort — not when the goal is nudging a 0.97 ratio to 1.0. For most
          people the right sequence is: measure once from a good photo with the tool on this page, export the record,
          and only act if a specific, consistent difference shows up across several photos rather than one.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Symmetrical face FAQ</h2>
        <p className="mt-3 leading-7 text-muted">
          Short answers to the questions that come up most around symmetrical faces and this test. The tool itself
          sits higher on this page: upload one straight-on photo, place the paired landmarks, and the three mirror
          checks — eye width, brow height, and mouth-corner height — come back as side-to-side ratios. Everything
          runs in your browser, the photo never leaves your device, and the record can be exported once the reading
          is done.
        </p>
        <p className="mt-4 leading-7 text-muted">
          A few things worth restating. No ratio on this page is a beauty score; 1.0 is a geometric match, not a
          verdict, and faces well off 1.0 are ordinary and routinely described as attractive. Left and right in the
          results mean photo-left and photo-right, not anatomical sides — a mirrored selfie flips the labels. And one
          reading is a sample, not a diagnosis: camera angle, expression, and lens distance all move the numbers, so
          take a straight-on photo at eye level, run the three checks, export the record, and compare later readings
          against photos taken the same way. If a difference is large, consistent across photos, and affects how the
          jaw or bite works, that is a question for a clinician rather than for a ratio.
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

      <p className="mt-8 text-sm text-muted">
        To take the underlying numbers by hand, the{" "}
        <Link className="text-link underline underline-offset-4" href="/face-measurements/">
          face measurements
        </Link>{" "}
        guide covers face length, width, and the length-to-width ratio step by step.
      </p>
    </main>
  );
}
