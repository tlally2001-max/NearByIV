import { mkdir, copyFile, writeFile } from 'node:fs/promises';
const backend = process.env.AMPLIFY_BACKEND_URL;
const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
if (!backend || !key) throw Error('Missing AWS backend binding. Create/link the Amplify backend and redeploy.');
const url = new URL(backend);
if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
  throw Error('Backend endpoint must use HTTPS.');
}
if (url.username || url.password || url.search || url.hash) throw Error('Invalid backend endpoint.');
await mkdir('dist', { recursive: true });
for (const file of ['index.html', 'app.mjs', 'api.mjs', 'style.css', 'robots.txt']) {
  await copyFile(file, 'dist/' + file);
}
await writeFile('dist/config.mjs', 'export default ' + JSON.stringify({ backend: url.toString().replace(/\/+$/, ''), key }) + ';\n');
