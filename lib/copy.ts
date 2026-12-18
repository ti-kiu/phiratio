export const ARTWORK_CAPTION =
  "Constructed reference diagram (not a photograph). Source: original PhiRatio artwork.";

export const HOME_TITLE = "Golden Ratio Face Calculator";

export const HOME_META_TITLE = "Golden Ratio Face Calculator";

export const HOME_META_DESCRIPTION =
  "Measure facial proportions with a golden ratio face grid. Upload a photo — it never leaves your browser. Free SVG and PNG templates.";

export const HOME_LEAD =
  "Upload a photo, place the landmarks, and compare facial proportions to a golden ratio grid. Your photo never leaves the browser.";

// Bare-keyword definition sentence ("golden ratio face", no calculator suffix)
// placed directly under the hero lead so the main term is defined on the first screen.
export const HOME_DEFINITION =
  "A golden ratio face is one where the key distances between facial landmarks — face length to width, eye spacing, nose and chin proportions — sit near a ratio of 1:1.618. PhiRatio marks those points on your photo and reads every ratio for you.";

// Citable face-length blocks for the face shape guide, in citation order. strat-2026-12-18-1c029bbd
export const FACE_LENGTH_BLOCKS = [
  "Face length is hairline to chin.",
  "On this face shape guide, the face length you can verify is the midline vertical span from the hairline landmark to menton, the bottom of the chin, the hairline-to-menton window; divide that face length by face width (zygion to zygion) and compare it with this site's hairline-window design reference of 1.618 — a proportion, not a score.",
  "Worked example from the sample-face landmarks: hairline is at x 500, y 96 and menton (chin) is at x 500, y 774.4399999999999, so face length is 774.4399999999999 - 96 = 678.4399999999999; face width is zygion photo-left x 280 to zygion photo-right x 720, which is 440; face length / face width is 678.4399999999999 / 440, which is 1.542 at three decimals, the same display used for measurement differences.",
  "That face length splits oblong from oval among face shapes: oval keeps face length only moderately greater than cheek width, with the cheekbones widest and a soft jaw, while oblong is the longer face shape — face length clearly greater than that oval reading, with the forehead, cheekbones, and jaw about equal and the sides straight. The sample face length / face width of 1.542 sits under the 1.618 hairline-window reference; a greater hairline-to-chin face length with even widths, not a wider cheek span, is what moves the same photo from oval to oblong on this face shape guide.",
  "Check the same photo on this page's measure tool: use this page's measure tool on the photo to read face length and face width, compare to face shape, and not score.",
] as const;

export const FREE_LINE = "Free to use · No signup · Works offline";

export const DROP_LEAD_FINE = "Drop a photo here, choose a file, or try the sample.";

export const DROP_LEAD_TOUCH = "Choose a photo or use your camera.";

export const DROP_FORMATS =
  "JPG, PNG, WebP, and HEIC, up to 30MB. Face the camera at eye level for a cleaner reading.";

export const PRIVACY_NOTE =
  "Your photo is processed in your browser. It is not sent to a server. You can check this in your browser's Network panel.";

export const AGE_NOTE = "This tool is for people 18 or older.";

export const PHOTO_TIP =
  "For a cleaner reading, face the camera squarely at eye level and avoid a wide-angle selfie. Turning the head left or right can make the two sides look unequal.";
