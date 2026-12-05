const getBooks = require("./_input/_data/books.js");
const {
  resolveVerseRef,
  groupVerses,
  flattenVerseReferences,
  normalizeVerseEntry,
} = require("./lib/verseRefs.js");

module.exports = function(eleventyConfig) {
  // Add slugify filter
  eleventyConfig.addFilter("slugify", function(value) {
    if (!value) return "";
    return value
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-');
  });

  // Add sortByChapter filter - sorts chapters numerically by title
  eleventyConfig.addFilter("sortByChapter", function(collection) {
    if (!collection || !Array.isArray(collection)) return [];
    return collection.sort((a, b) => {
      const aNum = parseInt(a.data.title) || 0;
      const bNum = parseInt(b.data.title) || 0;
      return aNum - bNum;
    });
  });

  // Add findIndex filter - finds the index of a page in a collection by URL
  eleventyConfig.addFilter("findIndex", function(collection, url) {
    return collection.findIndex(item => item.url === url);
  });

  // Excludes a book's own index page (layout book.njk) from its chapter
  // collection. Must run BEFORE sortByChapter - a book index's title (e.g.
  // "Genesis", "1 Samuel") is not a chapter number and can collide with or
  // precede real chapter numbers once parsed, corrupting the sort.
  eleventyConfig.addFilter("onlyChapters", function(collection) {
    if (!collection || !Array.isArray(collection)) return [];
    return collection.filter(item => item.data.layout !== "book.njk");
  });

  // Finds a book's own index page (layout book.njk) within its tag collection.
  eleventyConfig.addFilter("findBookIndex", function(collection) {
    if (!collection || !Array.isArray(collection)) return null;
    return collection.find(item => item.data.layout === "book.njk") || null;
  });

  // Resolves a human-readable verse reference (e.g. "2 Timothy 2:25") from a
  // topic file into the matching chapter page and a verse-anchor URL. A ref
  // that doesn't parse/resolve yet (a chapter-only placeholder, a typo)
  // returns null instead of failing the whole build - topic.njk renders it
  // as plain, unlinked text.
  eleventyConfig.addFilter("resolveVerseRef", function(ref, books, collections) {
    try {
      return resolveVerseRef(ref, books, tag => collections[tag]);
    } catch (err) {
      console.warn(`resolveVerseRef: ${err.message}`);
      return null;
    }
  });

  // Normalizes a topic's `verses:` frontmatter (flat list, or a mapping of
  // group name -> list of refs) into [{ group, refs }], so topic.njk can
  // render both forms the same way.
  eleventyConfig.addFilter("groupVerses", groupVerses);

  // Normalizes one verses: list item - a plain reference string, or an
  // { ref, note, targets? } object - preserving optional directed targets.
  eleventyConfig.addFilter("normalizeVerseEntry", normalizeVerseEntry);

  // Add split filter - splits a string into an array
  eleventyConfig.addFilter("split", function(value, separator) {
    if (!value) return [];
    return value.toString().split(separator || ',');
  });

  // Extract h2 headings from HTML content
  eleventyConfig.addFilter("extractH2s", function(content) {
    if (!content) return [];
    const h2Regex = /<h2[^>]*>(.*?)<\/h2>/gi;
    const matches = [];
    let match;
    while ((match = h2Regex.exec(content)) !== null) {
      matches.push(match[1].replace(/<[^>]*>/g, '').trim());
    }
    return matches;
  });

  // Add IDs to h2 headings in content
  eleventyConfig.addFilter("addH2Ids", function(content) {
    if (!content) return content;
    return content.replace(/<h2([^>]*)>(.*?)<\/h2>/gi, function(match, attrs, text) {
      const plainText = text.replace(/<[^>]*>/g, '').trim();
      const id = plainText.toLowerCase().trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');
      // Only add ID if not already present
      if (attrs.includes('id=')) {
        return match;
      }
      return `<h2${attrs} id="${id}">${text}</h2>`;
    });
  });

  eleventyConfig.addPassthroughCopy("./_input/css/");

  // Reverse index: chapter URL -> topics that touch it, each with the
  // *other* chapters sharing that topic. Computed once at build time from
  // topic files' hand-authored "verses" lists - chapters never hand-maintain
  // their own back-links to topics.
  eleventyConfig.addCollection("chapterTopics", function(collectionApi) {
    const books = getBooks();
    const topics = collectionApi
      .getFilteredByTag("topic")
      .filter(topic => topic.data.layout !== "topics.njk");

    const entries = [];
    for (const topic of topics) {
      for (const { ref } of flattenVerseReferences(topic.data.verses)) {
        let resolved;
        try {
          resolved = resolveVerseRef(ref, books, tag => collectionApi.getFilteredByTag(tag));
        } catch (err) {
          // A ref that doesn't parse/resolve yet (a chapter-only
          // placeholder, a typo) is skipped here rather than failing the
          // whole build - it just doesn't appear in any chapter's "Topics
          // in this chapter" block until it's fixed and the ref resolves.
          console.warn(`Topic "${topic.inputPath}": ${err.message}`);
          continue;
        }
        entries.push({ topic, resolved });
      }
    }

    const byChapter = {};
    for (const entry of entries) {
      const { topic, resolved } = entry;
      const chapterUrl = resolved.chapterUrl;

      const otherChapters = entries
        .filter(e => e.topic === topic && e.resolved.chapterUrl !== chapterUrl)
        .map(e => ({ url: e.resolved.chapterUrl, label: e.resolved.label }))
        .filter((c, i, arr) => arr.findIndex(x => x.url === c.url) === i);

      if (!byChapter[chapterUrl]) byChapter[chapterUrl] = [];
      byChapter[chapterUrl].push({
        topicTitle: topic.data.title,
        topicUrl: topic.url,
        verseUrl: resolved.url,
        otherChapters,
      });
    }
    return byChapter;
  });

  return {
	dir: {
		input: "_input",
		output: "_output",
		includes: "_includes",
		layouts: "_layouts"
	}
  };
};
