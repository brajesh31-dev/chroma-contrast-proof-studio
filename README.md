# Chroma Contrast Proof Studio

Original fictional typography portfolio and functional native color/type proof. Real opaque sRGB text contrast, measured full precision against selected WCAG thresholds. Educational only, not certification.

![Original type color proof](site/art/cover.svg)

## Contents
- [Four specimens](#four-specimens)
- [Run and test](#run-and-test)
- [Color model](#color-model)
- [Typography and thresholds](#typography-and-thresholds)
- [Actual controls and preview](#actual-controls-and-preview)
- [Verification](#verification)
- [Provenance and scope](#provenance-and-scope)

## Four specimens

Six canonical routes plus custom 404, four original graphic illustration plates. Archive links load actual native color and type presets.

| Proof | FG | BG | Size | Weight |
|---|---|---|---:|---:|
| Ink | #000000 | #ffffff | 16 | 400 |
| Threshold | #007eb7 | #ffffff | 16 | 400 |
| Large | #0099ff | #ffffff | 24 | 400 |
| Bold | #777777 | #ffffff | 19 | 700 |

The bench supports arbitrary opaque six-digit sRGB input colors and a fixed 14–32 CSS px range, 400 or 700 weight. Unlike a static palette contrast matrix, the applied preview actually changes text size and weight, and the selected thresholds change with it.

## Run and test

Runtime is dependency-free. Serve site/ via HTTP; use the fixture's project-subpath server for browser testing.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

## Color model

For each 8-bit channel, normalize v=byte/255. Decode to linear-light component as v/12.92 when v≤0.04045, otherwise ((v+0.055)/1.055)^2.4. Relative luminance is .2126R+.7152G+.0722B. Contrast is (lighter+.05)/(darker+.05). Black/white ratio21, same color1, symmetric in order. No alpha, gradients, wide-gamut or device profile conversion.

## Typography and thresholds

Large-text example is at least 24 CSS pixels regular or at least 14pt bold, equivalent to 18⅔ CSS pixels (with integer-size control, 19 and above). Other examples are normal text. SC1.4.3 minimum threshold is 4.5 normal / 3 large; SC1.4.6 enhanced threshold is 7 normal / 4.5 large. The configured 400/700 weights and simple size rule are illustrative for this specimen, not a universal font judgment.

Compare using the unrounded ratio; displayed text uses two decimals only. Known boundary traps on white: #007eb7 yields ~4.4986 (display 4.50, below AA normal), #0099ff ~2.99979 (display 3.00, below AA large), #00636c ~6.9970 (display 7.00, below AAA normal). #777777 yields ~4.478 and is below normal AA yet meets large AA. Typography changes thresholds, not color luminance.

## Actual controls and preview

Two labeled native color inputs, native range size, select weight, swap draft colors, Apply, Undo, Reset. Draft values do not change the applied text until Apply. Render sets actual CSS foreground/background/font size/weight and native SVG color swatches. Ratio marker and two threshold ticks use x=20+(ratio−1)*360/20 on a 1–21 axis. Full-precision pass/below text receipts remain outside the intentionally low-contrast specimen so the example does not hide its own state.

```mermaid
flowchart LR
  D[Native color and type draft] --> A[Apply]
  A --> L[sRGB linear luminance]
  L --> C[Full precision contrast]
  A --> T[Actual CSS specimen]
  C --> R[Threshold and SVG receipts]
```

Undo restores previous applied values; Reset restores Ink and clears history. Archive preset initializes the applied state. No forms, storage, account or external submission.

## Verification

- Independent reference channel calculation via integer byte extraction and equivalent byte-form transfer function, 256 grayscale luminance monotonic checks, 196 palette pairs with symmetry/ratio and 7,448 type threshold combinations.
- Known black/white, same color, three rounded-up threshold traps, bold size boundary and axis endpoints.
- Eight actual Chromium journeys at 320/390/768/1280 widths and both motion settings; actual color input types/labels, native fill and size keyboard, touch Apply, draft/applied, compute actual CSS and SVG swatches/ticks/marker geometry, precise receipt/threshold change, swap, same color, Undo/Reset, archive, all pages/artwork, strict no overflow/404/page errors.
- Pinned Pages deployment after model/browser tests; independent CodeQL full JS extraction.

## Provenance and scope

Independent original code, vector artwork and fictional text. Primary W3C WCAG 2.2 contrast understanding documents and WHATWG color input state conceptual reference. Public Framer Kerning listing broad editorial hierarchy only, no source, assets, typography files or specific layout copied. Not WCAG certification, real print/color management or comprehensive accessibility assessment; actual page context, font characteristics, opacity, other success criteria and users' needs require further review. No personal data, payment or external submissions. See [NOTICE](NOTICE.md), [SECURITY](SECURITY.md), [CONTRIBUTING](CONTRIBUTING.md).

## Verified deployment checkpoint — 29 December 2026

Exact source [f1410ef77](https://github.com/brajesh31-dev/chroma-contrast-proof-studio/commit/f1410ef77adbc74f2058385e13d3f098d0c2b518) passed [Pages](https://github.com/brajesh31-dev/chroma-contrast-proof-studio/actions/runs/52619753623) with two Node suites, all eight hosted Chromium journeys and deployment. Both [CodeQL jobs](https://github.com/brajesh31-dev/chroma-contrast-proof-studio/actions/runs/52619753620) passed; logs confirm four of four JavaScript files and two of two Actions workflows scanned. All four vulnerability, malware, code and secret scanning alert lists showed zero open at inspection. Neither scan status nor an educational contrast calculation constitutes a security or accessibility certification.

Independent checks on the published model passed 195,481 assertions across 256 grayscale levels, 633 foreground/background pairs and 24,054 typography states. They include the exact threshold traps: #007eb7 vs white yields 4.498597… displayed 4.50 but below normal AA; #0099ff yields 2.999788… displayed 3.00 but below large AA; #00636c yields 6.997019… displayed 7.00 but below normal AAA. The live bench confirmed changing draft foreground to #007eb7 left applied black/white 21.00, then Apply rendered actual rgb(0,126,183), ratio display 4.50, below 4.5, marker x82.97476 vs threshold x83. Changing actual size with native keyboard to 24px retained the same ratio but moved AA threshold to 3/x56, which it met; AAA 4.5 remained below. #0099ff at 24px displayed 3.00 but failed AA and marker x55.996196. #777777 at 19px weight700 displayed 4.48 and met large-text AA; color Swap preserved the ratio, Undo/Reset returned black/white 16px/400, ratio21 and disabled Undo. These receipts describe only opaque sRGB text contrast at the selected type parameters, not page-wide WCAG conformance.
