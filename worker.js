import { onRequest } from './functions/api/forum.js';
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/forum' || path === '/api/forum/') return onRequest({request, env});
    return env.ASSETS.fetch(request);
  }
};
