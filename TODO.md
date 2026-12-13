# TODO List

Reanalyzed on 2026-12-11 against the referenced source files, `npm test`,
`npm run build -- --quiet`, and a fresh in-memory build for navigation and link checks.
Checked items record verified state; unchecked items are remaining defects or decisions.
Source-translation accuracy was reported reviewed by the owner, not independently
verified by this structural audit. Only this checklist was edited during reanalysis.
Verse-numbering choices are accepted and are not tracked as concerns here.
The one-off structural checks below are not yet part of `npm test`.

## Verified Corrections

- [x] All 1,189 chapter titles match their numeric filenames, including the corrected 1 Kings and 1 Chronicles titles.
- [x] [1 Kings 5](_input/books/11-kings-1/05.md) now contains anchors labeled `5:1` through `5:18`, rather than chapter 6 text.
- [x] All ten previously anchorless chapters now have named verse anchors: 1 Kings 5, Isaiah 41-42, and Micah 1-7. No chapter file is entirely missing named verse anchors.
- [x] Numeric anchor names match their displayed verse labels throughout the repository.
- [x] All 1,189 chapter files end with exactly one newline, displaying one empty final row in VS Code.
- [x] All 66 book indexes list their chapters in numeric filename order and display the matching chapter count.
- [x] `npm run build -- --quiet` passes: 1,472 HTML pages, including 66 books and 1,189 chapters. A fresh in-memory build confirms this count without including stale output files. Build success does not imply link validity; the initial reanalysis found 11 generated links with missing destinations or verse anchors (tracked below).

## Remaining Verse Anchor Defects

- [x] [Jonah 2](_input/books/32-jonah/02.md) now has a unique `name="2:2"` target. No numeric verse label is wrapped in an anchor without a named target.
- [x] Remove the stray visible `a>` text after `<a name="2:2">2:2</a>` in [Jonah 2](_input/books/32-jonah/02.md).
- [x] Fix the duplicate `name="13:1"` in [Deuteronomy 13](_input/books/05-deuteronomy/13.md). The parenthetical alternate label and the primary verse currently share a target; preserve the intended numbering while making the targets unambiguous.

## Chapter Navigation

- [x] Exclude book index pages from the chapter collection in [chapter-navigation.njk](_input/_includes/chapter-navigation.njk) via the new `onlyChapters` filter, applied before sorting. Genesis 1's previous link no longer points at its book index mislabeled as a chapter.
- [x] Numeric book titles such as "1 Samuel" no longer interrupt chapter order: `onlyChapters` removes the index page (whose title is not a chapter number) before [sortByChapter](.eleventy.js) ever runs on it.
- [x] Verified previous/next links across all 66 books against numeric chapter filename order with a one-off script (chapter titles, index excluded, form a clean `1..N` sequence per book with zero mismatches, down from the previously recorded 73).
- [x] First chapter's previous link now explicitly targets the book index, labeled with the book's own title (e.g. "← Genesis", "← 1 Samuel") rather than "Chapter <title>" - never labeled as a chapter.
- [x] Add regression checks using the existing Node.js test runner for first/last chapters, numeric book titles, and all five single-chapter books. The tests in [verseRefs.test.js](test/verseRefs.test.js) render the real navigation include with the configured filters and source book metadata; all four navigation cases pass.
- [ ] Restore narrow-screen chapter-navigation layout in [styles.css](_input/css/styles.css). The shared `nav.navigation ul` rule has `gap`, but no flex/grid display or `flex-wrap: wrap`; the previously recorded wrapping change is not present.

## Section Links

- [x] The two "Prohibition against Spiritists and Mediums" headings in [Leviticus 20](_input/books/03-leviticus/20.md) now have distinct suffixes and generate distinct IDs.
- [ ] Resolve the remaining duplicate heading ID in [Leviticus 20](_input/books/03-leviticus/20.md): "Exhortation to Holiness and Obedience" still occurs twice and produces `exhortation-to-holiness-and-obedience` twice.
- [ ] Make generated section IDs unique within each page in [addH2Ids](.eleventy.js), and make [chapter.njk](_input/_layouts/chapter.njk) use those same IDs for section links.
- [ ] Verify that every section-navigation link reaches its intended heading after fixing duplicate IDs. Current generated section links match heading IDs in document order, but two links in [Leviticus 20](_input/books/03-leviticus/20.md) share the same target and cannot distinguish the repeated headings.

## Topics And Metadata

