import fs from 'node:fs/promises';
import path from 'node:path';

import paths from '../paths.json' with { type: 'json' };
import { generateHashedAssets } from './utils/generateHashedAssets.ts';
import { getPages } from './utils/getPages.tsx';
import { renderPage } from './utils/renderPage.tsx';

const distAbsolutePath = path.join(process.cwd(), paths.DIST_DIR);

await fs.rm(distAbsolutePath, { force: true, recursive: true });

const [assets, pages] = await Promise.all([generateHashedAssets(), getPages()]);

await Promise.all(
  pages.map(async ({ factory, slug }) =>
    fs.writeFile(
      path.join(distAbsolutePath, `${slug || 'index'}.html`),
      await renderPage(await factory(), assets),
    ),
  ),
);
