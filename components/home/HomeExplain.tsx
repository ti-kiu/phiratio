import Link from "next/link";
import { PHI, VFO, formatReference, measurements } from "@/lib/measurements";

const linkClass = "text-link underline underline-offset-4";

const photoPoints = [
  {
    title: "Camera at eye level",
    body: "Hold the camera level with the eyes. Shooting from below lengthens the chin and lower face; shooting from above enlarges the forehead. Either angle changes the vertical ratios before any landmark is placed.",
  },
  {
    title: "Straight on, no head turn",
    body: "Keep the nose pointing at the lens. A small turn to the left or right makes the near side of the face look wider. The tool levels a tilted head (roll), but it cannot undo a turned head (yaw).",
  },
  {
    title: "Step back, avoid wide-angle selfies",
    body: "A phone held close to the face, and most front cameras, use a wide lens that enlarges the nose and compresses the sides. Take the photo from farther away with the rear camera, or have someone else take it, and crop afterwards.",
  },
  {
    title: "Hair back, relaxed face, even light",
    body: "Pull hair away from the forehead, temples, and jaw so the outline is visible. Keep the mouth closed with a neutral expression, and use soft light from the front so shadows do not hide the eye corners or the jaw.",
  },
];

const citations = [
  {
    href: "https://www.perseus.tufts.edu/hopper/text?doc=Perseus%3Atext%3A1999.01.0086%3Abook%3D6",
    label: "Euclid, Elements, Book VI, Definition 3",
    note: "Heath translation, Perseus Digital Library. The classical definition of a line cut in extreme and mean ratio.",
  },
  {
    href: "https://archive.org/details/divinaproportion00paci",
    label: "Pacioli, L. (1509). Divina proportione.",
    note: "Venice. Digitized copy from the Getty Research Institute, Internet Archive.",
  },
  {
    href: "https://www.jstor.org/stable/2686193",
    label: "Markowsky, G. (1992). Misconceptions about the golden ratio.",
    note: "The College Mathematics Journal, 23(1), 2–19.",
  },
  {
    href: "https://pubmed.ncbi.nlm.nih.gov/18175168/",
    label:
      "Holland, E. (2008). Marquardt’s Phi mask: Pitfalls of relying on fashion models and the golden ratio to describe a beautiful face.",
    note: "Aesthetic Plastic Surgery, 32(2), 200–208.",
  },
  {
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2814183/",
    label: "Pallett, P. M., Link, S., & Lee, K. (2010). New “golden” ratios for facial beauty.",
    note: "Vision Research, 50(2), 149–154.",
  },
];

export function HomeExplain() {
  const phi = formatReference(PHI);
  const vfo = formatReference(VFO);
  const visible = measurements.windows.find((w) => w.default) ?? measurements.windows[0];
  const visibleRef = formatReference(visible.lengthOverWidthReference);

  return (
    <>
      <section className="mx-auto max-w-[1120px] px-4 pb-16 min-[900px]:px-12">
        <h2 className="text-3xl text-ink">How to take a measurable photo</h2>
        <p className="mt-4 max-w-3xl leading-7 text-muted">
          A usable photo matters more than a perfect one. The camera angle, the distance, and a turned head all change
          the distances between landmarks. These four checks remove most of that drift before you start.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {photoPoints.map((p, i) => (
            <div key={p.title} className="rounded-2xl border border-line p-5 bg-white">
              <h3 className="text-lg text-ink">{`${i + 1}. ${p.title}`}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{p.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 max-w-3xl leading-7 text-muted">
          Use the same kind of photo each time you compare, because two photos of the same person taken from different
          distances can give different ratios. If a landmark is hard to see, drag it to the point you intend, or retake
          the photo. The photo is processed in your browser and is not sent to a server.
        </p>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 pb-16 min-[900px]:px-12">
        <h2 className="text-3xl text-ink">Side profile: what the grid can and cannot measure</h2>
        <div className="mt-5 grid gap-8 min-[900px]:grid-cols-2">
          <div>
            <h3 className="text-xl text-ink">What the calculator measures</h3>
            <p className="mt-3 leading-7 text-muted">
              The calculator works on one front-facing photo. From the landmarks you place, it compares widths, such as
              face width and the spacing of the eyes, and vertical distances, such as the upper face and the lower face.
              It also runs the left-right mirror checks. All of these assume the camera is looking straight at the face.
            </p>
          </div>
          <div>
            <h3 className="text-xl text-ink">What a profile needs</h3>
            <p className="mt-3 leading-7 text-muted">
              A side view shows things a front photo cannot: how far the nose projects, how the chin sits relative to the
              lips, and the line of the forehead and the jaw. This version does not calculate profile angles or profile
              ratios, and it does not place landmarks on a side photo.
            </p>
          </div>
        </div>
        <p className="mt-5 max-w-3xl leading-7 text-muted">
          For profile work, the side grid on the{" "}
          <Link href="/templates/" className={linkClass}>
            templates page
          </Link>{" "}
          is a drawing and layout reference. Put it on a layer above a profile photo or sketch, line up its horizontal
          guides with the brow, the base of the nose, and the mouth, and compare the outline by eye. Treat it as a
          reference overlay, not a complete map of the face. A three-quarter view is the hardest case, because part of
          the far side is hidden.
        </p>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 pb-16 min-[900px]:px-12">
        <h2 className="text-3xl text-ink">Why the golden ratio standard is debated</h2>
        <div className="mt-4 max-w-3xl space-y-4 leading-7 text-muted">
          <p>
            The golden ratio starts as a statement about a line. In Euclid’s Elements, a line is cut in extreme and mean
            ratio when the whole is to the greater segment as the greater segment is to the lesser: phi, about {phi}.
            Euclid does not discuss faces.
          </p>
          <p>
            Luca Pacioli’s Divina proportione (Venice, 1509), illustrated by Leonardo da Vinci, later treated it as a
            subject for mathematics, perspective, and the arts. Using it as a guide for portraits is a design habit, not
            a settled scientific rule.
          </p>
          <p>
            One part of the debate is where the measurement starts. A hairline-to-chin window uses {phi} as the
            length-to-width reference; a visible-forehead window starts lower. PhiRatio models that gap with one named
            constant, the visible forehead offset (VFO, {vfo} face-width units): {phi} minus {vfo} gives about{" "}
            {visibleRef}. The windows cover different spans, so their references cannot be mixed.
          </p>
          <p>
            Another part is the evidence. George Markowsky showed that many popular claims about the golden ratio in art
            and nature rest on loose measurement. Erik Holland argued that a golden-ratio face mask does not describe an
            ideal face shape and fits some populations poorly. Pamela Pallett, Stephen Link, and Kang Lee found that the
            feature spacing preferred in their experiments differed from the classic golden sections.
          </p>
          <p>
            Readings also move with the photo: camera angle, lens distance, lighting, head turn, and landmark placement
            can give the same person a different number on a different day. So PhiRatio shows each measurement on its
            own, with its difference from the reference. A closer match is only a closer match to a design reference.
            The grid is a design aid, not medical advice and not a beauty assessment.
          </p>
        </div>
        <h3 className="mt-8 text-xl text-ink">Sources</h3>
        <ol className="mt-3 max-w-3xl list-decimal space-y-2 pl-5 leading-7 text-muted">
          {citations.map((c) => (
            <li key={c.href}>
              <a href={c.href} className={linkClass} rel="noopener noreferrer" target="_blank">
                {c.label}
              </a>{" "}
              {c.note}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
