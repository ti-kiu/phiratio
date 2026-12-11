import Link from "next/link";
import { pageMeta, siteUrl, supportEmail } from "@/lib/seo";
import { placementLandmarks } from "@/lib/landmarks";
import {
  DESIGN_REFERENCE_SENTENCE,
  PHI,
  RATIO_COUNT,
  VFO,
  formatReference,
  measurements,
  referenceFor,
} from "@/lib/measurements";

const TITLE = "About PhiRatio — Our Facial Proportion Measurement Method";
const DESCRIPTION =
  "How PhiRatio measures facial proportions: the 17 key points, the 11 ratios, the two measuring windows, the visible forehead offset, and our references.";

export const metadata = pageMeta({
  title: TITLE,
  description: DESCRIPTION,
  path: "/about/",
});

// Display strings are derived from the locked measurement catalog,
// never typed as literals, so the copy guard stays green.
const round3 = (n: number) => Math.round(n * 1000) / 1000;
const PHI_TEXT = formatReference(PHI);
const VFO_TEXT = formatReference(VFO);
const VISIBLE_ROW1 = formatReference(round3(PHI - VFO));
const VISIBLE_UPPER = formatReference(round3(1 - VFO));
const LOWER = formatReference(round3(PHI - 1));
const VISIBLE_ROW2 = formatReference(round3(measurements.formulas.computed.visibleUpperOverLowerReference));
const POINT_COUNT = placementLandmarks.length;

const visibleWindow = measurements.windows.find((w) => w.default) ?? measurements.windows[0];
const hairlineWindow = measurements.windows.find((w) => !w.default) ?? measurements.windows[1];
const VISIBLE_WINDOW_LABEL = `“${visibleWindow.name}”`;
const HAIRLINE_WINDOW_LABEL = `“${hairlineWindow.name}”`;

// Anatomical working names and placement notes follow docs/measurement-spec-v1.md §5.
const pointNotes: Record<string, { anatomical: string; where: string }> = {
  "visible-forehead": {
    anatomical: "Visible forehead top",
    where:
      "The highest visible skin of the forehead on the midline, used when the hairline is hidden or not used. Default top of the measuring window.",
  },
  hairline: {
    anatomical: "Midline hairline",
    where: "The clearly visible hairline on the midline of the forehead. Used only in the hairline window.",
  },
  "brow-peak-photo-left": {
    anatomical: "Brow height point (photo left)",
    where:
      "The lower edge of the brow on the left side of the photo, above the pupil (or above the mid-point of that eye if the pupil is unclear).",
  },
  "brow-peak-photo-right": {
    anatomical: "Brow height point (photo right)",
    where: "The same point on the right side of the photo.",
  },
  "exocanthion-photo-left": {
    anatomical: "Exocanthion (photo left)",
    where: "The outer corner of the eye opening on the left side of the photo.",
  },
  "endocanthion-photo-left": {
    anatomical: "Endocanthion (photo left)",
    where: "The inner corner of the eye opening on the left side of the photo. The eye line runs through both inner corners.",
  },
  "endocanthion-photo-right": {
    anatomical: "Endocanthion (photo right)",
    where: "The inner corner of the eye opening on the right side of the photo.",
  },
  "exocanthion-photo-right": {
    anatomical: "Exocanthion (photo right)",
    where: "The outer corner of the eye opening on the right side of the photo.",
  },
  "zygion-photo-left": {
    anatomical: "Zygion (photo left)",
    where: "The leftmost point of the mid-face / cheekbone width, on the left side of the photo.",
  },
  "zygion-photo-right": {
    anatomical: "Zygion (photo right)",
    where: "The rightmost point of the mid-face / cheekbone width, on the right side of the photo.",
  },
  "alare-photo-left": {
    anatomical: "Alare (photo left)",
    where: "The leftmost point of the nasal alae (the outer edge of the nostril) on the left side of the photo.",
  },
  "alare-photo-right": {
    anatomical: "Alare (photo right)",
    where: "The rightmost point of the nasal alae on the right side of the photo.",
  },
  subnasale: {
    anatomical: "Subnasale",
    where: "The midline point where the nasal septum meets the upper lip (the base of the nose).",
  },
  "cheilion-photo-left": {
    anatomical: "Cheilion (photo left)",
    where: "The corner of the mouth on the left side of the photo.",
  },
  "cheilion-photo-right": {
    anatomical: "Cheilion (photo right)",
    where: "The corner of the mouth on the right side of the photo.",
  },
  stomion: {
    anatomical: "Stomion",
    where:
      "The midline point where the lips meet (the mouth slit). Not the lower-lip vermilion border. Can be skipped if the mouth is open or the person is laughing.",
  },
  menton: {
    anatomical: "Menton",
    where: "The lowest midline point of the chin soft tissue.",
  },
};

