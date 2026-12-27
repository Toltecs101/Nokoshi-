import { ask, listen } from './draw.js';
listen(m => postMessage(m)); onmessage = e => (e.data.ping ? postMessage({ ready: true }) : ask(e.data)); postMessage({ ready: true });
