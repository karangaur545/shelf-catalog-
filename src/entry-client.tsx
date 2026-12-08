import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { InitialDataProvider } from './data/initialData';
import { routerFuture } from './routerFuture';

const container = document.getElementById('root')!;
const initialData = window.__INITIAL_DATA__;

const tree = (
  <StrictMode>
    <InitialDataProvider value={initialData ?? {}}>
      <BrowserRouter future={routerFuture}>
        <App />
      </BrowserRouter>
    </InitialDataProvider>
  </StrictMode>
);

// Server-rendered (npm start / dev:ssr): hydrate the existing HTML.
// Plain Vite (npm run dev): there is no server HTML, so render from scratch.
if (initialData) hydrateRoot(container, tree);
else createRoot(container).render(tree);