- [x] Chose the human-readable reference format (`"<Book Title> <chapter>:<verse>"`, e.g. "2 Timothy 2:25") and rewrote [legend.txt](_input/legend.txt) to match it, dropping the old folder-path example. Topics now live as YAML-frontmatter Markdown files (e.g. [answer-with-gentleness.md](_input/topics/answer-with-gentleness.md)), not raw `.yaml` (11ty never rendered `.yaml` - see [books.js](_input/_data/books.js) and [verseRefs.js](lib/verseRefs.js)).
- [x] Verse range parsing (`start-end`, hyphen or en dash) and chapter-URL resolution are handled in [lib/verseRefs.js](lib/verseRefs.js), which resolves against the real chapter page object rather than constructing a URL string - so it's correct regardless of a book's chapter-filename zero-padding (Genesis `01.md` vs. Psalms `001.md`).
- [x] Implemented topic pages (`/topics/<slug>/`, `/topics/`) and bidirectional chapter/topic links: each topic page links out to every chapter/verse it touches ([topic.njk](_input/_layouts/topic.njk)), and every chapter shows a computed "Topics in this chapter" block linking back once per topic, without listing other chapters ([chapter-topics.njk](_input/_includes/chapter-topics.njk), the `chapterTopics` collection in [.eleventy.js](.eleventy.js)). Back-links are computed at build time, never hand-maintained on the chapter side.
- [x] Resolve the Genesis-only `bookInfo` metadata decision: the unused object was removed from [01-genesis.json](_input/books/01-genesis/01-genesis.json); no shared `bookInfo` schema is being introduced.

## Automated Validation And Documentation

- [x] Replace the failing placeholder test command in [package.json](package.json): `npm test` now runs `node --test`. Tests in [verseRefs.test.js](test/verseRefs.test.js) cover reference normalization, directed targets, synchronization, chapter topic membership, YAML global data, and chapter-navigation regression cases.
- [x] Extend the existing tests with automated content and navigation checks: [content.test.js](test/content.test.js) validates book/chapter structure, and [verseRefs.test.js](test/verseRefs.test.js) covers chapter-navigation edge cases. Duplicate-target and generated-link checks remain below.
- [x] Validate chapter filenames, titles, book metadata, expected chapter counts, and exactly one final newline per chapter file. Both tests in [content.test.js](test/content.test.js) pass across all 66 books and 1,189 chapters.
- [ ] Detect verse labels wrapped in anchors without a target, duplicate `id` and `name` targets, missing link destinations, and incorrect previous/next order. Do not require contiguous verse numbers or require every reference to match the enclosing chapter number.
- [ ] Add regression coverage for repeated headings. Numeric book titles, first/last chapters, and single-chapter books are now covered by the navigation tests.
- [x] Expand [readme.md](readme.md) with install/build commands, content organization, topic synchronization, and test/build validation commands; it links to [legend.txt](_input/legend.txt) for topic-reference formats.
- [ ] Document chapter anchor markup and the full chapter/book metadata schema in [readme.md](readme.md) or its linked content guide. Update the stale README snapshot of 1,365 pages and 17 unresolved references to the current audit counts below.
- [x] The obsolete `wrong-titles.md` file is no longer present; remove its old broken checklist link rather than treating it as a current defect report.
- [x] Rerun the build and one-off content/link checks. Initial reanalysis baseline: 0 chapter-navigation mismatches, 0 book-index count/order mismatches, 1 duplicated heading ID, 1 duplicated verse name, and 0 verse labels without named anchors. All chapter filenames/titles, expected book chapter counts, directory tags/order, and final newlines passed. The initial audit found 11 broken generated links: 9 missing verse-anchor destinations and 2 missing page destinations.
- [ ] Rerun these checks after fixes and persist them in the test suite. The initial audit across 212 topic files with `verses` data found 230 reference entries needing structural review: 212 failed reference resolution (including 8 empty references), and 18 resolved to a chapter but had a reversed range or missing start/end verse anchor. Counts include repeated entries and directed targets; they are not counts of unique reference strings. Refresh this baseline after the topic corrections.

## Broken Topic Content Links

- [x] Fix the related-topic link in [business-propriety.md](_input/topics/business-propriety.md) to the saved `/topics/dishonest-scales/`. The rendered link and destination are verified in a fresh in-memory build.
- [x] Fix the related-topic link in [faith-proof.md](_input/topics/faith-proof.md) to the saved `/topics/parable-good-seed/`, whose title is “Parable of the Good Seed.” The rendered link and destination are verified in a fresh in-memory build.

## Topic TODOs

### [adultery.md](_input/topics/adultery.md)

- [x] Replace `Proverbs 2`, `Proverbs 5`, and `Proverbs 7` with the full-chapter ranges `Proverbs 2:1–22`, `Proverbs 5:1–23`, and `Proverbs 7:1–27`. Source links and chapter memberships are synchronized; all three published verse links and chapter backlinks were verified.

