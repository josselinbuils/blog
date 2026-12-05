import type { FC, ImgHTMLAttributes, JSX } from 'react';

import cn from 'classnames';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { getURL } from '../../utils/getURL.ts';
import { withCSS } from '../withCSS/withCSS.tsx';
import { Highlight } from './Hightlight/Hightlight.tsx';
import styles, { cssMetadata } from './Markdown.module.scss';

const components: Components = {
  a: ({ children, href = '' }) =>
    href.startsWith('/') ? (
      <a href={getURL(href)}>{children}</a>
    ) : (
      <a href={href} rel="noreferrer" target="_blank">
        {children}
      </a>
    ),
  code({ children, className }) {
    const language = /language-(\w+)/.exec(className ?? '')?.[1];

    // The content of a code block is a single text node
    return language !== undefined && typeof children === 'string' ? (
      <Highlight code={children.replace(/\n$/, '')} language={language} />
    ) : (
      <code>{children}</code>
    );
  },
  // The alt text can hold the attributes of the image, as JSON. React preloads
  // the images that are not lazy loaded.
  img: ({ alt: options = '', src }) => {
    let props: ImgHTMLAttributes<HTMLImageElement> = { alt: options };

    try {
      props = JSON.parse(options) as ImgHTMLAttributes<HTMLImageElement>;
    } catch {
      // Not JSON
    }
    // TODO manage srcSet and base url
    const url = typeof src === 'string' ? getURL(src) : undefined;

    return <img alt={props.alt} src={url} {...props} />;
  },
};

interface Props {
  children: string;
  className?: string;
  tag?: keyof JSX.IntrinsicElements;
}

export const Markdown: FC<Props> = withCSS<Props>(
  ({ children, className, tag: MarkdownTag = 'div' }) => (
    <MarkdownTag className={cn(styles.markdown, className)}>
      <ReactMarkdown components={components} remarkPlugins={[remarkGfm]}>
        {children}
      </ReactMarkdown>
    </MarkdownTag>
  ),
  cssMetadata,
);
