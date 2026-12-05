import fs from 'node:fs/promises';
import path from 'node:path';

import paths from '../../paths.json' with { type: 'json' };
import {
  generateHashedAsset,
  type HashedAsset,
} from './generateHashedAsset.ts';

const publicAbsolutePath = path.join(process.cwd(), paths.PUBLIC_DIR);

export async function generateHashedAssets(): Promise<HashedAsset[]> {
  const entries = await Array.fromAsync(
    fs.glob('**/*', { cwd: publicAbsolutePath, withFileTypes: true }),
  );
  return Promise.all(
    entries
      .filter((entry) => entry.isFile())
      .map((entry) =>
        generateHashedAsset(path.join(entry.parentPath, entry.name)),
      ),
  );
}
