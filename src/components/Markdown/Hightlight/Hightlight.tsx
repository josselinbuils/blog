import type { FC } from 'react';

import { withCSS } from '../../withCSS/withCSS.tsx';
import { highlightCode } from './highlightCode.ts';
import styles, { cssMetadata } from './Hightlight.module.scss';

export const Highlight: FC<Props> = withCSS(
  ({ code, language }) => (
    <code
      className={styles.highlight}
      // oxlint-disable-next-line react/no-danger -- Prism escapes the code
      dangerouslySetInnerHTML={{ __html: highlightCode(code, language) }}
    />
  ),
  cssMetadata,
);

interface Props {
  code: string;
  language: string;
}
