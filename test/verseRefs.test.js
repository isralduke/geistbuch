const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const matter = require("gray-matter");
const {
  normalizeVerseEntry,
  flattenVerseGroups,
  flattenVerseReferences,
} = require("../lib/verseRefs.js");
const getBooks = require("../_input/_data/books.js");
const { enrichVerses, updateTopicFile } = require("../scripts/sync-topic-source-links.js");

test("ordinary entries retain their existing normalized shape", () => {
  assert.deepEqual(normalizeVerseEntry("Matthew 8:4"), {
    ref: "Matthew 8:4",
    note: undefined,
  });
  assert.deepEqual(normalizeVerseEntry({
    ref: "Matthew 8:4", note: "A note", file: "stale", fragment: "stale",
  }), { ref: "Matthew 8:4", note: "A note" });
});

test("normalization retains directed targets without trusting generated fields", () => {
  const entry = {
    ref: "Matthew 8:4",
    note: "Moses' command",
    targets: [
      { ref: "Leviticus 14:4-8", file: "stale", fragment: "stale" },
      { ref: "Isaiah 6:9" },
    ],
  };
  assert.deepEqual(normalizeVerseEntry(entry), {
    ref: entry.ref,
    note: entry.note,
    targets: [{ ref: "Leviticus 14:4-8" }, { ref: "Isaiah 6:9" }],
  });
});

test("malformed targets fail explicitly instead of being silently discarded", () => {
  for (const targets of [
    null,
    { ref: "Isaiah 6:9" },
    ["Isaiah 6:9"],
    [{ ref: 6 }],
    [{ ref: "Isaiah 6:9", targets: [] }],
  ]) {
    assert.throws(() => normalizeVerseEntry({ ref: "Matthew 8:4", targets }), /Invalid verse target/);
  }
});

test("all grouping forms retain relationships and enumerate both endpoints", () => {
  const entry = {
    ref: "Matthew 8:4",
    targets: [{ ref: "Leviticus 14:4-8" }, { ref: "Isaiah 6:9" }],
  };
  for (const verses of [
    [entry, "Luke 5:12-16"],
    { "All Verses": [entry, "Luke 5:12-16"] },
    [{ all_verses: [entry, "Luke 5:12-16"] }],
  ]) {
    assert.deepEqual(flattenVerseGroups(verses)[0].targets, entry.targets);
    assert.deepEqual(flattenVerseReferences(verses), [
      { ref: "Matthew 8:4" },
      { ref: "Leviticus 14:4-8" },
      { ref: "Isaiah 6:9" },
      { ref: "Luke 5:12-16" },
    ]);
  }
  assert.deepEqual(flattenVerseReferences([{ ref: "Matthew 8:4", targets: [] }]), [
    { ref: "Matthew 8:4" },
  ]);
});

test("enrichment preserves valid targets of unresolved referrers and warns for invalid targets", t => {
  const warnings = t.mock.method(console, "warn", () => {});
  const enriched = enrichVerses([{
    ref: "Luke 19",
    note: "Keep this explanation",
    file: "stale",
    fragment: "stale",
    targets: [
      { ref: "Jeremiah 7:11", file: "stale", fragment: "stale" },
      { ref: "Psalm 110:1", file: "stale", fragment: "stale" },
    ],
  }], getBooks());
  assert.deepEqual(enriched, [{
    ref: "Luke 19",
    note: "Keep this explanation",
    targets: [
      { ref: "Jeremiah 7:11", file: "24-jeremiah/07", fragment: "7:11" },
      { ref: "Psalm 110:1" },
    ],
  }]);
  assert.equal(warnings.mock.callCount(), 2);
  assert.match(warnings.mock.calls[0].arguments[0], /Luke 19/);
  assert.match(warnings.mock.calls[1].arguments[0], /Psalm 110:1/);
});

