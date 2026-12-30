/**
 * Per-device display choices kept as attributes on <html>, styled in globals.css.
 * The root layout sets them before paint from the same list.
 */
export const LOOKS = [
  { id: "warm", name: "Warm", hint: "Soft cards, serif titles" },
  { id: "calm", name: "Calm", hint: "No boxes, quiet, roomy" },
  { id: "bold", name: "Bold", hint: "Big type, colour per person" },
  { id: "compact", name: "Compact", hint: "More on one screen" },
] as const

/** Wall display only; `--kiosk-scale` in globals.css. */
export const TEXT_SIZES = [
  { id: "normal", name: "Normal" },
  { id: "large", name: "Large" },
  { id: "largest", name: "Largest" },
] as const

export const DISPLAY_PREFS = {
  look: { key: "skylight:settings:look", attr: "data-look", ids: LOOKS.map((l) => l.id) },
  text: { key: "skylight:settings:text-size", attr: "data-text", ids: TEXT_SIZES.map((t) => t.id) },
}

/** Inline script for the root layout: apply the saved choices before the first paint. */
export const displayPrefsScript = `(function(){try{${JSON.stringify(Object.values(DISPLAY_PREFS))}.forEach(function(p){var v=localStorage.getItem(p.key);document.documentElement.setAttribute(p.attr,p.ids.indexOf(v)>-1?v:p.ids[0])})}catch(e){}})()`
