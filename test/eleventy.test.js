const assert = require("node:assert/strict");
const test = require("node:test");
const configureEleventy = require("../.eleventy.js");

test("book pages count and link only chapters, with or without a book index", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const nunjucks = require("nunjucks");
  const matter = require("gray-matter");
  const layout = matter(fs.readFileSync(path.resolve(__dirname, "../_input/_layouts/book.njk"), "utf8")).content;
  const environment = new nunjucks.Environment(new nunjucks.FileSystemLoader(
    path.resolve(__dirname, "../_input/_includes")
  ));
  configureEleventy({
    addFilter(name, filter) { environment.addFilter(name, filter); },
    addDataExtension() {},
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
    const chapterList = html.match(/<nav class="chapter-list"[\s\S]*?<\/nav>/)[0];
    assert.deepEqual([...chapterList.matchAll(/<a href="([^"]+)">\s*([^<]+?)\s*<\/a>/g)]
      .map(([, href, title]) => ({ href, title })), [
      { href: "/book/01/", title: "1" },
      { href: "/book/02/", title: "2" },
    ]);
  }
});

test("topic breadcrumbs link to Topics without duplicating the topics index", () => {
  const path = require("node:path");
  const nunjucks = require("nunjucks");
  const environment = new nunjucks.Environment(new nunjucks.FileSystemLoader(
    path.resolve(__dirname, "../_input/_includes")
  ));
  for (const [layout, url, title, expected] of [
    ["topic.njk", "/topics/example/", "Example", ["/", "/topics/"]],
    ["topics.njk", "/topics/", "Topics", ["/"]],
    ["home.njk", "/", "Mountain Tablets", []],
  ]) {
    const html = environment.render("breadcrumbs.njk", { layout, page: { url }, title });
    assert.deepEqual([...html.matchAll(/href="([^"]+)"/g)].map(match => match[1]), expected);
    if (url !== "/") {
      assert.match(html, /aria-current="page"/);
      assert(html.includes(title));
    }
  }
});

test("book and chapter layouts share a picker with the index and numerically sorted, unpadded chapter links", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const nunjucks = require("nunjucks");
  const matter = require("gray-matter");
  const environment = new nunjucks.Environment(new nunjucks.FileSystemLoader(
    path.resolve(__dirname, "../_input/_includes")
  ));
  configureEleventy({
    addFilter(name, filter) { environment.addFilter(name, filter); },
    addDataExtension() {},
    addPassthroughCopy() {},
  });
  const index = { url: "/books/19-psalms/", data: { layout: "book.njk", title: "Psalms" } };
  const chapters = ["010", "002", "001"].map(fileSlug => ({
    url: `${index.url}${fileSlug}/`, fileSlug,
    data: { layout: "chapter.njk", title: Number(fileSlug) },
  }));
  for (const layout of ["book", "chapter"]) {
    const template = matter(fs.readFileSync(
      path.resolve(__dirname, `../_input/_layouts/${layout}.njk`), "utf8"
    )).content;
    for (const current of [index, ...chapters]) {
      const html = environment.renderString(template, {
        tags: ["psalms"],
        chapterBook: layout === "chapter" ? { tag: "psalms" } : null,
        collections: { psalms: [chapters[0], index, ...chapters.slice(1)] },
        page: { url: current.url },
        content: "",
      });
      const picker = html.match(/<nav class="navigation chapter-picker"[\s\S]*?<\/nav>/)?.[0];
      assert(picker, `${layout}: missing picker`);
      assert.match(picker, /<details>/);
      assert.deepEqual([...picker.matchAll(/<a href="([^"]+)"([^>]*)>([^<]+)<\/a>/g)]
        .map(([, href, attrs, label]) => ({ href, label, current: attrs.includes('aria-current="page"') })), [
        { href: index.url, label: "Psalms index", current: current === index },
        ...[...chapters].reverse().map(chapter => ({
          href: chapter.url, label: `Chapter ${Number(chapter.fileSlug)}`, current: chapter === current,
        })),
      ]);
    }
  }
});

