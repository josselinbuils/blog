import express from 'express';

import paths from '../paths.json' with { type: 'json' };
import { HotReloadServer } from './utils/hotReload/HotReloadServer.ts';

const HTTP_PORT = 3000;
const HTTP_PREFIX = process.env.HTTP_PREFIX ?? '';
const WS_PORT = 3001;

process.env.NODE_ENV = 'development';

process.on('unhandledRejection', (error) => {
  console.error(error);
});

const hotReloadServer = new HotReloadServer({ port: WS_PORT });

express()
  .use((_, res, next) => {
    res.header('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    next();
  })
  .use(
    HTTP_PREFIX || '/',
    express.static(paths.DIST_DIR, {
      cacheControl: false,
      extensions: ['html'],
    }),
    async (req, res, next) => {
      // Pages are built on demand, once requested
      if (await hotReloadServer.tryToBuildPage(req.path)) {
        res.redirect(307, req.originalUrl);
      } else {
        next();
      }
    },
  )
  .listen(HTTP_PORT, () => {
    console.log(
      `Dev server started on http://localhost:${HTTP_PORT}${HTTP_PREFIX}`,
    );
  });
