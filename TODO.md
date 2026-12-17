# TODO

Reanalyzed on 2026-12-12. Scope: data structure, information architecture, and
Eleventy. Unchecked items are open defects or decisions. The previous content of
this file is in git history.

Checks run: `npm test` (15 passing), `npx eleventy --dryrun` (no build errors),
and read-only scans of books, chapters, topics, and references. The sync script
was run only on a temporary copy.

## Data structure

- [ ] **Topic resources have no consumer.** All topic `resources:` entries now
  reference records in [_input/resources/](_input/resources/) by UUID, including
  [debt-indentured-servitude-slavery.md](_input/topics/debt-indentured-servitude-slavery.md).
  No layout or script reads `resources`; resource rendering remains unimplemented.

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

- [ ] **Sync has no read-only check mode.** The script always writes. Drift can
  only be found by running it, which edits files. Add a `--check` flag that exits
  nonzero when generated `file`, `fragment`, or chapter `topics:` values are stale.
  A copy-based run found zero drift across the rest of the corpus.

## Information architecture

- [ ] **Topic pages have no path back to a topics section.** Breadcrumbs skip
  topics ([breadcrumbs.njk](_input/_includes/breadcrumbs.njk)). The only way back is
  the "All topics" link at the bottom of [topic.njk](_input/_layouts/topic.njk).
  Decide whether topics need breadcrumbs.

## Eleventy

- [ ] **`chapterTopics` is a plain object, not an array.**
  [.eleventy.js](.eleventy.js) `addCollection("chapterTopics")` returns a keyed object,
  and [chapter-topics.njk](_input/_includes/chapter-topics.njk) reads
  `collections.chapterTopics[page.url]`. This works today, but it breaks Eleventy's
  collection contract. It also calls `getBooks()` again instead of using the global
  `books` data. Move it to computed global data, such as a `_data` file, and reuse
  `books`.

## Verified as correct (no action)

- All 66 books: folder prefix equals `order`, directory-data `tags` match the folder
  tag, and chapter files are contiguous.
- All 1,189 chapter `title` values match their file numbers; chapter book identity
  comes from inherited tags and shared book data.
- All 4,540 topic reference entries (including targets) resolve to an existing
  chapter, and each start verse has an anchor.
- No duplicate book titles, topic titles, book orders, or UUIDs.
- Generated sync fields are current (`file`, `fragment`, chapter `topics:`) for
  every file the script processes.
