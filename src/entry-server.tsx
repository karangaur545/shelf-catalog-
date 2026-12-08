import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { App } from './App';
import { InitialDataProvider } from './data/initialData';
import { routerFuture } from './routerFuture';
import { loadRouteData } from './data/loaders';
import { renderHead } from './lib/meta';

export async function render(url: string) {
  const { data, meta, status } = await loadRouteData(url);

  const html = renderToString(
    <StrictMode>
      <InitialDataProvider value={data}>
        <StaticRouter location={url} future={routerFuture}>
          <App />
        </StaticRouter>
      </InitialDataProvider>
    </StrictMode>,
  );

  return { html, head: renderHead(meta), data, status };
}
