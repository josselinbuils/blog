// @ts-check

// Lets Node.js import the TypeScript, SCSS module and Markdown sources
// directly. The hooks run synchronously in the main thread, so the hot reload
// hooks can share state with the dev server.

import { extractICSS } from 'icss-utils';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import url from 'node:url';
import { transformSync } from 'oxc-transform';
import postcss from 'postcss';
import localByDefault from 'postcss-modules-local-by-default';
import scope from 'postcss-modules-scope';
import * as sass from 'sass';

import paths from '../paths.json' with { type: 'json' };
import { generateHash } from './generateHash.js';

const isProduction = process.env.NODE_ENV === 'production';
const distPath = path.join(process.cwd(), paths.DIST_DIR);
const distAssetsPath = path.join(process.cwd(), paths.DIST_ASSETS_DIR);

/** @type {Record<string, (filePath: string) => string>} */
const compilers = {
  '.md': compileMarkdown,
  '.scss': compileSCSSModule,
  '.ts': compileTypeScript,
  '.tsx': compileTypeScript,
};

registerHooks({
  load(urlString, context, nextLoad) {
    if (urlString.startsWith('file:')) {
      const filePath = url.fileURLToPath(urlString);
      const compile = compilers[path.extname(filePath)];

      if (compile !== undefined) {
        return {
          format: 'module',
          shortCircuit: true,
          source: compile(filePath),
        };
      }
    }
    return nextLoad(urlString, context);
  },
});

/**
 * Exports the content of a post, with its images copied to the dist assets
 * under a hashed name.
 * @param {string} filePath
 */
function compileMarkdown(filePath) {
  const markdown = fs.readFileSync(filePath, 'utf8').replaceAll(
    /(!\[[^\]]+]\()([^)]+)\)/g,
    /** @type {(match: string, start: string, src: string) => string} */
    (_, start, src) => {
      const imagePath = path.join(path.dirname(filePath), src);
      const { ext, name } = path.parse(imagePath);
      const content = fs.readFileSync(imagePath);
      const assetPath = path.join(
        distAssetsPath,
        `${name}.${generateHash(content)}${ext}`,
      );

      fs.mkdirSync(distAssetsPath, { recursive: true });
      fs.writeFileSync(assetPath, content);

      return `${start}/${path.relative(distPath, assetPath)})`;
    },
  );

  return `export const content = ${JSON.stringify(markdown)};\n`;
}

/**
 * Exports the class names and the CSS, that the pages inline.
 * @param {string} filePath
 */
function compileSCSSModule(filePath) {
  const id = path.relative(process.cwd(), filePath);
  const { css, loadedUrls } = sass.compile(filePath);

  for (const loadedUrl of loadedUrls) {
    if (
      loadedUrl.protocol === 'file:' &&
      loadedUrl.pathname !== url.pathToFileURL(filePath).pathname
    ) {
      globalThis.addFileParent?.(url.fileURLToPath(loadedUrl), filePath);
    }
  }

  const { root } = postcss([
    localByDefault({ mode: 'local' }),
    scope({
      generateScopedName: (name) =>
        isProduction
          ? // A class name cannot start with a digit
            generateHash(`${id}\0${name}`).replace(/^\d/, '_$&')
          : `${name}_${generateHash(id)}`,
    }),
  ]).process(css, { from: filePath });
  const { icssExports } = extractICSS(root);

  return `\
export default ${JSON.stringify(icssExports)};
export const cssMetadata = ${JSON.stringify({ css: `${root.toString()}\n`, id })};
`;
}

/** @param {string} filePath */
function compileTypeScript(filePath) {
  const { code, errors, map } = transformSync(
    filePath,
    fs.readFileSync(filePath, 'utf8'),
    { sourcemap: true, target: 'es2024' },
  );

  if (errors.length > 0) {
    throw new Error(
      `Unable to transpile ${filePath}:\n${errors
        .map(({ codeframe, message }) => codeframe ?? message)
        .join('\n')}`,
    );
  }
  return `${code}//# sourceMappingURL=data:application/json;base64,${Buffer.from(
    JSON.stringify(map),
  ).toString('base64')}\n`;
}
