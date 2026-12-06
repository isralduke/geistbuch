# TODO List

Reanalyzed on 2026-10-02 after the content, anchor, and file-ending corrections. Checked items
record automated verification; unchecked items are remaining defects or decisions.
Source-translation accuracy was reported reviewed by the owner, not independently
verified by this structural audit. Only this checklist was edited during reanalysis.
Verse-numbering choices are accepted and are not tracked as concerns here.

## Verified Corrections

- [x] All 1,189 chapter titles match their numeric filenames, including the corrected 1 Kings and 1 Chronicles titles.
- [x] [1 Kings 5](_input/books/11-kings-1/05.md) now contains anchors labeled `5:1` through `5:18`, rather than chapter 6 text.
- [x] All ten previously anchorless chapters now have named verse anchors: 1 Kings 5, Isaiah 41-42, and Micah 1-7. No chapter file is entirely missing named verse anchors.
- [x] Numeric anchor names match their displayed verse labels throughout the repository.
- [x] All 1,189 chapter files end with exactly one newline, displaying one empty final row in VS Code.
- [x] All 66 book indexes list their chapters in numeric filename order and display the matching chapter count.
- [x] `npm run build -- --quiet` passes: 1,256 HTML pages across 66 books and 1,189 chapters. Generated root-relative links and fragment links have existing destinations.

## Remaining Verse Anchor Defects

- [ ] Fix [Jonah 2](_input/books/32-jonah/02.md): verse 2 is still `<a>2:2</a> a>`, with no `name` attribute and stray visible `a>` text. Verify a unique `name="2:2"` target and remove the stray markup.
- [ ] Fix the duplicate `name="13:1"` in [Deuteronomy 13](_input/books/05-deuteronomy/13.md). The parenthetical alternate label and the primary verse currently share a target; preserve the intended numbering while making the targets unambiguous.

## Chapter Navigation

- [x] Exclude book index pages from the chapter collection in [chapter-navigation.njk](_input/_includes/chapter-navigation.njk) via the new `onlyChapters` filter, applied before sorting. Genesis 1's previous link no longer points at its book index mislabeled as a chapter.
- [x] Numeric book titles such as "1 Samuel" no longer interrupt chapter order: `onlyChapters` removes the index page (whose title is not a chapter number) before [sortByChapter](.eleventy.js) ever runs on it.
- [x] Verified previous/next links across all 66 books against numeric chapter filename order with a one-off script (chapter titles, index excluded, form a clean `1..N` sequence per book with zero mismatches, down from the previously recorded 73).
- [x] First chapter's previous link now explicitly targets the book index, labeled with the book's own title (e.g. "← Genesis", "← 1 Samuel") rather than "Chapter <title>" - never labeled as a chapter.
- [ ] Add *automated* regression checks (no test framework exists yet - see "Automated Validation And Documentation" below) for first/last chapters and single-chapter books. Manually verified for this pass: Genesis 1 (first), Genesis 50 (last), Philemon 1 (single-chapter, index-only previous, no next), 1 Samuel 1 (numeric title). [book.njk](_input/_layouts/book.njk) was not touched and its counts/ordering are unaffected.
- [x] Added `gap` and `flex-wrap: wrap` to the shared `nav.navigation ul` rule in [styles.css](_input/css/styles.css), covering `.chapter-navigation` on narrow screens.

## Section Links

- [x] The two "Prohibition against Spiritists and Mediums" headings in [Leviticus 20](_input/books/03-leviticus/20.md) now have distinct suffixes and generate distinct IDs.
- [ ] Resolve the remaining duplicate heading ID in [Leviticus 20](_input/books/03-leviticus/20.md): "Exhortation to Holiness and Obedience" still occurs twice and produces `exhortation-to-holiness-and-obedience` twice.
- [ ] Make generated section IDs unique within each page in [addH2Ids](.eleventy.js), and make [chapter.njk](_input/_layouts/chapter.njk) use those same IDs for section links.
- [ ] Verify that every section-navigation link reaches its intended heading, not just an existing fragment target.

