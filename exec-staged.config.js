const config = [
  {
    commands: ['oxlint', 'eslint'],
    regex: /\.(js|tsx?)$/,
  },
  {
    commands: ['prettier --write', 'git add'],
    regex: /\.(js|json|md|scss|tsx?|ya?ml)$/,
  },
];

// exec-staged loads its config with require(): this export name makes
// require(esm) return the array itself instead of the module namespace.
export { config as 'module.exports' };
