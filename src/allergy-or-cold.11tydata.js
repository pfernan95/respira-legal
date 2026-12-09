// Per-language front matter for allergy-or-cold.njk. Functions rather than
// Nunjucks strings in eleventyComputed, so a title with an apostrophe or a
// quote is not HTML-escaped into the <title> and the meta description.
export default {
  eleventyComputed: {
    lang: (d) => d.P.lang,
    title: (d) => d.P.title,
    ogTitle: (d) => d.P.ogTitle,
    description: (d) => d.P.description,
  },
};