function groupName(id: string) {
  return measurements.groups.find((g) => g.id === id)?.name ?? id;
}

function referenceText(rowId: string) {
  const row = measurements.rows.find((r) => r.id === rowId);
  if (!row) return "";
  if (row.references.independent) {
    const entry = row.references.independent;
    return `${formatReference(entry.value)} · ${entry.label}`;
  }
  return measurements.windows
    .map((w) => {
      const entry = referenceFor(row, w.id);
      return `${w.name}: ${formatReference(entry.value)} · ${entry.label}`;
    })
    .join("; ");
}

const references = [
  {
    citation:
      "Ricketts RM. The biologic significance of the divine proportion and Fibonacci series. American Journal of Orthodontics. 1982;81(5):351–370.",
    href: "https://pubmed.ncbi.nlm.nih.gov/6960724/",
    note: "An orthodontic paper that applies the golden section to facial and dental measurements. Background on how the golden ratio entered facial-proportion thinking.",
  },
  {
    citation: "Markowsky G. Misconceptions about the golden ratio. The College Mathematics Journal. 1992;23(1):2–19.",
    href: "https://www.tandfonline.com/doi/abs/10.1080/07468342.1992.11973428",
    note: "A mathematician’s review of claims that link the golden ratio to art, architecture, and aesthetics, many of which it finds false or misleading.",
  },
  {
    citation:
      "Farkas LG, Munro IR, Kolar JC. The validity of neoclassical facial proportion canons. In: Farkas LG, Munro IR, eds. Anthropometric Facial Proportions in Medicine. Springfield, IL: Charles C Thomas; 1987:57–66.",
    href: null,
    note: "An anthropometric study of the classical facial proportion canons, including the thirds and fifths ideas, against measured faces.",
  },
  {
    citation:
      "Livio M. The Golden Ratio: The Story of Phi, the World’s Most Astonishing Number. New York: Broadway Books; 2002.",
    href: null,
    note: "A general history of φ, from Euclid onward, including the history of claims about the golden ratio and beauty.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      name: TITLE,
      description: DESCRIPTION,
      url: `${siteUrl}/about/`,
      publisher: { "@type": "Organization", name: "PhiRatio", url: siteUrl, email: supportEmail },
    },
  ],
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-[1120px] px-4 py-12 min-[900px]:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="max-w-3xl">
        <h1 className="text-[clamp(2.6rem,5vw,3.8rem)] leading-none text-ink">About PhiRatio</h1>
        <p className="mt-5 text-lg leading-8 text-ink">
          PhiRatio is a neutral facial-proportion measuring tool. You upload one front-facing photo, place{" "}
          {POINT_COUNT} key points on it, and the calculator lines up {RATIO_COUNT} length-to-length ratios with a stated
          design reference and shows the difference. This page publishes the method in full: what each point is, how each
          ratio is defined, and how the two measuring windows and their references are derived.
        </p>
        <ul className="mt-5 space-y-2 leading-7 text-muted list-disc pl-5">
          <li>
            <strong className="text-ink">Photos stay in your browser.</strong> Placing points, computing ratios, and
            exporting all run on your device. The photo and the points are not sent to a server.
          </li>
          <li>
            <strong className="text-ink">No score.</strong> Rows are never combined into an attractiveness score, rank,
            percentile, or verdict.
          </li>
          <li>
            <strong className="text-ink">No face editing.</strong> PhiRatio does not swap, reshape, or alter faces.
          </li>
          <li>
            <strong className="text-ink">Design references only.</strong> {DESIGN_REFERENCE_SENTENCE}
          </li>
          <li>PhiRatio is for people 18 or older.</li>
        </ul>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">The {POINT_COUNT} key points</h2>
        <p className="mt-3 leading-7 text-muted">
          Every ratio on PhiRatio is computed from points you place or confirm on the photo. They are ordinary
          face-point labels used as working names for manual placement. “Photo left” and “photo right” mean the side that
          appears on the left or right of the image, not the subject&rsquo;s anatomical left or right.
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-ink">
                <th className="py-3 pr-4 font-semibold w-10">#</th>
                <th className="py-3 pr-4 font-semibold">Point</th>
                <th className="py-3 pr-4 font-semibold">Where to place it</th>
              </tr>
            </thead>
            <tbody>
              {placementLandmarks.map((lm, i) => {
                const note = pointNotes[lm.id];
                return (
                  <tr key={lm.id} className="border-b border-line align-top">
                    <td className="py-3 pr-4 tabular-nums text-muted">{i + 1}</td>
                    <td className="py-3 pr-4">
                      <span className="font-semibold text-ink">{lm.label}</span>
                      {note ? <span className="mt-1 block text-sm text-muted">{note.anatomical}</span> : null}
                      {lm.required ? null : (
                        <span className="mt-1 block text-xs uppercase tracking-wider text-muted">Optional</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-sm leading-6 text-muted">{note?.where ?? lm.hint}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted">
          Two lines are derived rather than placed: the <strong className="text-ink">eye line</strong> runs through the
          two inner eye corners, and the <strong className="text-ink">brow line</strong> is the horizontal line at the
          mean height of the two brow height points. Before the brow-height and mouth-corner symmetry rows are measured,
          the frame is rotated so the eye line is horizontal (roll correction). If a required point cannot be placed, the
          rows that need it stay empty; the tool does not fill in a number.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl text-ink">The {RATIO_COUNT} ratios</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          The {RATIO_COUNT} rows are not {RATIO_COUNT} golden-ratio tests. They fall into three groups:{" "}
          <strong className="text-ink">Golden ratio</strong> (rows 1, 2, 3, 5),{" "}
          <strong className="text-ink">Thirds and fifths</strong> (rows 4, 6, 7, 8), and{" "}
          <strong className="text-ink">Symmetry</strong> (rows 9, 10, 11). A twelfth module, the thirds-and-fifths
          overlay, is a drawing guide only and has no reference of its own. Each row shows measured value, reference, and
          difference (measured − reference).
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[56rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-ink">
                <th className="py-3 pr-4 font-semibold w-10">#</th>
                <th className="py-3 pr-4 font-semibold">Ratio</th>
                <th className="py-3 pr-4 font-semibold">Group</th>
                <th className="py-3 pr-4 font-semibold">Numerator</th>
                <th className="py-3 pr-4 font-semibold">Denominator</th>
                <th className="py-3 pr-4 font-semibold">Reference</th>
              </tr>
            </thead>
            <tbody>
              {measurements.rows.map((row) => (
                <tr key={row.id} className="border-b border-line align-top">
                  <td className="py-3 pr-4 tabular-nums text-muted">{row.number}</td>
                  <td className="py-3 pr-4 font-semibold text-ink">{row.name}</td>
                  <td className="py-3 pr-4 text-sm text-muted">{groupName(row.group)}</td>
                  <td className="py-3 pr-4 text-sm leading-6 text-muted">{row.numerator}</td>
                  <td className="py-3 pr-4 text-sm leading-6 text-muted">{row.denominator}</td>
                  <td className="py-3 pr-4 text-sm leading-6 text-ink tabular-nums">{referenceText(row.id)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-6 text-muted">
          Symmetry rows 9–11 are photo left ÷ photo right: a value of 0.98 means the photo-left length is smaller than
          the photo-right length. Rows 10 and 11 are measured after roll correction. Turning the head left or right (yaw)
          can make the two sides look unequal even after roll correction, so face the camera squarely.
        </p>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{DESIGN_REFERENCE_SENTENCE}</p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">
          The two measuring windows: {HAIRLINE_WINDOW_LABEL} and {VISIBLE_WINDOW_LABEL}
        </h2>
        <p className="mt-3 leading-7 text-muted">
          The face length depends on where the top of the face is taken. PhiRatio offers two windows, and their
          references are not interchangeable. All lengths below are in units of face width (zygion to zygion = 1).
        </p>

        <h3 className="mt-8 text-xl text-ink">{hairlineWindow.name} ({PHI_TEXT})</h3>
        <p className="mt-2 leading-7 text-muted">
          The top of the window is the midline hairline. A golden-ratio split of hairline-to-chin at the base of the nose
          gives:
        </p>
        <ul className="mt-3 space-y-1 leading-7 text-muted list-disc pl-5">
          <li>Hairline → chin (menton) = φ = {PHI_TEXT}</li>
          <li>Lower face: base of the nose (subnasale) → chin = φ − 1 = {LOWER}</li>
          <li>Upper face: hairline → base of the nose = 1.000</li>
          <li>Row 1, face length / face width = {PHI_TEXT}</li>
          <li>Row 2, upper face / lower face = 1.000 / {LOWER} = {PHI_TEXT}</li>
        </ul>

        <h3 className="mt-8 text-xl text-ink">{visibleWindow.name} (about {VISIBLE_ROW1})</h3>
        <p className="mt-2 leading-7 text-muted">
          The default window starts at the top of the visible forehead instead of the hairline. Only the top of the upper
          segment is shortened, by the visible forehead offset (VFO = {VFO_TEXT}). The lower face does not change:
        </p>
        <ul className="mt-3 space-y-1 leading-7 text-muted list-disc pl-5">
          <li>Visible forehead → chin = {PHI_TEXT} − {VFO_TEXT} = {VISIBLE_ROW1}</li>
          <li>Upper face: visible forehead → base of the nose = 1.000 − {VFO_TEXT} = {VISIBLE_UPPER}</li>
          <li>Lower face unchanged = {LOWER}</li>
          <li>Row 1, face length / face width = {VISIBLE_ROW1}</li>
          <li>
            Row 2, upper face / lower face = {VISIBLE_UPPER} / {LOWER} = (1 − VFO) / (φ − 1) ≈ {VISIBLE_ROW2}
          </li>
        </ul>
        <p className="mt-4 leading-7 text-muted">
          Both visible-window values are labeled <strong className="text-ink">Derived design reference</strong>. Rows 3
          to 11 do not depend on the window.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Where VFO {VFO_TEXT} comes from</h2>
        <p className="mt-3 leading-7 text-muted">
          VFO (visible forehead offset) is defined as the difference between the golden ratio and the visible-window
          length/width reference used on this site:
        </p>
        <p className="mt-3 rounded-xl border border-line px-5 py-4 text-lg tabular-nums text-ink">
          VFO = φ − {VISIBLE_ROW1} = {PHI_TEXT} − {VISIBLE_ROW1} = {VFO_TEXT}
        </p>
        <p className="mt-4 leading-7 text-muted">
          It stands for the assumed vertical distance from the midline hairline down to the top of the visible forehead,
          measured in face-width units. It is one named constant that drives both visible-window rows, so if it is ever
          changed, both rows are recomputed from it in one place.
        </p>
        <p className="mt-4 leading-7 text-muted">
          VFO is a shared design assumption, not a measured property of a given face. The true distance from the hairline
          to the visible forehead varies with hairstyle, hairline, and where the visible-forehead point is placed. In the
          visible window, rows 1 and 2 therefore say as much about point placement as about face shape. The visible-window
          figure of about {VISIBLE_ROW1} is a convention used by some proportion tools; it is not taken from a published
          study, and PhiRatio does not present it as a standard value.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">References and further reading</h2>
        <p className="mt-3 leading-7 text-muted">
          These sources give background on the golden ratio and on research into facial proportions. They are not the
          source of PhiRatio&rsquo;s design references: the point definitions, ratio definitions, window references, and
          VFO on this page are PhiRatio&rsquo;s own construction, published here so the method can be checked.
        </p>
        <ol className="mt-6 space-y-5 list-decimal pl-5 leading-7 text-ink">
          {references.map((r) => (
            <li key={r.citation}>
              {r.href ? (
                <a className="text-link underline underline-offset-4" href={r.href} rel="noopener noreferrer">
                  {r.citation}
                </a>
              ) : (
                r.citation
              )}
              <span className="mt-1 block text-sm leading-6 text-muted">{r.note}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">Who makes PhiRatio, and how to reach us</h2>
        <p className="mt-3 leading-7 text-muted">
          PhiRatio publishes its measurement method on this page so that anyone can check how a number was produced. If you find an error in a definition or a reference, or have a question about the
          tool, write to us:
        </p>
        <p className="mt-3 leading-7 text-ink">
          Author: PhiRatio · Contact:{" "}
          <a className="text-link underline underline-offset-4" href={`mailto:${supportEmail}`}>
            {supportEmail}
          </a>
        </p>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/">
          <h2 className="text-lg text-ink">Golden ratio calculator</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Measure the {RATIO_COUNT} ratios on your own photo, in your browser.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/golden-ratio-face-examples/">
          <h2 className="text-lg text-ink">Golden ratio face examples</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Each ratio explained with the window it depends on.</p>
        </Link>
        <Link className="block rounded-2xl border border-line p-5 hover:border-ink transition" href="/templates/">
          <h2 className="text-lg text-ink">Free face templates</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Transparent PNG and SVG proportion grids for any editor.</p>
        </Link>
      </section>
    </main>
  );
}
