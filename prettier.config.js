/** @type {import('prettier').Config} */
export default {
  overrides: [
    {
      // The code samples of the posts are shown as written
      files: ['*.md'],
      options: { embeddedLanguageFormatting: 'off' },
    },
  ],
  singleQuote: true,
};