### [advocate.md](_input/topics/advocate.md)

- [x] Replace `Ezekiel 14` with `Ezekiel 14:12–23`. Generated link fields, both endpoint anchors, and chapter membership are verified after synchronization.

### [altars-to-god.md](_input/topics/altars-to-god.md)

- [x] Replace `Ezra 3:16` with `Ezra 3:1–6`, covering “The Altar is Rebuilt.” Generated link fields, both endpoint anchors, and replacement chapter membership are verified after synchronization.

### [angels.md](_input/topics/angels.md)

- [x] Replace `Judges 13:31` with `Judges 13:21`. Generated link fields, the verse anchor, and replacement chapter membership are verified after synchronization.
- [x] Remove the invalid `Zechariah 12:18` entry and its `angels 12:18` chapter membership. Both removals are verified; the valid `Zechariah 12:8` reference and membership remain.
- [x] Replace both `Psalms 91` entries with `Psalms 91:11`, preserving their distinct notes. Both link fields and the deduplicated `angels 91:11` chapter membership are verified after synchronization.
- [x] Replace `Ezekiel 10:1–24` with `Ezekiel 10:1–22`. Generated link fields, both endpoint anchors, and replacement chapter membership are verified after synchronization.

### [faith-proof.md](_input/topics/faith-proof.md)

- [x] Replace the `Genesis` placeholders with `Genesis 4:4`, `Genesis 5:24`, `Genesis 6:22`, and `Genesis 15:6`. The Abraham note is attached to `Genesis 15:6`, the leftover placeholder is removed, and all generated link fields, verse anchors, and chapter memberships are verified after synchronization.

### [gods-ways-higher-than-our-ways.md](_input/topics/gods-ways-higher-than-our-ways.md)

- [x] Remove the invalid `Ezekiel 55:8–9` duplicate and keep the existing `Isaiah 55:8–9` entry. The retained note, generated link fields, verse anchors, and chapter membership are verified after synchronization.

### [healings.md](_input/topics/healings.md)

- [x] Correct `Luke 4:38–29` to `Luke 4:38–39`, leaving the note unchanged as requested. Generated link fields, both endpoint anchors, and replacement chapter membership are verified after synchronization.

### [heart-affects-perception-god.md](_input/topics/heart-affects-perception-god.md)

- [x] Remove the unidentified `Job (latter)` entry as approved. The removal and synchronization are verified; remaining references and notes are preserved.

### [holy-spirit.md](_input/topics/holy-spirit.md)

- [x] Correct `2 Corinthians 15:13` to `2 Corinthians 13:13`. Generated link fields, the verse anchor, and the `holy-spirit 13:13` chapter membership are verified after synchronization; the note is unchanged.

### [hygiene-matters.md](_input/topics/hygiene-matters.md)

- [x] Correct `Exodus 11:1–47` to `Leviticus 11:1–47`. Link fields, endpoint anchors, and chapter membership are verified; stale Exodus membership is removed.
- [x] Correct `Exodus 13:1–59` to `Leviticus 13:1–59`. Link fields, endpoint anchors, and chapter membership are verified; stale Exodus membership is removed.
- [x] Correct `Exodus 14:33–47` to `Leviticus 14:33–47`. Link fields, endpoint anchors, and chapter membership are verified; stale Exodus membership is removed.
- [x] Correct `Exodus 15:1–30` to `Leviticus 15:1–30`. Link fields, endpoint anchors, and chapter membership are verified; stale Exodus membership is removed.
- [x] Resolve the chapter-only `Leviticus 12`, `Leviticus 13`, `Leviticus 14`, and `Leviticus 15` placeholders: those separate entries were removed from the saved topic. Synchronization preserves the remaining references and notes.

### [ig-god-for-who-against-me.md](_input/topics/ig-god-for-who-against-me.md)

- [x] Correct the book title in `Psalms 35:3`, `Psalms 56:11`, and `Psalms 64:1–10`. Generated link fields, endpoint anchors, and chapter memberships are verified after synchronization.
- [x] Replace `Psalm 62` and `Psalm 118` with the full-chapter ranges `Psalms 62:1–12` and `Psalms 118:1–29`. Generated link fields, endpoint anchors, and chapter memberships are verified after synchronization.

### [jesus-physically-flawless.md](_input/topics/jesus-physically-flawless.md)

- [x] Correct `Psalm 16:10` to `Psalms 16:10`. Generated link fields, the verse anchor, and chapter membership are verified after synchronization.

### [jesus-references-old-testament.md](_input/topics/jesus-references-old-testament.md)