## Topics And Metadata

- [x] Chose the human-readable reference format (`"<Book Title> <chapter>:<verse>"`, e.g. "2 Timothy 2:25") and rewrote [legend.txt](_input/legend.txt) to match it, dropping the old folder-path example. Topics now live as YAML-frontmatter Markdown files (e.g. [answer-with-gentleness.md](_input/topics/answer-with-gentleness.md)), not raw `.yaml` (11ty never rendered `.yaml` - see [books.js](_input/_data/books.js) and [verseRefs.js](lib/verseRefs.js)).
- [x] Verse range parsing (`start-end`, hyphen or en dash) and chapter-URL resolution are handled in [lib/verseRefs.js](lib/verseRefs.js), which resolves against the real chapter page object rather than constructing a URL string - so it's correct regardless of a book's chapter-filename zero-padding (Genesis `01.md` vs. Psalms `001.md`).
- [x] Implemented topic pages (`/topics/<slug>/`, `/topics/`) and bidirectional chapter/topic links: each topic page links out to every chapter/verse it touches ([topic.njk](_input/_layouts/topic.njk)), and every chapter shows a computed "Topics in this chapter" block linking back to its topics and to the other chapters sharing them ([chapter-topics.njk](_input/_includes/chapter-topics.njk), the `chapterTopics` collection in [.eleventy.js](.eleventy.js)). Back-links are computed at build time, never hand-maintained on the chapter side.
- [ ] Decide whether Genesis-only `bookInfo` metadata in [01-genesis.json](_input/books/01-genesis/01-genesis.json) is an experimental addition or a schema to apply to every book.

## Automated Validation And Documentation

- [ ] Replace the failing placeholder test command in [package.json](package.json) with automated content and navigation checks.
- [ ] Validate chapter filenames, titles, book metadata, expected chapter counts, and exactly one final newline per chapter file.
- [ ] Detect verse labels wrapped in anchors without a target, duplicate `id` and `name` targets, missing link destinations, and incorrect previous/next order. Do not require contiguous verse numbers or require every reference to match the enclosing chapter number.
- [ ] Add regression coverage for numeric book titles, repeated headings, first/last chapters, and single-chapter books.
- [ ] Expand [readme.md](readme.md) with install/build commands, the content schema, anchor markup, topic-reference format, and the validation workflow.
- [ ] Archive or update [wrong-titles.md](wrong-titles.md): it still describes the 33 corrected titles as current defects.
- [ ] Rerun the build and content/link checks after fixes. Current baseline: 73 chapter-navigation mismatches, one duplicated heading ID, one duplicated verse name, and one verse anchor without a name. No missing generated link destinations were found, but existence checks alone do not detect these semantic or uniqueness defects.

## Topic TODOs

### [healings.md](_input/topics/healings.md)

- [ ] Correct `Luke 4:38–29`: the verse range ends before it starts. Check `Luke 4:38–39`.

### [heart-affects-perception-god.md](_input/topics/heart-affects-perception-god.md)

- [ ] Replace `Job (latter)` with a specific chapter and verse reference; this placeholder cannot generate a verse link.

### [holy-spirit.md](_input/topics/holy-spirit.md)

- [ ] Correct `2 Corinthians 15:13`: 2 Corinthians has no chapter 15. Check `2 Corinthians 13:13` for the fellowship of the Holy Spirit in this repository’s verse numbering.

### [hygiene-matters.md](_input/topics/hygiene-matters.md)

