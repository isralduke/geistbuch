# TODO

Reanalyzed on 2026-12-12. Scope: data structure, information architecture, and
Eleventy. Unchecked items are open defects or decisions. The previous content of
this file is in git history.

Checks run: `npm test` (15 passing), `npx eleventy --dryrun` (no build errors),
and read-only scans of books, chapters, topics, and references. The sync script
was run only on a temporary copy.

## Data structure

- [x] **Topic `verses:` uses one grouping format.** The resolver and sync script
  accept only ordered lists of named groups, as documented in
  [_input/legend.txt](_input/legend.txt). All 213 topics with `verses:` already
  use this format. Optional targets, notes, bare-reference shorthand, custom
  groups, and empty groups remain supported; invalid grouping formats are
  rejected explicitly and covered by tests.

- [x] **Canonical source schema documented and validated.**
  [_input/legend.txt](_input/legend.txt) defines required/optional fields,
  allowed shapes, source-type differences, and authored versus generated data.
  `npm run validate:source` checks the corpus read-only, including UUID
  uniqueness and resource references; `npm test` also exercises rejection cases.
  Pending synchronization is checked separately by `npm run topics:check-links`.

## Sync and generated data

- [x] **Sync has a read-only check mode.** `npm run topics:check-links` runs the
  sync script with `--check`, reports pending topic/chapter metadata updates, and
  exits nonzero for drift or processing errors without writing. It runs before
  `npm run build`; local development startup remains unchanged.

## Information architecture

- [x] **Topic pages link back to the topics section.**
  [Breadcrumbs](_input/_includes/breadcrumbs.njk) include Home > Topics > current
  topic; the bottom "All topics" link remains. Book indexes and chapters also
  share a [chapter picker](_input/_includes/chapter-picker.njk) linking to the
  book index and every chapter, with the current page identified.

## Eleventy

- [x] **Chapter-topic lookup moved to computed data.**
  [_input/_data/eleventyComputed.js](_input/_data/eleventyComputed.js) exposes
  `chapterTopicsByUrl`, reusing global `books` and populated collections.
  [lib/chapterTopics.js](lib/chapterTopics.js) shares one lookup per build and
  refreshes it for rebuilds; the template no longer reads a non-array collection.
  Topic ordering, duplicate prevention, directed targets, and unresolved-reference
  warnings are preserved.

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
