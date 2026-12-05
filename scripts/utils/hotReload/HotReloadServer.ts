import { watch } from 'chokidar';
import fs from 'node:fs/promises';
import path from 'node:path';
import { styleText } from 'node:util';
import { type ServerOptions, WebSocketServer } from 'ws';

import type { HotReloadAction } from './HotReloadAction.ts';

import paths from '../../../paths.json' with { type: 'json' };
import {
  generateHashedAsset,
  type HashedAsset,
} from '../generateHashedAsset.ts';
import { generateHashedAssets } from '../generateHashedAssets.ts';
import { getPages, type Page } from '../getPages.tsx';
import { renderPage } from '../renderPage.tsx';

const distAbsolutePath = path.join(process.cwd(), paths.DIST_DIR);

export class HotReloadServer extends WebSocketServer {
  private assets: HashedAsset[] = [];
  private readonly clientPathnames: string[] = [];
  private pages: Page[] = [];
  private queue = Promise.resolve();

  constructor(options: ServerOptions) {
    super(options);

    this.on('connection', (client) => {
      client.on('message', (data) => {
        try {
          const action = JSON.parse(
            (data as Buffer).toString(),
          ) as HotReloadAction;

          if (action.type === 'setClientPathname') {
            const { clientPathnames } = this;
            const { pathname } = action.payload;

            clientPathnames.push(pathname);

            client.on('close', () => {
              clientPathnames.splice(clientPathnames.indexOf(pathname), 1);
            });
          }
        } catch (error) {
          console.error('Unable to parse client message:', error);
        }
      });
    });

    void this.enqueue(async () => {
      const startTime = Date.now();

      console.log('Build core...');

      await fs.rm(distAbsolutePath, { force: true, recursive: true });
      this.assets = await generateHashedAssets();
      this.pages = await getPages();

      const watchOptions = { cwd: process.cwd(), ignoreInitial: true };
      const reloadAsset = (filePath: string) => {
        void this.enqueue(() => this.reloadAsset(filePath));
      };
      const reloadSourceFile = (filePath: string) => {
        void this.enqueue(() => this.reloadSourceFile(filePath));
      };

      watch(paths.PUBLIC_DIR, watchOptions)
        .on('add', reloadAsset)
        .on('change', reloadAsset)
        .on('unlink', reloadAsset);

      watch(paths.SRC_DIR, watchOptions)
        .on('add', reloadSourceFile)
        .on('change', reloadSourceFile)
        .on('unlink', reloadSourceFile);

      logSuccess(startTime);
    });
  }

  tryToBuildPage(pathname: string): Promise<boolean> {
    return this.enqueue(async () => {
      const page = this.pages.find(({ slug }) => `/${slug}` === pathname);

      if (page === undefined) {
        return false;
      }
      return this.buildPage(page);
    });
  }

  private async buildPage({ factory, slug }: Page): Promise<boolean> {
    const startTime = Date.now();

    console.log(`Build page: /${slug}`);

    try {
      await fs.writeFile(
        path.join(distAbsolutePath, `${slug || 'index'}.html`),
        await renderPage(await factory(), this.assets),
      );
      logSuccess(startTime);
      this.sendToClients({
        payload: { pathname: `/${slug}` },
        type: 'reloadPage',
      });
      return true;
    } catch (error) {
      const stack = error instanceof Error ? error.stack : String(error);
      console.error(styleText('red', `Build error: ${stack}`));
      this.sendToClients(`build error:\n\n${stack}`);
      return false;
    }
  }

  /** Runs the tasks one after the other. */
  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const result = this.queue.then(task);
    this.queue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  private getUniquePathnames(): string[] {
    return [...new Set(this.clientPathnames)];
  }

  private async reloadAsset(relativeFilePath: string): Promise<void> {
    const asset = this.assets.find(({ fromRelativeURL }) =>
      relativeFilePath.endsWith(fromRelativeURL),
    );

    if (asset !== undefined) {
      const { toRelativeURL } = asset;

      await fs.rm(path.join(distAbsolutePath, toRelativeURL), { force: true });
      this.assets.splice(this.assets.indexOf(asset), 1);

      console.log(`Removed ${path.join(paths.DIST_DIR, toRelativeURL)}`);
    }

    if (await exists(relativeFilePath)) {
      const newAsset = await generateHashedAsset(
        path.join(process.cwd(), relativeFilePath),
      );
      this.assets.push(newAsset);

      console.log(
        `Created ${path.join(paths.DIST_DIR, newAsset.toRelativeURL)}`,
      );
    }

    for (const pathname of this.getUniquePathnames()) {
      this.sendToClients({ payload: { pathname }, type: 'reloadPage' });
    }
  }

  private async reloadSourceFile(relativeFilePath: string): Promise<void> {
    globalThis.clearFileCache?.(path.join(process.cwd(), relativeFilePath));

    for (const pathname of this.getUniquePathnames()) {
      const page = this.pages.find(({ slug }) => `/${slug}` === pathname);

      if (page !== undefined) {
        await this.buildPage(page);
      }
    }
  }

  private sendToClients(data: HotReloadAction | string): void {
    const message = JSON.stringify(
      typeof data === 'string' ? { payload: data, type: 'message' } : data,
    );

    for (const client of this.clients) {
      if (client.readyState === client.OPEN) {
        client.send(message);
      }
    }
  }
}

async function exists(filePath: string): Promise<boolean> {
  return fs.access(filePath).then(
    () => true,
    () => false,
  );
}

function logSuccess(startTime: number): void {
  console.log(
    styleText('green', 'Build success'),
    `${(Date.now() - startTime) / 1000}s`,
  );
}