- [ ] Correct `Exodus 11:1–47`: Exodus 11 ends at verse 10. Check whether Leviticus 11 was intended.
- [ ] Correct `Exodus 13:1–59`: Exodus 13 ends at verse 22. Check whether Leviticus 13 was intended.
- [ ] Correct `Exodus 14:33–47`: Exodus 14 ends at verse 31, so the starting verse does not exist. Check whether Leviticus 14 was intended.
- [ ] Correct `Exodus 15:1–30`: Exodus 15 ends at verse 27. Check whether Leviticus 15 was intended.
- [ ] Add verse ranges to `Leviticus 12`, `Leviticus 13`, `Leviticus 14`, and `Leviticus 15`; chapter-only references cannot generate verse links.

### [ig-god-for-who-against-me.md](_input/topics/ig-god-for-who-against-me.md)

- [ ] Review `Psalm 35:3`, `Psalm 56:11`, and `Psalm 64:1–10`: the book title is `Psalms` in this project, so these references cannot generate verse links as written.
- [ ] Replace `Psalm 62` and `Psalm 118` with specific chapter and verse references using the project’s book title; these chapter-only placeholders cannot generate verse links.

### [jesus-physically-flawless.md](_input/topics/jesus-physically-flawless.md)

- [ ] Review `Psalm 16:10`: The book title is `Psalms` in this project; this reference cannot generate a verse link as written.

### [jesus-references-old-testament.md](_input/topics/jesus-references-old-testament.md)

- [ ] Identify the target passage for `Matthew 15:8–9`; the original entry names Isaiah without a specific reference.
- [ ] Identify the target passage for `Luke 6:1–5`; the original entry describes David eating the showbread without a specific reference.
- [ ] Identify the target passage for `Luke 17:11–19`; the original entry describes the priests reviewing the lepers without a specific reference.
- [ ] Review `Psalm 118:22–23` and `Psalm 110:1`: the book title is `Psalms` in this project, so these targets cannot generate verse links as written.
- [ ] Replace `Luke 19` and `John 2` with specific chapter and verse references; these chapter-only referrers cannot generate verse links.

### [justice-revenge.md](_input/topics/justice-revenge.md)

- [ ] Review `Deuteronomy 19`: Replace this chapter-only placeholder with a specific chapter and verse reference.
- [ ] Review `Psalm 9:7–8`: The book title is `Psalms` in this project; this reference cannot generate a verse link as written.
- [ ] Review `Psalm 15:5`: The book title is `Psalms` in this project; this reference cannot generate a verse link as written.
- [ ] Review `Psalm 35:28`: The book title is `Psalms` in this project; this reference cannot generate a verse link as written.
- [ ] Review `Psalm 36:1–12`: The book title is `Psalms` in this project; this reference cannot generate a verse link as written.
- [ ] Review `Psalm 94:7`: The book title is `Psalms` in this project; this reference cannot generate a verse link as written.
- [ ] Review `Psalm 97:6`: The book title is `Psalms` in this project; this reference cannot generate a verse link as written.
- [ ] Review `Psalm 98`: Replace this chapter-only placeholder with a specific chapter and verse reference using the project book title `Psalms`.
- [ ] Review `Psalm 99:4`: The book title is `Psalms` in this project; this reference cannot generate a verse link as written.
- [ ] Review `Psalm 103:6`: The book title is `Psalms` in this project; this reference cannot generate a verse link as written.
- [ ] Review `Psalm 106:3`: The book title is `Psalms` in this project; this reference cannot generate a verse link as written.
- [ ] Review `Joel`: Replace this whole-book placeholder with specific chapter and verse references.
- [ ] Review `Joel 4:1–3`: Review the chapter numbering: this project has no Joel chapter 4, so this reference cannot generate a verse link as written.

### [kidnapping.md](_input/topics/kidnapping.md)

- [ ] Supply the missing reference for the original empty list item.

### [land-real-estate-grants-purchases.md](_input/topics/land-real-estate-grants-purchases.md)

- [ ] Replace `Genesis 40`, both `Leviticus 25` entries, both `Numbers 36` entries, `Deuteronomy 2`, and `Deuteronomy 3` with specific chapter and verse references; these chapter-only placeholders cannot generate verse links.
- [ ] Review `Psalm 105:8–11`: the book title is `Psalms` in this project, so this reference cannot generate a verse link as written.

