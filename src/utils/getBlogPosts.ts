import path from 'node:path';
import url from 'node:url';
import getReadingTime from 'reading-time';

import type { BlogPost } from '../BlogPost.ts';

import { getPostDescription } from './getPostDescription.ts';
import { getPostFiles } from './getPostFiles.ts';
import { getPostHistory } from './getPostHistory.ts';
import { getPostSlug } from './getPostSlug.ts';
import { getPostTitle } from './getPostTitle.ts';

const postsDir = path.join(process.cwd(), 'src/posts');
let postsPromise: Promise<BlogPost[]> | undefined;

export async function getBlogPosts(): Promise<BlogPost[]> {
  if (postsPromise === undefined || process.env.NODE_ENV === 'development') {
    postsPromise = getPostFiles().then((files) =>
      Promise.all(
        files.map(async (filename) => {
          const { content } = (await import(
            url.pathToFileURL(path.join(postsDir, filename)).href
          )) as { content: string };
          const description = getPostDescription(content);
          const history = getPostHistory(filename);
          const readingTime = getReadingTime(content).text;
          const slug = getPostSlug(filename);
          const title = getPostTitle(content);

          return { content, description, history, readingTime, slug, title };
        }),
      ),
    );
  }
  return postsPromise;
}
