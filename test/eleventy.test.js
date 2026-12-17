const assert = require("node:assert/strict");
const test = require("node:test");
const configureEleventy = require("../.eleventy.js");

test("book pages count and link only chapters, with or without a book index", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const nunjucks = require("nunjucks");
  const matter = require("gray-matter");
  const layout = matter(fs.readFileSync(path.resolve(__dirname, "../_input/_layouts/book.njk"), "utf8")).content;
  const environment = new nunjucks.Environment();
  configureEleventy({
    addFilter(name, filter) { environment.addFilter(name, filter); },
    addDataExtension() {},
    addCollection() {},
    addPassthroughCopy() {},
  });
  const chapters = [
    { url: "/book/02/", data: { layout: "chapter.njk", title: "02" } },
    { url: "/book/01/", data: { layout: "chapter.njk", title: "01" } },
  ];
  const index = { url: "/book/", data: { layout: "book.njk", title: "1 Samuel" } };
  for (const pages of [chapters, [...chapters, index]]) {
    const html = environment.renderString(layout, {
      tags: ["book"], collections: { book: pages },
    });
    assert.match(html, /<h2>2 Chapters<\/h2>/);
    assert.deepEqual([...html.matchAll(/<a href="([^"]+)">\s*([^<]+?)\s*<\/a>/g)]
      .map(([, href, title]) => ({ href, title })), [
      { href: "/book/01/", title: "01" },
      { href: "/book/02/", title: "02" },
    ]);
  }
});

test("the homepage identifies book indexes by layout rather than filename or path", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const nunjucks = require("nunjucks");
  const matter = require("gray-matter");
  const layout = matter(fs.readFileSync(path.resolve(__dirname, "../_input/_layouts/home.njk"), "utf8")).content;
  const html = nunjucks.renderString(layout, {
    collections: { all: [
      {
        inputPath: "./elsewhere/matthew.md", url: "/books/matthew/",
        data: { layout: "book.njk", title: "Matthew", order: 40 },
      },
      {
        inputPath: "./_input/books/example/index.md", url: "/not-a-book/",
        data: { layout: "chapter.njk", title: "Not a book index", order: 2 },
      },
      {
        inputPath: "./elsewhere/genesis.md", url: "/books/genesis/",
        data: { layout: "book.njk", title: "Genesis", order: 1 },
      },
    ] },
  });
  assert.deepEqual([...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)]
    .map(([, href, title]) => ({ href, title })), [
    { href: "/books/genesis/", title: "Genesis" },
    { href: "/books/matthew/", title: "Matthew" },
    { href: "/topics/", title: "Browse topics" },
  ]);
});

test("page titles include the site name without duplicating the homepage title", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const nunjucks = require("nunjucks");
  const layout = fs.readFileSync(path.resolve(__dirname, "../_input/_layouts/_base.njk"), "utf8");
  const titleTemplate = layout.match(/<title>[\s\S]*?<\/title>/)[0];
  const site = { title: "Mountain Tablets" };

  for (const [data, expected] of [
    [{ title: "Mountain Tablets" }, "Mountain Tablets"],
    [{ title: "Genesis" }, "Genesis | Mountain Tablets"],
    [{ chapterBook: { title: "Genesis" }, title: "1" }, "Genesis 1 | Mountain Tablets"],
    [{}, "Mountain Tablets"],
  ]) {
    assert.equal(
      nunjucks.renderString(titleTemplate, { site, ...data }),
      `<title>${expected}</title>`
    );
  }
});

test("chapter book data follows inherited tags and supplies headings and breadcrumbs", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const nunjucks = require("nunjucks");
  const { chapterBook } = require("../_input/_data/eleventyComputed.js");
  const book = { title: "Renamed Genesis", folder: "01-genesis", tag: "genesis" };
  const environment = new nunjucks.Environment(new nunjucks.FileSystemLoader([
    path.resolve(__dirname, "../_input"),
    path.resolve(__dirname, "../_input/_includes"),
  ]));

  for (const tags of ["genesis", ["another-tag", "genesis"]]) {
    const data = {
      layout: "chapter.njk",
      tags,
      books: [book],
      title: "01",
      page: { url: "/custom/chapter/", inputPath: "example.md" },
      site: { title: "Mountain Tablets", description: "Example" },
    };
    const resolved = chapterBook(data);
    assert.strictEqual(resolved, book);
    const html = environment.render("_layouts/_base.njk", { ...data, chapterBook: resolved });
    assert.match(html, /<title>Renamed Genesis 01 \| Mountain Tablets<\/title>/);
    assert.match(html, /<h1>Renamed Genesis 01<\/h1>/);
    assert.match(html, /href="\/books\/01-genesis\/">Renamed Genesis<\/a>/);
    assert.match(html, /Chapter 01/);
  }

  assert.equal(chapterBook({ layout: "topic.njk" }), null);
  assert.throws(() => chapterBook({
    layout: "chapter.njk", tags: [], books: [book], page: { inputPath: "example.md" },
  }), /No book matches the tags for chapter "example.md"/);
});

test("meta descriptions prefer page descriptions and fall back to the site description", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const nunjucks = require("nunjucks");
  const layout = fs.readFileSync(path.resolve(__dirname, "../_input/_layouts/_base.njk"), "utf8");
  const descriptionTemplate = layout.match(/<meta name="description"[^>]*>/)[0];
  const site = { description: 'Site "description" & details' };

  for (const [data, expected] of [
    [{ description: 'Page "description" & details' }, "Page &quot;description&quot; &amp; details"],
    [{}, "Site &quot;description&quot; &amp; details"],
    [{ description: "" }, "Site &quot;description&quot; &amp; details"],
  ]) {
    assert.equal(
      nunjucks.renderString(descriptionTemplate, { site, ...data }),
      `<meta name="description" content="${expected}">`
    );
  }
});

test("sortByChapter sorts numerically without changing the source collection", () => {
  const filters = new Map();
  configureEleventy({
    addFilter(name, filter) {
      filters.set(name, filter);
    },
    addDataExtension() {},
    addCollection() {},
    addPassthroughCopy() {},
  });

  const chapters = [
    { data: { title: "10" } },
    { data: { title: "2" } },
    { data: { title: "1" } },
  ];
  const original = [...chapters];
  const sorted = filters.get("sortByChapter")(chapters);

  assert.deepEqual(sorted, [original[2], original[1], original[0]]);
  assert.deepEqual(chapters, original);
  assert.notStrictEqual(sorted, chapters);
});