### [law-medes-persians.md](_input/topics/law-medes-persians.md)

- [ ] Review `Daniel 27` and supply a specific chapter and verse reference; this project has no Daniel chapter 27, and chapter-only references cannot generate verse links.

### [leviathan.md](_input/topics/leviathan.md)

- [ ] Replace `Job 41` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.
- [ ] Review `Psalm 74:14` and `Psalm 89:10`: the book title is `Psalms` in this project, so these references cannot generate verse links as written.

### [love-god-all-your-heart-mind-neighbor-yourself.md](_input/topics/love-god-all-your-heart-mind-neighbor-yourself.md)

- [ ] Review `Psalm 15:1–5`: the book title is `Psalms` in this project, so this reference cannot generate a verse link as written.

### [messianic-references.md](_input/topics/messianic-references.md)

- [ ] Review all 24 references using the book title `Psalm`: the book title is `Psalms` in this project, so these references cannot generate verse links as written.
- [ ] Replace `Isaiah 53` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.
- [ ] Review `Isaiah 57:!4`: the verse number contains a nonnumeric character, so this reference cannot generate a verse link as written.
- [ ] Review `Isaiah 56:37`: the referenced chapter has no `56:37` verse anchor.
- [ ] Review `Zechariah 13:17`: the referenced chapter has no `13:17` verse anchor.

### [miracles.md](_input/topics/miracles.md)

- [ ] Supply a reference for the entry describing “Red Sea parts”; its original reference field is empty.
- [ ] Supply a reference for the entry describing “Manna from heaven”; its original reference field is empty.
- [ ] Supply a reference for the entry describing “Jordan River parts”; its original reference field is empty.
- [ ] Supply a reference for the entry describing “Jericho falls”; its original reference field is empty.
- [ ] Supply a reference for the entry describing “GOD consumes Elijah’s water-drenched offering”; its original reference field is empty.
- [ ] Review `Psalm 77:19`: the book title is `Psalms` in this project, so this reference cannot generate a verse link as written.
- [ ] Review `Mathew 4:23`: the book title is `Matthew` in this project, so this reference cannot generate a verse link as written.
- [ ] Replace `Matthew 15` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.
- [ ] Review the format of `Acts 13:9–13:11`: the resolver expects a same-chapter range in the form `Acts 13:9–11`.
- [ ] Review the range ending in `Acts 28:28–29`: the chapter has no `28:29` anchor; confirm the intended passage without changing accepted verse-numbering conventions.

### [nineveh.md](_input/topics/nineveh.md)

- [ ] Replace the whole-book placeholder `Jonah` with specific chapter and verse references; it cannot generate a verse link as written.
- [ ] Replace `Nahum 3` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.

### [no-other-god.md](_input/topics/no-other-god.md)

- [ ] Review `Psalm 16:4`, `Psalm 81:9`, and `Psalm 115:4–8`: the book title is `Psalms` in this project, so these references cannot generate verse links as written.
- [ ] Replace `Acts 17` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.

### [not-sacrifice.md](_input/topics/not-sacrifice.md)

- [ ] Replace `1 Samuel 5–6` with specific chapter and verse references; a chapter-only range cannot generate a verse link.
- [ ] Review `Psalm 40:6`, `Psalm 50:9`, `Psalm 50:23`, `Psalm 51:16–17`, and `Psalm 69:30–31`: the book title is `Psalms` in this project, so these references cannot generate verse links as written.

### [notable-women.md](_input/topics/notable-women.md)

