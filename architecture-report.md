# Information architecture and data model

## Summary

Geistbuch is a file-backed, build-time publishing system, not a database-backed
application. Eleventy combines Markdown, YAML front matter, directory JSON,
JavaScript-derived data, and Nunjucks templates into a static site.

Its information architecture has two complementary structures:

1. A **hierarchy** for sequential reading: home, testament grouping, book,
   chapter, and sections or verses within a chapter.
2. A **network** for topical study: topic, referenced verses, their chapters,
   and other chapters associated with that topic.

The data model supplies the identities, ordering, membership, and relationships
that make those navigation structures possible. Templates are views over that
model rather than independently maintained navigation lists.

## Scope and observed inventory

Analysis covered [Eleventy configuration](./.eleventy.js), the
[book-data loader](./_input/_data/books.js), [reference utilities](./lib/verseRefs.js),
[synchronization script](./scripts/sync-topic-source-links.js),
[layouts](./_input/_layouts/), [includes](./_input/_includes/), directory metadata,
representative content, and [package scripts](./package.json).

The analyzed snapshot contains:

| Item | Count |
| --- | ---: |
| Books | 66 |
| Chapter documents | 1,189 |
| Topic documents, excluding the topics index | 108 |
| Topic reference entries, including repeated references | 2,175 |
| References resolving to an existing book and chapter | 2,158 |
| Unresolved reference entries | 17 |
| Generated HTML pages | 1,365 |

Page totals comprise the home page, 66 book indexes, 1,189 chapters, the topics
index, and 108 topic pages. These are snapshot measurements, not schema limits.

## Reader-facing information architecture

| Reader task | Navigation | Data driving it |
| --- | --- | --- |
| Choose a book | Home page, grouped into Old and New Testaments | Book index `title` and numeric `order` |
| Choose a chapter | Book page with ordered chapter links | Shared book tag and numeric chapter `title` |
| Read sequentially | Previous/next links within the current book | Filtered, numerically sorted chapter collection |
| Locate a passage | Section navigation and verse fragment links | Chapter H2 headings and explicit verse anchors |
| Browse subjects | Alphabetical topics index | `topic` collection and topic `title` |
| Study a subject | Topic page with grouped verse links and notes | Topic `verses`, group names, `ref`, and `note` |
| Discover related material | Chapter topic links and associated chapters | Build-time reverse index of resolved references |

The home page uses `order <= 39` for the Old Testament and `order >= 40`
for the New Testament. Testament membership is therefore a presentation rule
over ordering, not a separate globally modeled entity.

Chapter navigation stops at book boundaries. The first chapter links back to
its book index; the last has no next-chapter link. Breadcrumbs express the
home/book/chapter hierarchy using chapter `parent` metadata and URL structure.
Topic pages link back to the topics index; their shared breadcrumbs do not
include a separate Topics ancestor.

## Physical and logical data model

### Books and chapters

The filesystem acts as both storage and part of the schema:

```text
_input/books/55-timothy-2/
  55-timothy-2.json
  index.md
  01.md
  02.md
  ...
```

The [book loader](./_input/_data/books.js) derives `{ folder, tag, order, title }`
from each directory and its index. It strips the numeric folder prefix to
derive the collection tag, reads the display title from index front matter,
and prefers index `order` over the numeric folder prefix.

[Directory data](./_input/books/55-timothy-2/55-timothy-2.json) supplies the
inherited book `tags`, `order`, and default `chapter.njk` layout. The
[book index](./_input/books/01-genesis/index.md) overrides the layout with
`book.njk`. Because both index and chapters inherit the tag, consumers must
distinguish them; chapter-navigation code explicitly excludes the book index.

A chapter stores its numeric `title` and display `parent` in front matter,
with passage text, H2 section headings, and verse targets in its body.
Verses are **not separate records**: they are inline HTML anchors identified
by chapter-and-verse labels. A reference such as `2 Timothy 2:25` ultimately
links to `/books/55-timothy-2/02/#2:25`.

### Topics and reference relationships

[Topic directory data](./_input/topics/topics.json) supplies the `topic` tag
and default `topic.njk` layout. A topic filename supplies its slug and default
URL; its front matter supplies its display title and reference relationships.
Its Markdown body is optional explanatory prose, rendered before the links.

For example, the authored portion of a reference can be:

```yaml
verses:
  - ref: 2 Timothy 2:25
    note: A reminder to respond gently
```

The [normalization utilities](./lib/verseRefs.js) support:

- A flat reference list.
- A mapping from group names to reference lists.
- An array of single-key group objects, preserving explicit group order.

Entries can be plain strings or objects with `ref` and optional `note`.
Groups organize presentation; they do not change relationship semantics.
Nonempty group names are displayed literally, while empty groups are omitted.

Entries can also carry optional `targets: [{ ref }]`, identifying passages
referenced by the primary `ref`. This directed relationship is retained on the
topic page, while both endpoints contribute to chapter topic membership.
Synchronization generates independent `file` and `fragment` fields for the
referrer and each target. Entries without targets retain their existing behavior.

Conceptually, topics and chapters have a **many-to-many relationship** mediated
by reference entries. Each entry belongs to a topic, resolves to one chapter,
and identifies a verse or same-chapter verse range. Group and note annotate
that association. The model allows multiple entries for the same topic and
chapter, including repeated references with different notes.

### Identity and consistency rules

There are several cooperating identity systems rather than one stable ID:

