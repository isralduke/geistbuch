# Design

Elyx designs for the Geistbuch / Mountain Tablets site. The Elyx project root is
the repository root (`elyx.json`), so bare imports resolve from there, for
example `import "design/tokens/colors.elyx" as colors`.

- `tokens/` – colours, lengths, numbers and strings
- `components/` – small reusable parts: links, breadcrumbs, list rows
- `blocks/` – larger sections built from components
- `screens/` – one file per page layout
- `images/`, `icons/` – images and SVG icons used by the designs
- `fonts/` – font files used by the designs

The site itself is built by Eleventy from `_input/`; these files don't affect the build.