test("the homepage identifies book indexes by layout rather than filename or path", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const nunjucks = require("nunjucks");
  const matter = require("gray-matter");
  const layout = matter(fs.readFileSync(path.resolve(__dirname, "../_input/_layouts/home.njk"), "utf8")).content;
  const environment = new nunjucks.Environment();
  configureEleventy({
    addFilter(name, filter) { environment.addFilter(name, filter); },
    addDataExtension() {},
    addPassthroughCopy() {},
  });
  const html = environment.renderString(layout, {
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
  const matter = require("gray-matter");
  const environment = new nunjucks.Environment(new nunjucks.FileSystemLoader([
    path.resolve(__dirname, "../_input"),
    path.resolve(__dirname, "../_input/_includes"),
  ]));
  configureEleventy({
    addFilter(name, filter) { environment.addFilter(name, filter); },
    addDataExtension() {},
    addPassthroughCopy() {},
  });
  const chapterLayout = matter(fs.readFileSync(
    path.resolve(__dirname, "../_input/_layouts/chapter.njk"), "utf8"
  )).content;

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
    assert.match(html, /<title>Renamed Genesis 1 \| Mountain Tablets<\/title>/);
    // Chapter pages draw their own header, so the base layout adds no <h1>.
    assert.doesNotMatch(html, /<h1/);
    assert.match(html, /<body class="site-page page-chapter">/);

    const chapterHtml = environment.renderString(chapterLayout, {
      ...data, chapterBook: resolved, collections: {}, content: "",
    });
    assert.match(chapterHtml, /<h1 class="page-title"><span class="page-title-main">Renamed Genesis<\/span> <span class="page-title-muted">1<\/span><\/h1>/);
    assert.match(chapterHtml, /href="\/books\/01-genesis\/">Renamed Genesis<\/a>/);
    assert.match(chapterHtml, /Chapter 1\s*<\/li>/);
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

test("computed topic lookup uses global books after collections exist and refreshes on rebuild", async t => {
  const fs = require("node:fs");
  const os = require("node:os");
  const path = require("node:path");
  const { default: Eleventy } = await import("@11ty/eleventy");
  const computed = require("../_input/_data/eleventyComputed.js");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "geistbuch-computed-topics-"));
  const files = ["one.njk", "two.njk", "topic-1.njk", "topic-2.njk"];
  t.after(() => {
    for (const file of files) {
      if (fs.existsSync(path.join(dir, file))) fs.unlinkSync(path.join(dir, file));
    }
    fs.rmdirSync(dir);
  });
  const body = "{% for item in chapterTopicsByUrl[page.url] %}{{ item.topicTitle }}|{{ item.topicUrl }}{% endfor %}";
  for (const [index, file] of files.slice(0, 2).entries()) {
    fs.writeFileSync(path.join(dir, file),
      `---\ntitle: ${index + 1}\ntags: custom\npermalink: /chapters/${file.slice(0, -4)}/\n---\n${body}`);
  }
  const writeTopic = chapter => fs.writeFileSync(path.join(dir, `topic-${chapter}.njk`),
    `---\ntitle: Custom Topic\ntags: topic\npermalink: /topic/\nverses:\n  - all_verses:\n      - ref: Custom Book ${chapter}:1\n---\n`);
  writeTopic(1);
  const options = {
    configPath: false,
    quietMode: true,
    config(config) {
      config.addGlobalData("books", [{ title: "Custom Book", tag: "custom", folder: "custom" }]);
      config.addGlobalData("eleventyComputed", computed);
    },
  };
  async function checkPages(current, previous) {
    const pages = await new Eleventy(dir, path.join(dir, "_output"), options).toJSON();
    assert.equal(pages.find(page => page.url === `/chapters/${current}/`).content.trim(),
      "Custom Topic|/topic/");
    assert.equal(pages.find(page => page.url === `/chapters/${previous}/`).content.trim(), "");
  }
  await checkPages("one", "two");
  fs.unlinkSync(path.join(dir, "topic-1.njk"));
  writeTopic(2);
  await checkPages("two", "one");
});
