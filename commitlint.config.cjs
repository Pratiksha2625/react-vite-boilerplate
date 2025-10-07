module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Allow longer lines in the commit body to avoid wrapping errors
    'body-max-line-length': [2, 'always', 200],
  },
};


