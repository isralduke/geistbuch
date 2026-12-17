module.exports = {
  chapterBook(data) {
    if (data.layout !== "chapter.njk") return null;

    const tags = Array.isArray(data.tags) ? data.tags : [data.tags];
    const book = data.books.find(book => tags.includes(book.tag));
    if (!book) {
      throw new Error(`No book matches the tags for chapter "${data.page.inputPath}"`);
    }
    return book;
  },
};
