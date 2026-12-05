import type { FC } from 'react';

import type { BlogPost } from '../../BlogPost.ts';

import packageFile from '../../../package.json' with { type: 'json' };
import { Markdown } from '../Markdown/Markdown.tsx';
import { withCSS } from '../withCSS/withCSS.tsx';
import styles, { cssMetadata } from './Post.module.scss';

export const Post: FC<Props> = withCSS(
  ({ post }) => (
    <Markdown className={styles.post} tag="article">{`\
[Posts](/)

${post.content}

## History

${post.history
  .map(
    ({ commitDate, commitHash, commitSubject }) =>
      `- [${commitSubject}](${packageFile.repository}/commit/${commitHash}) committed on ${commitDate}.`,
  )
  .join('\n')}
`}</Markdown>
  ),
  cssMetadata,
);

interface Props {
  post: BlogPost;
}
