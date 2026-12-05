import type { ReactNode } from 'react';

import { minify } from 'html-minifier-terser';
import { renderToStaticMarkup } from 'react-dom/server';

import type { HashedAsset } from './generateHashedAsset.ts';

import { HotReloadClient } from './hotReload/HotReloadClient.tsx';

export async function renderPage(
  content: ReactNode,
  assets: HashedAsset[],
): Promise<string> {
  const rendered = assets.reduce(
    (markup, { fromRelativeURL, toRelativeURL }) =>
      markup.replaceAll(fromRelativeURL, toRelativeURL),
    `<!DOCTYPE html>${renderToStaticMarkup(
      <>
        {process.env.NODE_ENV === 'development' && <HotReloadClient />}
        {content}
      </>,
    )}`,
  );

  return process.env.NODE_ENV === 'production'
    ? minify(rendered, { collapseWhitespace: true, minifyCSS: true })
    : rendered;
}
