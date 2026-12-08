// Small Express server for SSR, following the official Vite SSR guide.
// dev:  `npm run dev:ssr` -> Vite in middleware mode, hot reload, SSR on every request
// prod: `npm run build && npm start` -> static assets + prebuilt server bundle
import fs from 'node:fs/promises';
import express from 'express';

const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 5173;

const app = express();
app.disable('x-powered-by');

/** @type {import('vite').ViteDevServer | undefined} */
let vite;
let prodTemplate = '';
let prodRender;

if (!isProduction) {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  app.use(vite.middlewares);
} else {
  // index:false so "/" is server-rendered, not served as the static index.html
  app.use('/assets', express.static('dist/client/assets', { immutable: true, maxAge: '1y' }));
  app.use(express.static('dist/client', { index: false }));
  prodTemplate = await fs.readFile('./dist/client/index.html', 'utf-8');
  prodRender = (await import('./dist/server/entry-server.js')).render;
}

/** JSON inside <script>: escape "<" so "</script>" in product text can't break out. */
const serialize = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

app.use('*', async (req, res) => {
  const url = req.originalUrl;
  try {
    let template;
    let render;
    if (vite) {
      template = await vite.transformIndexHtml(url, await fs.readFile('./index.html', 'utf-8'));
      render = (await vite.ssrLoadModule('/src/entry-server.tsx')).render;
    } else {
      template = prodTemplate;
      render = prodRender;
    }

    const { html, head, data, status } = await render(url);

    const page = template
      .replace('<!--app-head-->', head)
      .replace('<!--app-html-->', html)
      .replace('<!--app-data-->', `<script>window.__INITIAL_DATA__=${serialize(data)}</script>`);

    res.status(status).set({ 'Content-Type': 'text/html' }).end(page);
  } catch (err) {
    vite?.ssrFixStacktrace(err);
    console.error(err);
    res.status(500).end(isProduction ? 'Internal Server Error' : String(err?.stack ?? err));
  }
});

app.listen(port, () => {
  console.log(`Shelf (${isProduction ? 'production' : 'dev'} SSR) on http://localhost:${port}`);
});
