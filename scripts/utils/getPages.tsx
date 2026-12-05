import type { FC, ReactNode } from 'react';

import fs from 'node:fs/promises';
import path from 'node:path';
import url from 'node:url';

const pagesDir = path.join(process.cwd(), 'src/pages');

export interface Page {
  factory: () => Promise<ReactNode>;
  slug: string;
}

interface PageModule {
  default: FC<any>;
  getPageProps: (slug: string) => Promise<object>;
  getPageSlugs: () => Promise<string[]>;
}

export async function getPages(): Promise<Page[]> {
  const pageURLs = (await Array.fromAsync(fs.glob('*.tsx', { cwd: pagesDir })))
    .toSorted()
    .map((filename) => url.pathToFileURL(path.join(pagesDir, filename)).href);

  const pages = await Promise.all(
    pageURLs.map(async (pageURL) => {
      const { getPageSlugs } = (await import(pageURL)) as PageModule;
      const slugs = await getPageSlugs();

      return slugs.map((slug) => ({
        // Imported again on each build, to get the changes in development
        async factory() {
          const { default: Component, getPageProps } = (await import(
            pageURL
          )) as PageModule;
          return <Component {...await getPageProps(slug)} />;
        },
        slug,
      }));
    }),
  );
  return pages.flat();
}