| Identity | Used for |
| --- | --- |
| Numbered book folder | Storage location, canonical ordering fallback, default URL path |
| Book tag | Joining a book to its Eleventy page collection |
| Book display title | Resolving human-authored reference text |
| Numeric chapter title | Selecting and ordering chapter pages |
| Topic filename | Topic URL and generated source back-reference slug |
| Chapter/verse anchor | Addressing a position within the chapter body |

Book-title matching trims whitespace and ignores case, but does not support
aliases. Directory-data tags must match the tags derived from folder names.
Chapter titles must agree with the intended chapter number. Changing names,
tags, folders, or anchors therefore has navigation consequences as well as
editorial consequences.

## From authored data to navigation

```text
Book folders + index metadata + directory data
  -> global books data and tagged page collections
  -> book lists, chapter lists, breadcrumbs, previous/next navigation

Topic verses + book titles + chapter collections
  -> parsed and resolved reference entries
  -> topic-to-verse links
  -> chapterTopics reverse index
  -> chapter-to-topic links and other associated chapters

Chapter body H2 headings and verse anchors
  -> section links and passage destinations
```

The [topic template](./_input/_layouts/topic.njk) resolves each authored `ref`
against real chapter page objects instead of guessing padded filenames.
A range displays its full label but links only to its starting verse; it
does not create a separate range page or validate every verse in the range.

The [`chapterTopics` collection](./.eleventy.js) independently traverses topic
references and indexes them by chapter URL. The
[chapter topic include](./_input/_includes/chapter-topics.njk) uses that index
to display topic links and other chapters sharing a topic. It deduplicates
those other chapters by URL, but it does not collapse repeated topic entries
in the current chapter into one topic row.

## Authoritative versus derived data

| Data | Authority and role |
| --- | --- |
| Book/chapter metadata and content | Authored source for page identity, order, and destinations |
| Topic `ref`, `note`, groups, and prose | Authored source for topical organization |
| Topic-entry `file` and `fragment` | Generated convenience fields for source inspection |
| Chapter `topics` front matter | Generated source-side reverse associations |
| `collections.chapterTopics` | Recomputed published navigation index |
| [_output/](./_output/) | Generated publication, ignored by Git |

The [sync script](./scripts/sync-topic-source-links.js) regenerates topic-entry
`file` and `fragment` fields and chapter `topics` lists from authored references.
It preserves reference grouping and leaves content bodies untouched. It runs
only when explicitly invoked, not as part of the build.

Crucially, the live site does not read those synchronized link fields as
authoritative: it resolves `ref` again during every build. Consequently,
source convenience metadata can become stale without making published links
stale. Editing generated fields cannot repair a bad authored reference.

## Architectural strengths and constraints

### Strengths

- Canonical browsing and topical discovery reuse the same chapter content.
- Authors maintain topic relationships in one direction; the build derives
  reverse navigation rather than requiring hand-edited chapter links.
- Actual page resolution accommodates different chapter filename padding.
- Static output needs no application server or database at runtime.
- Content, structure, and rendering are inspectable and version-controlled.

### Constraints and risks

- **Metadata is an implicit schema.** Folder conventions, tags, titles,
  layouts, and template assumptions enforce structure by agreement rather
  than by a dedicated schema validator.
- **Display names are relationship keys.** Renaming a book title can break
  reference resolution. Renaming folders or topic files changes default
  URLs; no redirect mechanism is configured.
- **Verse integrity is outside reference resolution.** The resolver checks
  syntax, book, and chapter existence, but not anchor existence, uniqueness,
  range order, or range bounds. Resolvable does not mean fully validated.
- **Section identifiers are text-derived.** H2 labels drive generated
  fragments; duplicate labels can produce duplicate IDs. Existing explicit
  heading IDs are retained, but section links are still derived from labels,
  so the two can diverge.
- **Some metadata is partial or duplicated.** The Genesis directory has
  experimental `bookInfo` fields, but navigation does not use them as a
  repository-wide taxonomy. Book order and chapter parent labels also
  appear in multiple source locations.
- **Relationship indexing can become expensive.** For every resolved entry,
  reverse-index construction scans all entries to find other chapters in the
  same topic. This is quadratic in reference count, although the measured
  current build completed in about two seconds.
- **Build success is not a quality guarantee.** The configured test script
  now covers reference relationships and synchronization, but does not validate
  the entire content corpus. Unresolved references deliberately warn instead
  of failing the build.

## Verification and recommendations

`npm run build -- --quiet` completed successfully and generated 1,365 pages
using Eleventy 3.1.2. A read-only inventory using the shared reference utilities
found 17 unresolved entries: 15 lack supported chapter-and-verse syntax, and
two name chapters that do not exist in their books. These entries are shown
as plain text on topic pages and omitted from chapter reverse navigation.
The count includes repeated entries, not just distinct reference strings.
No content references were changed for this report.

The development server was also checked using `npm run dev -- --port=8097`.
These checks use the existing installed dependencies; they do not constitute
a clean-install test, exhaustive link audit, or translation review.

Recommended next steps, separate from this documentation change:

1. Add automated checks for metadata agreement, supported reference shapes,
   real and unique fragment targets, and chapter-navigation boundaries.
   Keep intentionally unresolved editorial placeholders explicitly tracked.
2. Document and validate the source schema, including the distinction between
   authored relationships and regenerated convenience metadata.
3. If renaming becomes common, introduce stable book identities or aliases
   and a deliberate URL migration policy.
4. If the topic corpus grows substantially, group resolved entries by topic
   once before constructing the chapter reverse index.

**Conclusion:** the information architecture is a rendered projection of a
hierarchical content model plus a reference-based relationship graph. Reliable
navigation depends primarily on consistent source identities and valid passage
targets, not on adding more templates.
