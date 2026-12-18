# Geistbuch

A static Bible-reading and topical-study site built with Eleventy. The home
page is titled Mountain Tablets. Content is Markdown with YAML front matter;
Nunjucks templates turn it into linked book, chapter, and topic pages.

## Requirements

- Node.js and npm. Eleventy 3 requires Node.js 18 or newer; use a currently
  supported Node.js LTS release. Build and development-server checks were run
  with Node.js 22.15.1 and npm 10.9.2.
- Git, if cloning the repository.

No database, API keys, or environment variables are required.

## Install

```sh
git clone https://github.com/isralduke/geistbuch.git
cd geistbuch
npm ci
```

Run commands from the repository root. `npm ci` installs the locked dependencies,
including the development dependencies needed to build the site.

## Run locally

```sh
npm run dev
```

Open <http://localhost:8080>. Eleventy watches source files and rebuilds when
they change. Stop the server with `Ctrl+C`. `npm start` runs the same command.
To choose a different port:

```sh
npm run dev -- --port=8097
```

## Build

```sh
npm run build
```

Eleventy reads [_input/](./_input/) and writes the generated site to
[_output/](./_output/). Publish that directory with a static web server.
The templates use root-relative links, so serve it at the domain root unless
you first adapt the URL handling for subdirectory hosting.

## Content and maintenance

- [Book content](./_input/books/) is organized into numbered book folders,
  each containing a book index, directory-level JSON metadata, and numbered
  chapter Markdown files. Book titles come from each book's `index.md`; chapters
  inherit a book tag from directory data, and computed `chapterBook` data supplies
  the title and folder to templates. Do not repeat the book title in chapter
  `parent` fields. Verse references still match books by title, so renaming a book
  also requires updating references that use its old title.
  Chapter topic links use computed `chapterTopicsByUrl` data, derived from topic
  references and the shared `books` metadata after collections are available.
  The lookup is shared across pages within a build and refreshed on rebuilds;
  it is not registered as an Eleventy collection.
- [Topics](./_input/topics/) contain a title, verse references, optional notes,
  and optional longform Markdown. Edit `ref` and `note`; the other link fields
  are generated.
- [Drafts](./_drafts/) hold unfinished content outside Eleventy's input directory.
  They are not built or included in topic synchronization. When ready, move a
  topic into [_input/topics/](./_input/topics/) and run `npm run topics:sync-links`.
- [Templates](./_input/_layouts/) and [navigation includes](./_input/_includes/)
  render the pages. [CSS](./_input/css/styles.css) is copied into the output.
- [Global data](./_input/_data/) supports JavaScript, JSON, YAML (`.yaml`), and
  YAML (`.yml`) files. YAML data is available under its filename, for example
  `{{ topics_info.section_title }}` for `topics_info.yaml`. Invalid YAML fails
  the build.
- [The canonical source schema and content guide](./_input/legend.txt) defines
  required/optional fields, supported shapes, and authored versus generated data.
  [The architecture report](./architecture-report.md) explains
  how the information architecture follows the data model.

After adding, formatting, or editing topic references, run the full source
metadata synchronization:

```sh
npm run topics:sync-links
```

This command **modifies source files**: it regenerates topic-entry `file` and
`fragment` fields and chapter `topics` lists. It preserves content bodies.
Generating only per-topic link fields does not update chapter `topics` lists;
a build does not update them either. Review synchronization changes before
committing. The published site computes its links independently during every
build, so local previews do not depend on these stored fields.

To check for pending synchronization without editing any files:

```sh
npm run topics:check-links
# Equivalent: npm run topics:sync-links -- --check
```

The check recomputes metadata using the sync logic, lists files with stale
`file`, `fragment`, or chapter `topics` values, and exits nonzero if any need
updates or cannot be processed. Formatting-only differences do not fail the check.
Run `npm run topics:sync-links`
to fix pending updates. Unresolved editorial references remain warnings.
`npm run build` automatically runs this check first and stops if it fails.
`npm start` and `npm run dev` remain unchanged: local previews do not require
current source metadata, and this check is not a development-server watcher.

Closing front matter delimiters may appear at end-of-file without a trailing
newline. Files that cannot be processed are reported as errors and cause a
nonzero exit status, not an "already up to date" result. If any topic fails,
chapter backlinks are left untouched to avoid writing an incomplete index.
Unresolved editorial verse references remain warnings.

## Validation and known limitations

```sh
npm run validate:source
npm test
npm run build -- --quiet
```

`npm run validate:source` is read-only. It checks content frontmatter and directory
metadata against the [canonical schema](./_input/legend.txt), including UUID
uniqueness, resource references, allowed fields, value types, and generated-field
structure. Errors identify the source file and field. It does not check whether
generated metadata is current, resolve editorial verse placeholders, or fetch
external URLs. No content is rewritten.

`npm test` runs focused tests for topic reference normalization, directed targets,
source synchronization, chapter topic membership, and chapter navigation
(first/last chapters, numeric book titles, and single-chapter books). The build check is not a
complete content or link validator.

It also checks book metadata, expected chapter counts, chapter filenames/titles,
and exactly one final newline per chapter file.

The analyzed snapshot builds 1,365 HTML pages. It reports 17 unresolved topic
reference entries, including chapter-only placeholders and nonexistent chapters.
These render as plain text and do not produce chapter back-links. Successful
reference resolution also does not verify that a verse anchor exists in the
chapter body. See [the report](./architecture-report.md) for details.