- [ ] Replace `Judges 13` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.
- [ ] Replace `Ruth 1–4` with specific chapter and verse references; a chapter-only range cannot generate a verse link.
- [ ] Replace `1 Samuel 25` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.
- [ ] Replace `Esther 1–10` with specific chapter and verse references; a chapter-only range cannot generate a verse link.
- [ ] Review `Psalm 68:11`: the book title is `Psalms` in this project, so this reference cannot generate a verse link as written.
- [ ] Review the range ending in `2 Kings 4:8–47`: the referenced chapter has no `4:47` verse anchor.

### [one-day-one-thousand-years-alike-god.md](_input/topics/one-day-one-thousand-years-alike-god.md)

- [ ] Review `Psalm 90:4`: the book title is `Psalms` in this project, so this reference cannot generate a verse link or chapter back-reference as written.

### [personal-responsibility.md](_input/topics/personal-responsibility.md)

- [ ] Replace `Psalm 101` with a specific chapter and verse reference using the project book title `Psalms`; this chapter-only placeholder cannot generate a verse link or chapter back-reference.
- [ ] Replace `Ezekiel 14` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link or chapter back-reference.

### [poor-or-rich.md](_input/topics/poor-or-rich.md)

- [ ] Review `Psalm 9:18`, `Psalm 10:14`, `Psalm 41:1`, and `Psalm 146:9`: the project book title is `Psalms`, so these references cannot generate verse links as written.
- [ ] Replace `Psalm 116` with a specific chapter and verse reference using the project book title `Psalms`; this chapter-only placeholder cannot generate a verse link.
- [ ] Review `Refer to Amos 3:15` and `Refer to James 5:1–6`: the introductory “Refer to” text prevents book-title matching.
- [ ] Review `Joel 4:1–3` and `Joel 6:1–7`: this project has no Joel chapter 4 or 6.

### [potter-clay.md](_input/topics/potter-clay.md)

- [ ] Replace the whole-book placeholder `Habakkuk` with specific chapter and verse references; it cannot generate a verse link as written.
- [ ] Review `Refer to Zechariah 11:12–13`: the introductory “Refer to” text prevents book-title matching.

### [prayer.md](_input/topics/prayer.md)

- [ ] Review `Psalm 4:1`, `Psalm 5:3`, `Psalm 16:8–9`, `Psalm 20:9`, `Psalm 27:8`, `Psalm 28:6`, `Psalm 32:6`, `Psalm 39:12`, `Psalm 42:9`, `Psalm 54:2`, `Psalm 116:6`, and `Psalm 141:2–6`: the project book title is `Psalms`, so these references cannot generate verse links as written.

### [pride-before-fall.md](_input/topics/pride-before-fall.md)

- [ ] Review `Psalm 30:6`, `Psalm 59:12`, and `Psalm 138:6`: the project book title is `Psalms`, so these references cannot generate verse links as written.
- [ ] Review `Luke 18:9–4`: the verse range ends before it starts.

### [prophets-prophecy.md](_input/topics/prophets-prophecy.md)

- [ ] Replace `Deuteronomy 13`, `1 Samuel 28`, `2 Samuel 12`, and `1 Kings 17` with specific chapter and verse references; these chapter-only placeholders cannot generate verse links.
- [ ] Review `1 King 20:22` and `2 King 4:1`: the project book titles are `1 Kings` and `2 Kings`, so these references cannot generate verse links as written.
- [ ] Review `2 Chronicles 16:17`: the referenced chapter has no `16:17` verse anchor.
- [ ] Review `Psalm 74:9` and `Psalm 105:15`: the project book title is `Psalms`, so these references cannot generate verse links as written.
- [ ] Replace the whole-book placeholder `Jeremiah` with specific chapter and verse references; it cannot generate a verse link as written.

### [rapture.md](_input/topics/rapture.md)

- [ ] Replace `2 Peter 3` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.
- [ ] Review `Refer to Day of The Lord Second Coming`: this names a related topic rather than a verse; confirm the intended topic link and move it to the content area.

### [repeated-emphasis-messages.md](_input/topics/repeated-emphasis-messages.md)

