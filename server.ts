import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createChatBondhuApp } from './server/app.ts';
import { hasPersistentJwtSecret } from './server/security.ts';

async function startServer() {
  const { app } = createChatBondhuApp();
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT || 3000);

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
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Chat Bondhu server running on http://0.0.0.0:${port}`);
  });
}

startServer();