- [x] Add `Isaiah 29:13` as the target of `Matthew 15:8–9`. Source/target link fields, verse anchors, and both chapter memberships are verified after synchronization; the note is preserved.
- [x] Add `1 Samuel 21:1–6` as the target of `Luke 6:1–5`. Duplicate-entry/key cleanup, generated paths, endpoint anchors, and both chapter memberships are verified after synchronization.
- [x] Add `Leviticus 14:3` as the target of `Luke 17:11–19`. The restored entry, its note, generated link fields, endpoint anchors, and both chapter memberships are verified after synchronization.
- [x] Correct the targets to `Psalms 118:22–23` and `Psalms 110:1`. Generated target link fields, endpoint anchors, and chapter memberships are verified after synchronization.
- [x] Replace `Luke 19` and `John 2` with the saved ranges `Luke 19:45–48` and `John 2:12–22`. Existing Jeremiah targets are preserved; John also targets `Psalms 69:9`. The duplicate John entry and malformed YAML key are repaired. Generated fields, anchors, memberships, both rendered John target links, and chapter backlinks are verified.

### [justice-revenge.md](_input/topics/justice-revenge.md)

- [x] Replace `Deuteronomy 19` with `Deuteronomy 19:1–21`. Generated link fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Correct `Psalm 9:7–8` to `Psalms 9:7–8`. Link fields, endpoint anchors, and chapter membership are verified after synchronization.
- [x] Correct `Psalm 15:5` to `Psalms 15:5`. Link fields, the verse anchor, and chapter membership are verified after synchronization.
- [x] Correct `Psalm 35:28` to `Psalms 35:28`. Link fields, the verse anchor, and chapter membership are verified after synchronization.
- [x] Correct `Psalm 36:1–12` to `Psalms 36:1–12`. Link fields, endpoint anchors, and chapter membership are verified after synchronization.
- [x] Correct `Psalm 94:7` to `Psalms 94:7`. Link fields, the verse anchor, and chapter membership are verified after synchronization.
- [x] Correct `Psalm 97:6` to `Psalms 97:6`. Link fields, the verse anchor, and chapter membership are verified after synchronization.
- [x] Replace `Psalm 98` with `Psalms 98:1–9`. The meaningful note reads “God judges the earth fairly,” and the duplicate empty note is removed. Link fields, endpoint anchors, and chapter membership are verified after synchronization.
- [x] Correct `Psalm 99:4` to `Psalms 99:4`. Link fields, the verse anchor, and chapter membership are verified after synchronization.
- [x] Correct `Psalm 103:6` to `Psalms 103:6`. Link fields, the verse anchor, and chapter membership are verified after synchronization.
- [x] Correct `Psalm 106:3` to `Psalms 106:3`. Link fields, the verse anchor, and chapter membership are verified after synchronization.
- [x] Replace the `Joel` placeholder with the saved `Joel 1:1–20` reference. Generated link fields, endpoint anchors, and chapter membership are verified after synchronization.
- [x] Correct `Joel 4:1–3` to the saved `Joel 3:1–3`. This range and the saved `Joel 3:3` entry have verified link fields, endpoint anchors, and chapter memberships after synchronization.

### [kidnapping.md](_input/topics/kidnapping.md)

- [x] The original empty list item is no longer present. The three remaining entries all resolve and have existing range endpoint anchors; no missing-reference placeholder remains to correct.

### [land-real-estate-grants-purchases.md](_input/topics/land-real-estate-grants-purchases.md)

- [x] Resolve the Genesis, Leviticus, and Deuteronomy placeholders with the saved `Genesis 40:15`, `Leviticus 25:16`, `Leviticus 25:29`, `Deuteronomy 2:24`, `Deuteronomy 2:26–37`, and `Deuteronomy 3:2` references. Link fields, endpoint anchors, and chapter memberships are verified after synchronization; notes are preserved.
- [x] Replace both `Numbers 36` entries with `Numbers 36:1–13`, preserving their distinct notes. Link fields, endpoint anchors, and the deduplicated chapter membership are verified after synchronization.
- [x] Correct `Psalm 105:8–11` to `Psalms 105:8–11`. Link fields, endpoint anchors, and chapter membership are verified after synchronization.

### [law-medes-persians.md](_input/topics/law-medes-persians.md)

- [x] Remove the unidentified `Daniel 27` placeholder. Its removal and synchronization are verified; the existing Daniel 6:8, 6:12, and 6:15 entries, link fields, verse anchors, and chapter memberships remain intact.

### [leviathan.md](_input/topics/leviathan.md)

- [x] Replace `Job 41` with `Job 41:1–34`. The starting-verse fragment, endpoint anchors, and chapter membership are verified after synchronization.
- [x] Correct the references to `Psalms 74:14` and `Psalms 89:10`. Zero-padded paths, verse fragments, anchors, and chapter memberships are verified after synchronization.

