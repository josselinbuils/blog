import fs from 'node:fs/promises';
import path from 'node:path';

export async function getPostFiles(): Promise<string[]> {
  const postsDir = path.join(process.cwd(), 'src/posts');
  return (
    await Array.fromAsync(fs.glob('**/*.md', { cwd: postsDir }))
  ).toSorted();
}
