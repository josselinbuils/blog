declare module '*.scss' {
  const styles: Record<string, string>;
  export const cssMetadata: { css: string; id: string };
  export default styles;
}

declare module '*.md' {
  export const content: string;
}

// Set by loaders/registerHotReload.js, in development only. Only var adds a
// property to globalThis.
/* oxlint-disable no-var */
declare var addFileParent:
  ((filePath: string, parentPath: string) => void) | undefined;
declare var clearFileCache: ((filePath: string) => void) | undefined;
/* oxlint-enable no-var */

// The CSS Modules plugins used by loaders/register.js ship no types
declare module 'icss-utils' {
  import type { Root } from 'postcss';

  export function extractICSS(root: Root): {
    icssExports: Record<string, string>;
    icssImports: Record<string, Record<string, string>>;
  };
}

declare module 'postcss-modules-local-by-default' {
  import type { PluginCreator } from 'postcss';

  const plugin: PluginCreator<{ mode: 'global' | 'local' | 'pure' }>;
  export default plugin;
}

declare module 'postcss-modules-scope' {
  import type { PluginCreator } from 'postcss';

  const plugin: PluginCreator<{
    generateScopedName: (name: string, path: string, css: string) => string;
  }>;
  export default plugin;
}