### [love-god-all-your-heart-mind-neighbor-yourself.md](_input/topics/love-god-all-your-heart-mind-neighbor-yourself.md)

- [x] Correct `Psalm 15:1–5` to `Psalms 15:1–5`. Generated link fields, endpoint anchors, and chapter membership are verified after synchronization.

### [messianic-references.md](_input/topics/messianic-references.md)

- [x] Correct all 24 `Psalm` book titles to `Psalms`. Generated link fields, endpoint anchors, and memberships across 19 chapters are verified after synchronization; ranges and notes are preserved.
- [x] Replace `Isaiah 53` with `Isaiah 53:1–12`. Generated link fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Correct `Isaiah 57:!4` to the approved `Isaiah 57:14`. Generated fields, the verse anchor, and chapter membership are verified after synchronization.
- [x] Correct `Isaiah 56:37` to `Isaiah 56:3–7`. The regenerated `56:3` fragment, endpoint anchors, replacement chapter membership, and removal of stale `56:37` membership are verified after synchronization.
- [x] Correct `Zechariah 13:17` to the saved `Zechariah 13:7–9`. Both entries now have regenerated `13:7` fragments, verified endpoint anchors, and one deduplicated chapter membership; stale `13:17` membership is removed and the existing note is preserved.

### [miracles.md](_input/topics/miracles.md)

- [x] Supply `Exodus 14:21–31` for “Red Sea parts.” Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Supply `Exodus 16:4–15` for “Manna from heaven.” Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Supply `Joshua 3:14–17` for “Jordan River parts.” Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Supply the confirmed `Joshua 6:1–20` for “Jericho falls.” Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Supply `1 Kings 18:30–39` for “GOD consumes Elijah’s water-drenched offering.” Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Correct `Psalm 77:19` to `Psalms 77:19`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.
- [x] Correct `Mathew 4:23` to `Matthew 4:23`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.
- [x] Replace `Matthew 15` with three `Matthew 15:21–39` entries, separately noting the Canaanite woman’s daughter, the many healings, and the feeding of the four thousand. Generated fields, endpoint anchors, and one deduplicated chapter membership are verified after synchronization.
- [x] Correct `Acts 13:9–13:11` to `Acts 13:9–11`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization.
- [x] Replace `Acts 28:28–29` with separate `Acts 28:1–6` and `Acts 28:7–10` entries for Paul surviving the viper and the healings on Malta. Generated fields, endpoint anchors, and replacement chapter memberships are verified after synchronization; stale `28:28-29` membership is removed.

### [nineveh.md](_input/topics/nineveh.md)

- [x] Replace `Jonah` with one entry per chapter: `Jonah 1:1–17`, `2:1–10`, `3:1–10`, and `4:1–11`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; notes are preserved.
- [x] Replace `Nahum 3` with separate `Nahum 1:9–11`, `Nahum 2:1–13`, and `Nahum 3:1–19` entries. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; notes are preserved.

### [no-other-god.md](_input/topics/no-other-god.md)

- [x] Correct `Psalm 16:4`, `Psalm 81:9`, and `Psalm 115:4–8` to use `Psalms`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; notes are preserved.
- [x] Replace `Acts 17` with the selected `Acts 17:26–29`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.

### [not-sacrifice.md](_input/topics/not-sacrifice.md)

- [x] Replace `1 Samuel 5–6` with the saved `1 Samuel 6:1–21`, preserving the note “Philistines return the ark of the covenant.” Generated fields, endpoint anchors, and chapter membership are verified after synchronization; no stale chapter 5 membership remains.
- [x] Correct `Psalm 40:6`, `Psalm 50:9`, `Psalm 50:23`, `Psalm 51:16–17`, and `Psalm 69:30–31` to use `Psalms`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; notes are preserved.

### [notable-women.md](_input/topics/notable-women.md)

- [x] Replace `Judges 13` with the saved `Judges 13:1–25`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the existing note is preserved.
- [x] Replace `Ruth 1–4` with the selected `Ruth 1:1`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the existing note is preserved.
- [x] Replace `1 Samuel 25` with the saved `1 Samuel 25:2–44`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Replace `Esther 1–10` with the selected starting-verse link `Esther 1:1`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.
- [x] Correct `Psalm 68:11` to `Psalms 68:11`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.
- [x] Correct `2 Kings 4:8–47` to the approved `2 Kings 4:8–37`. Generated fields, endpoint anchors, and replacement chapter membership are verified after synchronization; stale `4:8-47` membership is removed and the note is preserved.

### [one-day-one-thousand-years-alike-god.md](_input/topics/one-day-one-thousand-years-alike-god.md)