- [ ] Replace the whole-book placeholders `Genesis` and `Daniel` with specific chapter and verse references; they cannot generate verse links as written.

### [repentance-obedience-brings-blessing.md](_input/topics/repentance-obedience-brings-blessing.md)

- [ ] Replace `Genesis 20` and `Deuteronomy 30` with specific chapter and verse references; these chapter-only placeholders cannot generate verse links.
- [ ] Replace `Psalm 1`, `Psalm 81`, `Psalm 91`, `Psalm 92`, `Psalm 87`, and `Psalm 144` with specific chapter and verse references using the project book title `Psalms`; these chapter-only placeholders cannot generate verse links.
- [ ] Review `Ezekiel 55:7`: this project has no Ezekiel chapter 55.
- [ ] Review `Habukkuk 3:16-19`: the project book title is `Habakkuk`, so this reference cannot generate a verse link as written.

### [resident-foreigners.md](_input/topics/resident-foreigners.md)

- [ ] Replace `Deuteronomy 14` and `Acts 10` with specific chapter and verse references; these chapter-only placeholders cannot generate verse links.
- [ ] Review `Psalm 119:19`: the project book title is `Psalms`, so this reference cannot generate a verse link as written.

### [resurrections.md](_input/topics/resurrections.md)

- [ ] Supply the missing reference for “Jesus resurrects the temple official’s daughter”; the original reference field is empty.

### [rights-servant.md](_input/topics/rights-servant.md)

- [ ] Replace `Numbers 18` and `1 Corinthians 9` with specific chapter and verse references; these chapter-only placeholders cannot generate verse links.

### [rock-water.md](_input/topics/rock-water.md)

- [ ] Review `Numbers 20:!7`: the verse number contains a nonnumeric character, so this reference cannot generate a verse link as written.

### [rules-for-kings.md](_input/topics/rules-for-kings.md)

- [ ] Review `Ecclesiates 2:9`: the project book title is `Ecclesiastes`, so this reference cannot generate a verse link as written.
- [ ] Review `Ezekiel 46:!6–18`: the starting verse contains a nonnumeric character, so this reference cannot generate a verse link as written.

### [sabbath.md](_input/topics/sabbath.md)

- [ ] Replace the whole-book placeholder `Genesis` with a specific chapter and verse reference for the seventh-day rest; it cannot generate a verse link as written.

### [see-the-lord.md](_input/topics/see-the-lord.md)

- [ ] Review `Number 7:89`: the project book title is `Numbers`, so this reference cannot generate a verse link as written.
- [ ] Review `Psalm 27:4`: the project book title is `Psalms`, so this reference cannot generate a verse link as written.
- [ ] Review the range ending in `Ezekiel 10:1–24`: the referenced chapter has no `10:24` verse anchor.

### [sexual-stuff.md](_input/topics/sexual-stuff.md)

- [ ] Replace `Proverbs 5`, `Proverbs 6`, and `Proverbs 7` with specific chapter and verse references; these chapter-only placeholders cannot generate verse links.
- [ ] Replace the whole-book placeholder `Song of Songs` with specific chapter and verse references; it cannot generate a verse link as written.

### [shadow-of-things-to-come.md](_input/topics/shadow-of-things-to-come.md)

- [ ] Replace the whole-book placeholder `Ezekiel` with specific chapter and verse references; it cannot generate a verse link as written.

### [stars-constellations.md](_input/topics/stars-constellations.md)

- [ ] Review `Psalm 19:1–6`, `Psalm 33:6`, `Psalm 74:16`, `Psalm 89:36–37`, `Psalm 104:19`, `Psalm 137:7–9`, `Psalm 147:4`, and `Psalm 148:3`: the project book title is `Psalms`, so these references cannot generate verse links as written.

### [spiritual-gifts.md](_input/topics/spiritual-gifts.md)

- [ ] Replace `1 Corinthians 12` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.

