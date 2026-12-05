// @ts-check

// Development only: once a source file changes, the next import of it, or of a
// file importing it, gets a new URL and so a fresh module.

import { registerHooks } from 'node:module';
import path from 'node:path';
import url from 'node:url';

import paths from '../paths.json' with { type: 'json' };

const sourceDirPath = path.join(process.cwd(), paths.SRC_DIR);
/** @type {Map<string, Set<string>>} */
const dependencyMap = new Map();
/** @type {Set<string>} */
const pathsToClear = new Set();
/** @type {Map<string, string>} */
const overrides = new Map();

globalThis.addFileParent = addFileParent;
globalThis.clearFileCache = clearFileCache;

registerHooks({
  resolve(specifier, context, nextResolve) {
    const result = nextResolve(specifier, context);

    if (!result.url.startsWith('file:')) {
      return result;
    }
    const filePath = url.fileURLToPath(result.url);

    if (context.parentURL?.startsWith('file:')) {
      addFileParent(filePath, url.fileURLToPath(context.parentURL));
    }

    if (pathsToClear.has(filePath)) {
      const newUrl = `${result.url}?id=${Math.random().toString(36).slice(3)}`;

      console.log(`Reload ${path.relative(process.cwd(), filePath)}`);
      pathsToClear.delete(filePath);
      overrides.set(result.url, newUrl);
    }
    const override = overrides.get(result.url);

    return override === undefined ? result : { ...result, url: override };
  },
});

/**
 * @param {string} filePath
 * @param {string} parentPath
 */
function addFileParent(filePath, parentPath) {
  if (filePath.startsWith(sourceDirPath)) {
    const parents = dependencyMap.get(filePath) ?? new Set();
    parents.add(parentPath);
    dependencyMap.set(filePath, parents);
  }
}

/** @param {string} filePath */
function clearFileCache(filePath) {
  if (!pathsToClear.has(filePath)) {
    pathsToClear.add(filePath);
    dependencyMap.get(filePath)?.forEach(clearFileCache);
  }
}
