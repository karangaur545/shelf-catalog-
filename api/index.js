// Vercel serverless entry: the same Express SSR app that `npm start` runs locally.
// vercel.json sends every request that isn't a static file here.
export { default } from '../server.js';
