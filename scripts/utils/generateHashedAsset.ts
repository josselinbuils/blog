import fs from 'node:fs/promises';
import path from 'node:path';

import { generateHash } from '../../loaders/generateHash.js';
import paths from '../../paths.json' with { type: 'json' };

const distAbsolutePath = path.join(process.cwd(), paths.DIST_DIR);
const publicAbsolutePath = path.join(process.cwd(), paths.PUBLIC_DIR);

export interface HashedAsset {
  fromRelativeURL: string;
  toRelativeURL: string;
}

export async function generateHashedAsset(
  absolutePath: string,
): Promise<HashedAsset> {
  const extension = path.extname(absolutePath);
  const relativePath = path.relative(publicAbsolutePath, absolutePath);
  const content = await fs.readFile(absolutePath);
  const newAbsolutePath = path.join(
    distAbsolutePath,
    `assets/${relativePath.slice(0, -extension.length)}.${generateHash(content)}${extension}`,
  );

  await fs.mkdir(path.dirname(newAbsolutePath), { recursive: true });
  await fs.writeFile(newAbsolutePath, content);

  return {
    fromRelativeURL: `/${relativePath}`,
    toRelativeURL: `/${path.relative(distAbsolutePath, newAbsolutePath)}`,
  };
}
