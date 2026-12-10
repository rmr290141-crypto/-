import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createChatBondhuApp } from './server/app.ts';
import { hasPersistentJwtSecret } from './server/security.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const { app } = createChatBondhuApp();
  const isProd = process.env.NODE_ENV === 'production';
  const parsedPort = Number(process.env.PORT || 3000);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 3000;

  if (!hasPersistentJwtSecret()) {
    console.warn(
      '[Chat Bondhu] CHAT_BONDHU_JWT_SECRET is not set (16+ chars); using ephemeral in-memory signing key for this process.',
    );
  }

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distAssetsDir = path.join(distDir, 'src', 'assets');
    const fallbackSrcAssetsDir = path.resolve(__dirname, 'src', 'assets');

    app.use(
      express.static(distDir, {
        index: 'index.html',
        maxAge: '1h',
      }),
    );

    if (!fs.existsSync(distAssetsDir) && fs.existsSync(fallbackSrcAssetsDir)) {
      app.use('/src/assets', express.static(fallbackSrcAssetsDir, { maxAge: '1d' }));
    }

    app.get('*', (req, res) => {
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/assets/') ||
        req.path.startsWith('/src/assets/') ||
        /\.[a-z0-9]{2,8}$/i.test(req.path)
      ) {
        res.status(404).send('Not found');
        return;
      }

      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexFile);
      } else {
        res.status(503).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Chat Bondhu server running on http://0.0.0.0:${port}`);
  });
}

startServer();
