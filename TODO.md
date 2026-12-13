# TODO

Reanalyzed on 2026-12-12. Scope: data structure, information architecture, and
Eleventy. Unchecked items are open defects or decisions. The previous content of
this file is in git history.

Checks run: `npm test` (15 passing), `npx eleventy --dryrun` (no build errors),
and read-only scans of books, chapters, topics, and references. The sync script
was run only on a temporary copy.

## Data structure

- [x] **Standardize `thought-life.md`.** Preserved its UUID, added a title,
  and moved its references and notes into grouped `verses` front matter.
  References use the canonical book title, Psalms.
  Evidence: [thought-life.md](_input/topics/thought-life.md).

- [ ] **Resource pages publish as empty files.** [it-pays-to-be-generous.md](_input/resources/it-pays-to-be-generous.md)
  and [dont-call-it-the-old-testament.md](_input/resources/dont-call-it-the-old-testament.md)
  have no layout, no directory data, and no body. Their output
  (`_output/resources/*/index.html`) is 0 bytes. No navigation links to them.
  Add a layout and a rendered view, or remove them.

- [ ] **`resources:` in topics has two shapes and no consumer.** Four topics use
  it: [cheerful-givers.md](_input/topics/cheerful-givers.md) and
  [jesus-references-old-testament.md](_input/topics/jesus-references-old-testament.md)
  link by `uuid` only, while
  [debt-indentured-servitude-slavery.md](_input/topics/debt-indentured-servitude-slavery.md)
  and [surging-waves.md](_input/topics/surging-waves.md) inline `title`/`source`.
  No layout or script reads `resources`. Pick one schema and render it, or drop it.

- [ ] **Unused placeholder metadata on every chapter.** All 1,189 chapters carry
  `other: x`, and all 1,255 book and chapter documents carry `uuid`. Nothing in
  `_input/_layouts`, `_input/_includes`, `.eleventy.js`, `lib/`, or `scripts/`
  reads either field. Remove them or give them a defined purpose.
  Example: [Deuteronomy 08](_input/books/05-deuteronomy/08.md).

- [ ] **Book identity is duplicated in chapters.** Every chapter repeats its
  book title in `parent`, and `title` is a zero-padded string (for example `08`).
  The build parses it with `parseInt`, so it works. Renaming a book title means
  editing about 1,189 files, and reference resolution also joins on that title
  ([verseRefs.js](lib/verseRefs.js)). Decide whether `parent` should come from
  book data, and document the title as a join key.

- [ ] **Verse anchors are unvalidated inline `<a name>` tags.** Verses are
  `<a name="8:2">` in chapter bodies, not `id` attributes, and there are no
  verse records. The resolver checks only the start verse of each reference
  (4,540 entries, all currently present). Range ends and anchor uniqueness are
  not checked. Add a build or test check, and standardize on `id`.

- [ ] **Topic `verses:` supports three shapes, but the corpus uses one.** The
  resolver accepts mapping, group-array, and flat-array forms
  ([verseRefs.js](lib/verseRefs.js) `classifyVerses`). All 212 topics with `verses:`
  are group arrays. Either document the single supported shape or keep the
  others and test them.

- [ ] **No documented or validated source schema.** Required keys, allowed
  shapes, and the authored-versus-generated split (`file`, `fragment`, and chapter
  `topics:`) exist only in code and conventions. Write the schema down and add
  a validation step.

## Sync and generated data

- [ ] **Sync reports success while skipping a file.**
  [keep-god-in-your-thinking.md](_input/topics/keep-god-in-your-thinking.md)
  ends with `---` and no trailing newline. The regex in
  [sync-topic-source-links.js](scripts/sync-topic-source-links.js) (`splitFrontmatter`,
  line 67) needs `\n` after the closing delimiter, so the file is skipped with a
  warning. The script still prints "All topic/chapter links already up to date" and
  exits 0. Make the splitter accept end-of-file, and make skips fail the run.

- [ ] **Sync has no read-only check mode.** The script always writes. Drift can
  only be found by running it, which edits files. Add a `--check` flag that exits
  nonzero when generated `file`, `fragment`, or chapter `topics:` values are stale.
  A copy-based run found zero drift across the rest of the corpus.

- [ ] **`architecture-report.md` is out of date.** It lists 108 topic documents,
  2,175 reference entries, 17 unresolved references, 1,365 pages, and a Genesis
  `bookInfo` block. Current data has 213 topic pages, 4,540 reference entries
  (all resolving), 1,189 chapters, and no `bookInfo`. Update the figures or mark
  the report as a dated snapshot.

## Information architecture