### [sin-of-sodom.md](_input/topics/sin-of-sodom.md)

- [ ] Supply the missing reference for “Sodom used a parallel to Israel’s ruin”; the original reference field is empty.
- [ ] Replace `Ezekiel 14` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.

### [sin-must-be-suppressed.md](_input/topics/sin-must-be-suppressed.md)

- [ ] Supply the missing reference for the original empty list item.

### [surging-waves.md](_input/topics/surging-waves.md)

- [ ] Review `Psalm 93:4`: the project book title is `Psalms`, so this reference cannot generate a verse link as written.

### [strange-fire.md](_input/topics/strange-fire.md)

- [ ] Replace `Malachi 1` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.

### [steal-from-the-lord.md](_input/topics/steal-from-the-lord.md)

- [ ] Replace `Joshua 7` with a specific chapter and verse reference; this chapter-only placeholder cannot generate a verse link.

### [temples-of-the-lord.md](_input/topics/temples-of-the-lord.md)

- [ ] Review `2 Samuel 1–17` and supply a specific chapter and verse reference; this chapter-only range cannot generate a verse link as written.

### [torn-curtain.md](_input/topics/torn-curtain.md)

- [ ] Review `Hebrew 9:1–9`: the project book title is `Hebrews`, so this reference cannot generate a verse link as written.

### [urim-thummin-ephod.md](_input/topics/urim-thummin-ephod.md)

- [ ] Review `1 Samuel 28:27–28`: the referenced chapter has neither a `28:27` nor a `28:28` verse anchor; confirm the intended passage.

### [vows-oaths.md](_input/topics/vows-oaths.md)

- [ ] Review `Psalm 61:8`, `Psalm 89:35`, `Psalm 95:11`, `Psalm 110:4`, `Psalm 116:14`, and `Psalm 132:2`: the project book title is `Psalms`, so these references cannot generate verse links as written.

### [people-trapped-in-waterless-pits.md](_input/topics/people-trapped-in-waterless-pits.md)

- [ ] Replace `Jeremiah` and `Joseph` with specific chapter and verse references; these placeholders cannot generate verse links as written.

### [wait-on-the-lord.md](_input/topics/wait-on-the-lord.md)

- [ ] Review `1 Samuel 7:18–29`: the referenced chapter has neither a `7:18` nor a `7:29` verse anchor; confirm the intended passage.
- [ ] Review `Ecclesiates 7:14`: the project book title is `Ecclesiastes`, so this reference cannot generate a verse link as written.

### [what-is-humanity.md](_input/topics/what-is-humanity.md)

- [ ] Review `Psalm 8:4`: the project book title is `Psalms`, so this reference cannot generate a verse link as written.

### [wheat-and-tares.md](_input/topics/wheat-and-tares.md)

- [ ] Review `Psalm 26:9`: the project book title is `Psalms`, so this reference cannot generate a verse link as written.

### [will-of-god.md](_input/topics/will-of-god.md)

- [ ] Review `Psalm 123:2`: the project book title is `Psalms`, so this reference cannot generate a verse link as written.
- [ ] Review `Philippians 19–10` and supply a specific chapter and verse reference; its format cannot generate a verse link.

### [wisdom.md](_input/topics/wisdom.md)

- [ ] Review `Psalm 110:10`, `Psalm 119:9`, and `Psalm 136:5`: the project book title is `Psalms`, so these references cannot generate verse links as written.
- [ ] Replace `Proverbs 1`, `Proverbs 2`, and `Proverbs 4` with specific chapter and verse references; these chapter-only placeholders cannot generate verse links.
- [ ] Review `Ecclesiates 3:11`: the project book title is `Ecclesiastes`, so this reference cannot generate a verse link as written.

### [worship-god-only.md](_input/topics/worship-god-only.md)

- [ ] Review `Psalm 2:7–8`: the project book title is `Psalms`, so this reference cannot generate a verse link as written.