- [x] Correct `Psalm 90:4` to `Psalms 90:4`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.

### [personal-responsibility.md](_input/topics/personal-responsibility.md)

- [x] Replace `Psalm 101` with the approved `Psalms 101:1–8`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Replace `Ezekiel 14` with the approved `Ezekiel 14:12–23`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.

### [poor-or-rich.md](_input/topics/poor-or-rich.md)

- [x] Correct `Psalm 9:18`, `Psalm 10:14`, `Psalm 41:1`, and `Psalm 146:9` to use `Psalms`. Generated fields, verse anchors, and chapter memberships are verified after synchronization; notes are preserved.
- [x] Resolve `Psalm 116` by the user’s removal of the entry. Its absence and lack of stale chapter membership are verified after synchronization; remaining notes are preserved.
- [x] Remove the introductory “Refer to” from `Amos 3:15` and `James 5:1–6`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; notes are preserved.
- [x] Replace `Joel 4:1–3` with separate approved `Amos 4:1–3` and `Joel 3:1–3` entries. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; the existing note is preserved for both.
- [x] Correct `Joel 6:1–7` to the approved `Amos 6:1–7`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.

### [potter-clay.md](_input/topics/potter-clay.md)

- [x] Resolve the whole-book placeholder `Habakkuk` by the user’s removal of the entry. Its absence and lack of stale chapter memberships are verified after synchronization; remaining notes are preserved.
- [x] Remove the introductory “Refer to” from `Zechariah 11:12–13`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.

### [prayer.md](_input/topics/prayer.md)

- [x] Correct all 12 `Psalm` references to use `Psalms`: `4:1`, `5:3`, `16:8–9`, `20:9`, `27:8`, `28:6`, `32:6`, `39:12`, `42:9`, `54:2`, `116:6`, and `141:2–6`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; notes are preserved.

### [pride-before-fall.md](_input/topics/pride-before-fall.md)

- [x] Correct `Psalm 30:6`, `Psalm 59:12`, and `Psalm 138:6` to use `Psalms`. Generated fields, verse anchors, and chapter memberships are verified after synchronization; notes are preserved.
- [x] Correct `Luke 18:9–4` to the approved `Luke 18:9–14`. Generated fields, endpoint anchors, and replacement chapter membership are verified after synchronization; stale `18:9-4` membership is removed and the note is preserved.

### [prophets-prophecy.md](_input/topics/prophets-prophecy.md)

- [x] Verify the existing `Deuteronomy 13:1-5` entries replacing `Deuteronomy 13`. Generated fields, endpoint anchors, and one deduplicated chapter membership are verified after synchronization; notes are preserved and the previously skipped duplicate `13:1` anchor is unchanged.
- [x] Replace `1 Samuel 28` with the selected `1 Samuel 28:5–15`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Resolve the chapter-only `2 Samuel 12` by the user’s removal of the entry. Its absence and preservation of the separate `2 Samuel 12:25` entry and chapter membership are verified after synchronization; remaining notes are preserved.
- [x] Replace `1 Kings 17` with the saved `1 Kings 17:1–24`, preserving the revised note “Elijah performs miracles for the widow God appointed to help him.” Generated fields, endpoint anchors, and chapter membership are verified after synchronization.
- [x] Correct `1 King 20:22` and `2 King 4:1` to use `1 Kings` and `2 Kings`. Generated fields, verse anchors, and chapter memberships are verified after synchronization; notes are preserved.
- [x] Correct `2 Chronicles 16:17` to the saved `2 Chronicles 16:7`. Generated fields, the verse anchor, and replacement chapter membership are verified after synchronization; stale `16:17` membership is removed and the note is preserved.
- [x] Correct `Psalm 74:9` and `Psalm 105:15` to use `Psalms`. Generated fields, verse anchors, and chapter memberships are verified after synchronization; notes are preserved.
- [x] Replace the whole-book placeholder `Jeremiah` with the approved `Jeremiah 11:18–23`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note and existing entries are preserved.

### [rapture.md](_input/topics/rapture.md)

- [x] Replace `2 Peter 3` with the saved `2 Peter 3:10`. The generated path is corrected to `61-peter-2/03`; the fragment, verse anchor, and chapter membership are verified after synchronization, with the note preserved.
- [x] Move `Refer to Day of The Lord Second Coming` out of the verse list into a body link to `/topics/day-of-the-lord-second-coming`, preserving the user’s link wording. Synchronization and a fresh 1,472-page build verify its removal, rendered destination, and existing reciprocal Rapture link.

### [repeated-emphasis-messages.md](_input/topics/repeated-emphasis-messages.md)

