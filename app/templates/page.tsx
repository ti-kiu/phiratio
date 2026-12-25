import Link from "next/link";
import { pageMeta, siteUrl } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Golden Ratio Face Templates — Free Transparent PNG & SVG",
  description:
    "Download free golden ratio face templates as transparent PNG and SVG grids, plus how to overlay them on a photo in Canva, Figma, or Photoshop in under a minute.",
  path: "/templates/",
});

const templates = [
  {
    png: "template-front-transparent.png",
    svg: "template-front.svg",
    title: "Front grid",
    text: "A front-view construction grid for overlaying a straight-on photo. Golden-section verticals and horizontal divisions mark where the eye, nose, and mouth lines should fall.",
    alt: "Transparent front-facing golden ratio face template",
    useFor: "Checking face length / width, thirds-and-fifths placement, and eye-line position on head-on photos.",
  },
  {
    png: "template-side-transparent.png",
    svg: "template-side.svg",
    title: "Side grid",
    text: "A side-view construction grid. Measurement in this version still uses one front photo; the side grid is a drawing and layout reference.",
    alt: "Transparent side-profile golden ratio face template",
    useFor: "Profile drawing, ear and eye placement, dividing a side view in golden sections.",
  },
  {
    png: "template-thirds-transparent.png",
    svg: "template-thirds.svg",
    title: "Thirds and fifths grid",
    text: "Equal thirds across the height and fifths across the width — the classical drawing convention that pairs with the golden grid.",
    alt: "Face proportions template showing the rule of thirds and fifths",
    useFor: "Quick placement while sketching, and as a sanity check next to the golden grid.",
  },
];

const steps = [
  {
    tool: "Canva",
    how: [
      "Download the transparent PNG from this page. In Canva, open or create a design and add your photo with Uploads.",
      "Upload the PNG the same way and drag it from Uploads onto the page, above the photo.",
      "With the grid selected, use the Transparency control in the editor toolbar and lower it to about 50% so the photo shows through.",
      "Drag a corner handle to resize the grid until it spans the face from the top of the forehead to the chin. Drag from a corner, not a side, so the grid keeps its proportions.",
      "Line up the grid’s vertical center line with the middle of the nose, then nudge it until the horizontal guides sit near the eye, nose, and mouth lines.",
    ],
  },
  {
    tool: "Figma",
    how: [
      "Place your photo on the canvas (drag the file in, or use the place-image command).",
      "Drag the SVG onto the canvas. SVG is a vector, so it stays sharp at any size. The PNG works too.",
      "In the Layers panel, keep the grid above the photo. Lock the photo layer so it does not move while you adjust the grid.",
      "Select the grid and lower its opacity in the Appearance section of the right-hand panel, to about 50%.",
      "Resize the grid from a corner while keeping its proportions, then align its center line with the nose and its horizontal guides with the eye, nose, and mouth lines.",
    ],
  },
  {
    tool: "Photoshop",
    how: [
      "Open your photo, then choose File → Place Embedded and select the PNG or SVG. Press Enter to confirm the placement.",
      "The placed file becomes its own layer above the photo. Lower that layer’s opacity to about 50% in the Layers panel.",
      "Press Ctrl+T (Windows) or Cmd+T (Mac) for Free Transform. Drag a corner handle while keeping the proportions locked so the grid is not stretched.",
      "Scale and move the grid until it spans the face from the top of the forehead to the chin, with its center line on the nose. Press Enter to apply.",
      "Click the eye icon next to the grid layer to switch between the plain photo and the overlay.",
    ],
  },
];

