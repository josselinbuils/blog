import cn from 'classnames';
import { cloneElement, type FC, type ReactElement } from 'react';

import { withCSS } from '../withCSS/withCSS.tsx';
import styles, { cssMetadata } from './Page.module.scss';

interface Props {
  children: ReactElement<{ className?: string }>;
  description: string;
  title: string;
}

export const Page: FC<Props> = withCSS(
  ({ children: child, description, title }) => (
    <html lang="en">
      <head>
        <title>{title}</title>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <meta content={description} name="description" />
      </head>
      <body>
        {/* The theme toggle: its markup is kept as is */}
        {/* oxlint-disable jsx-a11y/no-aria-hidden-on-focusable, jsx-a11y/role-has-required-aria-props */}
        <input
          aria-hidden
          className={styles.lighting}
          role="switch"
          type="checkbox"
        />
        {/* oxlint-enable jsx-a11y/no-aria-hidden-on-focusable, jsx-a11y/role-has-required-aria-props */}
        {/* oxlint-disable-next-line @eslint-react/no-clone-element -- The theme toggle styles its next sibling */}
        {cloneElement(child, {
          className: cn(child.props.className, styles.main),
        })}
      </body>
    </html>
  ),
  cssMetadata,
);
