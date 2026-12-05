import type { FC } from 'react';

import type { BlogPost } from '../BlogPost.ts';

import { Page } from '../components/Page/Page.tsx';
import { Posts } from '../components/Posts/Posts.tsx';
import { getBlogPosts } from '../utils/getBlogPosts.ts';

interface Props {
  posts: BlogPost[];
}

const IndexPage: FC<Props> = ({ posts }) => (
  <Page
    description="Hey, I'm Josselin, a full-stack JavaScript developer 😄 Here are some posts where I give my opinion on code stuff 👨‍💻"
    title="Blog"
  >
    <Posts posts={posts} />
  </Page>
);

export default IndexPage;

export async function getPageProps(): Promise<Props> {
  const posts = await getBlogPosts();
  return { posts };
}

export function getPageSlugs(): Promise<string[]> {
  return Promise.resolve(['']);
}