const useCases = [
  {
    img: "/templates/use-cases/usecase-front-grid-overlay.png",
    width: 600,
    height: 742,
    title: "Portrait drawing and proportion checks",
    text: "Lay the front grid over a straight-on photo or sketch. The outline and the horizontal guides show where the brow, eye, nose, and mouth lines fall in the construction, so you can compare your drawing with the grid one line at a time.",
    alt: "Front golden ratio grid from the SVG template overlaid on the PhiRatio constructed sample face diagram",
  },
  {
    img: "/templates/use-cases/usecase-thirds-fifths-overlay.png",
    width: 600,
    height: 742,
    title: "Sketching with thirds and fifths",
    text: "The thirds-and-fifths grid divides the height into three bands and the width into five columns. It is the classical drawing layout, useful for placing features quickly before you refine a portrait.",
    alt: "Thirds and fifths grid overlaid on the PhiRatio constructed sample face diagram",
  },
  {
    img: "/templates/use-cases/usecase-side-profile-grid.png",
    width: 600,
    height: 882,
    title: "Profile drawing and layout",
    text: "The side grid traces a profile outline with horizontal guides. Use it as a reference for profile sketches, character design, or checking the outline of a side-view photo in an editor.",
    alt: "Side-profile golden ratio grid from the SVG template, with a profile outline and three horizontal guides",
  },
];