- [x] Replace the whole-book placeholder `Genesis` with the saved `Genesis 41:17–25`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Replace the whole-book placeholder `Daniel` with the approved `Daniel 5:25–28`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.

### [repentance-obedience-brings-blessing.md](_input/topics/repentance-obedience-brings-blessing.md)

- [x] Replace `Genesis 20` with the approved `Genesis 20:1–18`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Resolve `Deuteronomy 30` by the user’s removal of the entry. Its absence and lack of stale chapter membership are verified after synchronization; remaining notes are preserved.
- [x] Replace the six psalm placeholders with the approved `Psalms 1:1–6`, `81:1–16`, `91:1–16`, `92:1–15`, `87:1–7`, and `144:1–15`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; notes are preserved.
- [x] Remove the approved `Ezekiel 55:7` entry. Its absence is verified after synchronization; no chapter 55 exists to retain a backlink, and remaining notes are preserved.
- [x] Correct `Habukkuk 3:16-19` to `Habakkuk 3:16-19`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the range and note are preserved.

### [resident-foreigners.md](_input/topics/resident-foreigners.md)

- [x] Replace `Deuteronomy 14` with the approved `Deuteronomy 14:1–29`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Replace `Acts 10` with the approved `Acts 10:1–48`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
- [x] Correct `Psalm 119:19` to `Psalms 119:19`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.

### [resurrections.md](_input/topics/resurrections.md)

- [x] Supply separate `Matthew 9:18–26`, `Mark 5:21–43`, and `Luke 8:40–56` entries for “Jesus resurrects the temple official’s daughter.” Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; the note is preserved for all three accounts.

### [rights-servant.md](_input/topics/rights-servant.md)

- [x] Replace `Numbers 18` and `1 Corinthians 9` with the saved `Numbers 18:8–19` and `1 Corinthians 9:1–27`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; notes are preserved.

### [rock-water.md](_input/topics/rock-water.md)

- [x] Correct `Numbers 20:!7` to the saved `Numbers 20:10`. Generated fields, the verse anchor, and replacement chapter membership are verified after synchronization; stale memberships are removed and the existing note is preserved.

### [rules-for-kings.md](_input/topics/rules-for-kings.md)

- [x] Correct `Ecclesiates 2:9` to `Ecclesiastes 2:9`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.
- [x] Correct `Ezekiel 46:!6–18` to the approved `Ezekiel 46:16–18`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.

### [sabbath.md](_input/topics/sabbath.md)

- [x] Replace the whole-book placeholder `Genesis` with the saved `Genesis 2:1–3` for the seventh-day rest. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.

### [see-the-lord.md](_input/topics/see-the-lord.md)

- [x] Correct `Number 7:89` to `Numbers 7:89`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.
- [x] Correct `Psalm 27:4` to `Psalms 27:4`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.
- [x] Replace `Ezekiel 10:1–24` with `Ezekiel 10:1–22`. Generated link fields, both endpoint anchors, and replacement chapter membership are verified after synchronization.

### [sexual-stuff.md](_input/topics/sexual-stuff.md)

- [x] Replace the three Proverbs placeholders with the saved `Proverbs 5:1–23`, `6:23–35`, and `7:1–27`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; the revised notes are preserved.
- [x] Replace the whole-book placeholder `Song of Songs` with the selected starting-verse link `Song of Songs 1:1`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; existing specific references and notes are preserved.

### [shadow-of-things-to-come.md](_input/topics/shadow-of-things-to-come.md)

- [x] Split `Ezekiel 40:1–47:23` into the approved eight entries: `40:1–49`, `41:1–26`, `42:1–20`, `43:1–27`, `44:1–31`, `45:1–25`, `46:1–24`, and `47:1–23`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; each entry preserves the note “Ezekiel gets a vision of the temple.”

### [stars-constellations.md](_input/topics/stars-constellations.md)

- [x] Correct the eight `Psalm` references to use `Psalms`: `19:1–6`, `33:6`, `74:16`, `89:36–37`, `104:19`, `137:7–9`, `147:4`, and `148:3`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; verse numbers and notes are preserved.

### [spiritual-gifts.md](_input/topics/spiritual-gifts.md)

- [x] Replace `1 Corinthians 12` with the saved `1 Corinthians 12:1–31`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the revised note and existing duplicate references are preserved.

### [sin-of-sodom.md](_input/topics/sin-of-sodom.md)

- [x] Supply the saved `Lamentations 4:6` for “Sodom used a parallel to Israel’s ruin.” Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.
- [x] Replace `Ezekiel 14` with the approved `Ezekiel 14:1–23`. A duplicated range suffix is removed; generated fields, endpoint anchors, and chapter membership are verified after synchronization, with the note preserved.