- [ ] **Book-index identity is defined three ways.** The build treats a book index
  as `layout === 'book.njk'` ([.eleventy.js](.eleventy.js) `onlyChapters`,
  `findBookIndex`, and `resolveVerseRef`), while [home.njk](_input/_layouts/home.njk)
  matches `inputPath` containing `/books/` and `index.md`. An index with the wrong
  layout would appear on the home page but be counted as a chapter elsewhere.
  Use one rule, such as a data flag, and reuse it everywhere.

- [ ] **Chapter count and navigation rely on that same rule.**
  [book.njk](_input/_layouts/book.njk) shows `{{ chapters.length - 1 }} Chapters`,
  which assumes the index is present and filtered. Compute the count from the
  filtered list.

- [ ] **Testament boundary is hard-coded.** [home.njk](_input/_layouts/home.njk)
  uses `order <= 39` and `order >= 40`. Define the boundary once, in data, if
  book ordering changes.

- [ ] **Topic pages have no path back to a topics section.** Breadcrumbs skip
  topics ([breadcrumbs.njk](_input/_includes/breadcrumbs.njk)). The only way back is
  the "All topics" link at the bottom of [topic.njk](_input/_layouts/topic.njk).
  Decide whether topics need breadcrumbs.

- [ ] **Breadcrumbs parse the URL to find the book.**
  [breadcrumbs.njk](_input/_includes/breadcrumbs.njk) takes `page.url | split('/')`
  and reads index 2. Any permalink change breaks it. Use the book's data instead.

- [x] **Orphaned draft outside the Eleventy input.**
  [good-kings-bad-kings.md](_drafts/good-kings-bad-kings.md) is at the repo root,
  outside `dir.input` (`_input`), so it is never built. Its list format (`1. David :: ...`)
  also differs from topic files. Move it into `_input` with a front matter block,
  or keep it as an archive.

## Eleventy

- [ ] **`chapterTopics` is a plain object, not an array.**
  [.eleventy.js](.eleventy.js) `addCollection("chapterTopics")` returns a keyed object,
  and [chapter-topics.njk](_input/_includes/chapter-topics.njk) reads
  `collections.chapterTopics[page.url]`. This works today, but it breaks Eleventy's
  collection contract. It also calls `getBooks()` again instead of using the global
  `books` data. Move it to computed global data, such as a `_data` file, and reuse
  `books`.

- [ ] **`sortByChapter` sorts a shared collection in place.**
  [.eleventy.js](.eleventy.js) calls `collection.sort(...)`, and that array is the
  same `collections[tag]` used by [book.njk](_input/_layouts/book.njk) and
  [chapter-navigation.njk](_input/_includes/chapter-navigation.njk). Sort a copy
  instead. The numeric sort is consistent today, so this is a latent risk.

- [ ] **Previous/next links can point to the first chapter.**
  [chapter-navigation.njk](_input/_includes/chapter-navigation.njk) uses
  `findIndex`, which returns `-1` for a page missing from the collection. The
  next-chapter condition then picks `bookChapters[0]`. Guard against `currentIndex < 0`.

- [ ] **Tag derivation differs between templates.** [book.njk](_input/_layouts/book.njk)
  uses `tags | first | lower`, while
  [chapter-navigation.njk](_input/_includes/chapter-navigation.njk) uses `tags[0]`.
  Folder tags are lowercase, so both work, but they should match.

- [ ] **Heading slugs are computed in two places.** The `slugify` filter (used by
  [chapter.njk](_input/_layouts/chapter.njk) for section links) and the inline
  `addH2Ids` function in [.eleventy.js](.eleventy.js) both build slugs. They agree
  today: no chapter has an explicit `id=` on an `<h2>`, and no duplicate H2 text was
  found. An explicit `id` would break section links. Use one slug function.

- [ ] **Reference resolution logic is duplicated.** `resolveVerseRef` and
  `resolveVerseRefToFile` in [verseRefs.js](lib/verseRefs.js) each implement book
  title matching. Share the matcher.

- [ ] **Unused site data.** `site.title` and `description` in
  [site.yaml](_input/_data/site.yaml) are not read by any template. The page title
  comes from [index.md](_input/index.md). `group_titles`, `section_title`, and
  `section_message` are used. Remove the unused keys or use them.

## Verified as correct (no action)

- All 66 books: folder prefix equals `order`, directory-data `tags` match the folder
  tag, and chapter files are contiguous.
- All 1,189 chapter `title` values match their file numbers, and every `parent`
  matches its book title.
- All 4,540 topic reference entries (including targets) resolve to an existing
  chapter, and each start verse has an anchor.
- No duplicate book titles, topic titles, book orders, or UUIDs.
- Generated sync fields are current (`file`, `fragment`, chapter `topics:`) for
  every file the script processes.
