import type { FC } from 'react';

// React hoists the style to the head, once per id
export function withCSS<T extends object>(
  Component: FC<T>,
  { css, id }: { css: string; id: string },
): FC<T> {
  return (props) => (
    <>
      <style href={id} precedence="default">
        {css}
      </style>
      <Component {...props} />
    </>
  );
}