### [sin-must-be-suppressed.md](_input/topics/sin-must-be-suppressed.md)

- [x] Supply the missing reference for the original empty list item. The saved `Genesis 4:7` is used; generated fields, the verse anchor, and chapter membership are verified after synchronization, with the note preserved.

### [surging-waves.md](_input/topics/surging-waves.md)

- [x] Correct `Psalm 93:4` to `Psalms 93:4`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note and resource entry are preserved.

### [strange-fire.md](_input/topics/strange-fire.md)

- [x] Replace `Malachi 1` with the saved `Malachi 1:10–14`. The generated path is corrected to `39-malachi/01`; the fragment, endpoint anchors, and chapter membership are verified after synchronization, with the note preserved.

### [steal-from-the-lord.md](_input/topics/steal-from-the-lord.md)

- [x] Replace `Joshua 7` with the saved `Joshua 7:1–26`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.

### [temples-of-the-lord.md](_input/topics/temples-of-the-lord.md)

- [x] Replace `2 Samuel 1–17` with the saved `2 Samuel 7:1–17`. The generated path is corrected to `10-samuel-2/07`; the fragment, endpoint anchors, and chapter membership are verified after synchronization, with the note preserved.

### [torn-curtain.md](_input/topics/torn-curtain.md)

- [x] Correct `Hebrew 9:1–9` to `Hebrews 9:1–9`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note and existing Job links are preserved.

### [urim-thummin-ephod.md](_input/topics/urim-thummin-ephod.md)

- [x] Correct `1 Samuel 28:27–28` to the saved `1 Samuel 28:6`, which explicitly mentions Urim. Generated fields, the verse anchor, and replacement chapter membership are verified after synchronization; stale membership is removed and the note is preserved.

### [vows-oaths.md](_input/topics/vows-oaths.md)

- [x] Correct `Psalm 61:8`, `Psalm 89:35`, `Psalm 95:11`, `Psalm 110:4`, `Psalm 116:14`, and `Psalm 132:2` to use `Psalms`. Generated fields, verse anchors, and chapter memberships are verified after synchronization; notes are preserved.

### [people-trapped-in-waterless-pits.md](_input/topics/people-trapped-in-waterless-pits.md)

- [x] Replace `Jeremiah` and `Joseph` with the saved `Jeremiah 38:1–6` and approved `Genesis 37:24`. Generated fields, endpoint anchors, and chapter memberships are verified after synchronization; empty notes are preserved.

### [wait-on-the-lord.md](_input/topics/wait-on-the-lord.md)

- [x] Review `1 Samuel 7:18–29`: the user removed the entry. Its absence and removal of the stale chapter membership are verified after synchronization.
- [x] Correct `Ecclesiates 7:14` to the saved, approved `Ecclesiastes 7:14`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.

### [what-is-humanity.md](_input/topics/what-is-humanity.md)

- [x] Correct `Psalm 8:4` to `Psalms 8:4`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.

### [wheat-and-tares.md](_input/topics/wheat-and-tares.md)

- [x] Correct `Psalm 26:9` to `Psalms 26:9`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.

### [will-of-god.md](_input/topics/will-of-god.md)

- [x] Correct `Psalm 123:2` to `Psalms 123:2`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.
- [x] Correct `Philippians 19–10` to the saved, approved `Philippians 1:9–10`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.

### [wisdom.md](_input/topics/wisdom.md)

- [x] Correct `Psalm 110:10`, `Psalm 119:9`, and `Psalm 136:5` to use `Psalms`. Generated fields and chapter memberships are verified after synchronization, as are the `119:9` and `136:5` anchors; verse numbers and notes are preserved. The missing `110:10` anchor is tracked below.
- [x] Review `Psalms 110:10` in [wisdom.md](_input/topics/wisdom.md): the user removed the entry. Its absence and removal of the stale chapter membership are verified after synchronization.
- [x] Replace `Proverbs 1`, `Proverbs 2`, and `Proverbs 4` with the saved, approved `Proverbs 1:1–33`, `2:1–22`, and `4:1–27`. The new `Proverbs 3:1–35` entry is also verified. A duplicated chapter 4 range suffix is repaired; generated fields, endpoint anchors, and chapter memberships are verified after synchronization, with revised notes preserved.
- [x] Correct `Ecclesiates 3:11` to the saved, approved `Ecclesiastes 3:11`. Generated fields, the verse anchor, and chapter membership are verified after synchronization; the note is preserved.

### [worship-god-only.md](_input/topics/worship-god-only.md)

- [x] Correct `Psalm 2:7–8` to `Psalms 2:7–8`. Generated fields, endpoint anchors, and chapter membership are verified after synchronization; the note is preserved.