test("source synchronization preserves targets, content, grouping, and idempotence", t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "geistbuch-targets-"));
  const file = path.join(dir, "topic.md");
  t.after(() => {
    fs.unlinkSync(file);
    fs.rmdirSync(dir);
  });
  const body = "\n## TODO\n\nKeep this body exactly.\n";
  fs.writeFileSync(file, "---\ntitle: Example\nverses:\n  - all_verses:\n      - ref: Matthew 8:4\n        targets:\n          - ref: Leviticus 14:4-8\nother: preserved\n---\n" + body);
  const original = matter(fs.readFileSync(file, "utf8")).data;
  assert.equal(updateTopicFile(file, original.verses, getBooks()), true);
  const updated = matter(fs.readFileSync(file, "utf8"));
  assert.equal(updated.content, body);
  assert.equal(updated.data.other, "preserved");
  assert.deepEqual(updated.data.verses, [{
    all_verses: [{
      ref: "Matthew 8:4",
      note: "",
      file: "40-matthew/08",
      fragment: "8:4",
      targets: [{ ref: "Leviticus 14:4-8", file: "03-leviticus/14", fragment: "14:4" }],
    }],
  }]);
  assert.equal(updateTopicFile(file, updated.data.verses, getBooks()), false);
});

test("chapter indexing includes both endpoints independently and preserves ordinary membership", t => {
  t.mock.method(console, "warn", () => {});
  let chapterTopics;
  require("../.eleventy.js")({
    addDataExtension() {},
    addFilter() {},
    addPassthroughCopy() {},
    addCollection(name, callback) {
      if (name === "chapterTopics") chapterTopics = callback;
    },
  });
  const topic = {
    inputPath: "./_input/topics/example.md",
    url: "/topics/example/",
    data: {
      title: "Example",
      layout: "topic.njk",
      verses: [
        { ref: "Luke 19", targets: [{ ref: "Jeremiah 7:11" }] },
        { ref: "Matthew 8:4", targets: [{ ref: "Psalm 110:1" }] },
        { ref: "Matthew 8:5", targets: [{ ref: "Matthew 8:4" }] },
        "Leviticus 14:3",
      ],
    },
  };
  const pages = {
    topic: [topic],
    jeremiah: [{ url: "/books/24-jeremiah/07/", data: { title: "07", layout: "chapter.njk" } }],
    matthew: [{ url: "/books/40-matthew/08/", data: { title: "08", layout: "chapter.njk" } }],
    leviticus: [{ url: "/books/03-leviticus/14/", data: { title: "14", layout: "chapter.njk" } }],
  };
  const index = chapterTopics({ getFilteredByTag: tag => pages[tag] || [] });
  assert.deepEqual(Object.keys(index).sort(), [
    "/books/03-leviticus/14/",
    "/books/24-jeremiah/07/",
    "/books/40-matthew/08/",
  ]);
  assert.equal(index["/books/24-jeremiah/07/"][0].verseUrl, "/books/24-jeremiah/07/#7:11");
  assert.equal(index["/books/40-matthew/08/"][0].topicUrl, topic.url);
  assert.equal(index["/books/40-matthew/08/"].length, 1);
});

test("YAML and YML global data files are available to templates", async t => {
  const { default: Eleventy } = await import("@11ty/eleventy");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "geistbuch-yaml-data-"));
  const dataDir = path.join(dir, "_data");
  fs.mkdirSync(dataDir);
  const yamlFile = path.join(dataDir, "info.yaml");
  const ymlFile = path.join(dataDir, "more.yml");
  const template = path.join(dir, "index.njk");
  t.after(() => {
    for (const file of [yamlFile, ymlFile, template]) fs.unlinkSync(file);
    fs.rmdirSync(dataDir);
    fs.rmdirSync(dir);
  });
  fs.writeFileSync(yamlFile, "section:\n  title: Topics in this chapter\nenabled: true\n");
  fs.writeFileSync(ymlFile, "items:\n  - first\n  - second\n");
  fs.writeFileSync(template, "{{ info.section.title }}|{{ info.enabled }}|{{ more.items | join(',') }}");
  const eleventy = new Eleventy(dir, path.join(dir, "_output"), {
    source: "cli",
    configPath: path.resolve(__dirname, "../.eleventy.js"),
    quietMode: true,
  });
  const pages = await eleventy.toJSON();
  assert.equal(pages.length, 1);
  assert.equal(pages[0].content, "Topics in this chapter|true|first,second");
});
