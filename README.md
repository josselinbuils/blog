# blog

Static blog, rendered with React on Node.js and served by nginx.

## Development

Requires Node.js 26.14 or later (see `.nvmrc`) and pnpm, whose version comes from `packageManager` in `package.json`.

```bash
pnpm install
pnpm dev     # http://localhost:3000, pages rebuilt and reloaded on change
pnpm build   # dist/, minified when NODE_ENV=production
pnpm lint
```

Node.js runs the TypeScript, SCSS module and Markdown sources directly through the hooks of `loaders/`.

## Docker

```bash
docker build --build-arg HTTP_PREFIX=/blog --tag blog .
docker run --publish 3000:3000 blog
```