const faqs = [
  {
    q: "Are these Marquardt templates?",
    a: "No. These are original PhiRatio construction grids drawn from golden-section and thirds-and-fifths geometry. They are a design aid, not a medical or beauty assessment, and they are not official third-party templates including Marquardt.",
  },
  {
    q: "What is the difference between PNG and SVG?",
    a: "PNG is a transparent bitmap that works in any editor, phone, or slide app. SVG is a vector file, so it stays sharp at print sizes and recolors easily in design tools. In this library the two files are not identical drawings: the SVG files include the face-outline construction, while the PNG files are plain line grids.",
  },
  {
    q: "Which template should I start with?",
    a: "The front grid, with a straight-on photo taken at eye level. Head-on photos are the only ones where vertical ratios and left-right symmetry are readable without correction.",
  },
  {
    q: "How do I align the grid to my face?",
    a: "Two anchors are enough: the vertical center line on the nose's midline, and the horizontal guide that claims to sit at the eye line placed on the actual eyes. The rest of the grid follows from those two.",
  },
  {
    q: "Can I use these for drawing?",
    a: "Yes — that is what they are made for. Artists use the front grid to place features in golden sections and the thirds-and-fifths grid as the classical quick construction. Lower the opacity when inking over them.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: "Golden Ratio Face Templates — Free Transparent PNG & SVG",
      description:
        "Free transparent golden ratio face templates as PNG and SVG, with overlay instructions for Canva, Figma, and Photoshop.",
      url: `${siteUrl}/templates/`,
      publisher: { "@type": "Organization", name: "PhiRatio", url: siteUrl },
    },
    // ImageObject per downloadable file (3 PNG + 3 SVG) so the library is eligible
    // for Google Image Search; the searcher wants the image itself, not the page.
    ...templates.flatMap((template) => [
      {
        "@type": "ImageObject",
        contentUrl: `${siteUrl}/templates/${template.png}`,
        inLanguage: "en",
        width: 900,
        height: 1200,
        encodingFormat: "image/png",
        caption: `${template.title} — golden ratio face template, transparent plain line grid PNG`,
        creditText: "PhiRatio",
      },
      {
        "@type": "ImageObject",
        contentUrl: `${siteUrl}/templates/${template.svg}`,
        inLanguage: "en",
        width: 900,
        height: 1200,
        encodingFormat: "image/svg+xml",
        caption: `${template.title} — golden ratio face template SVG, gold grid with face-outline construction`,
        creditText: "PhiRatio",
      },
    ]),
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

export default function TemplatesPage() {
  return (
    <main className="mx-auto max-w-[1120px] px-4 py-12 min-[900px]:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1 className="text-[clamp(2.6rem,5vw,3.8rem)] leading-none text-ink">Golden Ratio Face Templates</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">
        Free transparent PNGs. The area around each grid is empty, so a photo can show through. Place the grid in any
        editor you already use.
      </p>
      <p className="mt-4 max-w-2xl leading-7 text-ink">
        These are not official third-party templates (including Marquardt). They are a design aid, not a medical or
        beauty assessment.
      </p>
      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {templates.map((template) => (
          <article key={template.png} className="flex flex-col">
            <div className="checker rounded-2xl p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/templates/${template.png}`} alt={template.alt} width={900} height={1200} className="mx-auto h-auto w-full" />
            </div>
            <h2 className="mt-4 text-3xl text-ink">{template.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{template.text}</p>
            <p className="mt-2 text-sm leading-6 text-ink">{template.useFor}</p>
            <a className="mt-4 text-link underline underline-offset-4" href={`/templates/${template.png}`} download={template.png}>
              Download {template.png}
            </a>
            <a className="mt-2 text-link underline underline-offset-4" href={`/templates/${template.svg}`} download={template.svg}>
              Download {template.svg}
            </a>
            <p className="mt-2 text-xs leading-5 text-muted">
              Note: the PNG is a plain light-gray line grid; the SVG adds gold lines and a face outline — the two files
              look different.
            </p>
          </article>
        ))}
      </div>

      <section className="mt-16">
        <h2 className="text-3xl text-ink">Ways to use the grids</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          The first two examples place an SVG grid over the constructed sample diagram used by the calculator. The third
          shows the side grid from the SVG file on its own. They illustrate how a grid sits on a face; they are not
          measurements. The thumbnails in the download cards above are the PNG files, which are plain line grids.
        </p>
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {useCases.map((u) => (
            <figure key={u.img} className="flex flex-col">
              <div className="overflow-hidden rounded-2xl border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u.img} alt={u.alt} width={u.width} height={u.height} className="h-auto w-full" loading="lazy" />
              </div>
              <figcaption className="mt-4">
                <h3 className="text-xl text-ink">{u.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{u.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">PNG and SVG formats</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <caption className="mb-2 text-left text-muted">
              Both formats are 900 × 1200 pixels in size, with a transparent background.
            </caption>
            <thead>
              <tr className="border-b border-line text-ink">
                <th className="py-2 pr-4 font-semibold"> </th>
                <th className="py-2 pr-4 font-semibold">Transparent PNG</th>
                <th className="py-2 pr-4 font-semibold">SVG</th>
              </tr>
            </thead>
            <tbody className="text-ink">
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium">File type</th>
                <td className="py-2 pr-4">Bitmap image with transparency (RGBA)</td>
                <td className="py-2 pr-4">Vector drawing made of lines and curves</td>
              </tr>
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium">Scaling</th>
                <td className="py-2 pr-4">Sharp at its original size; can soften if enlarged far beyond 900 × 1200</td>
                <td className="py-2 pr-4">Stays sharp at any size, including print</td>
              </tr>
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium">Drawing</th>
                <td className="py-2 pr-4">Plain light-gray line grid</td>
                <td className="py-2 pr-4">Gold line grid with a face-outline construction</td>
              </tr>
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium">Good for</th>
                <td className="py-2 pr-4">Canva, phone and slide apps, quick overlays</td>
                <td className="py-2 pr-4">Figma, Illustrator, and recoloring the lines</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 leading-7 text-muted">
          Scale either file from a corner so it keeps its proportions. Stretching the width or the height on its own
          changes the ratios the grid was drawn with.
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl text-ink">How to overlay a template on a photo</h2>
        <p className="mt-3 leading-7 text-muted">
          Each method below needs one downloaded file and an app you already have. No installation and no upload to
          PhiRatio — the work happens on your own device. Menu names can differ slightly between app versions; look for
          the same control if a label has moved.
        </p>
        {steps.map((s) => (
          <div key={s.tool} className="mt-8">
            <h3 className="text-xl text-ink">{s.tool}</h3>
            <ol className="mt-3 space-y-2 leading-7 list-decimal pl-5 text-ink">
              {s.how.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </div>
        ))}
        <p className="mt-8 leading-7 text-muted">
          Want the measurements instead of a manual overlay? The{" "}
          <Link className="text-link underline underline-offset-4" href="/">golden ratio face calculator</Link> computes 11
          ratio and symmetry checks from landmark points — same grid logic, no editor needed. The{" "}
          <Link className="text-link underline underline-offset-4" href="/golden-ratio-face-examples/">
            golden ratio face examples
          </Link>{" "}
          page explains what each number means. To check the left-right mirror pairs on their own, use the{" "}
          <Link className="text-link underline underline-offset-4" href="/face-symmetry-test/">
            face symmetry test
          </Link>
          .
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
    </main>
  );
}
