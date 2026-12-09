import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, relative, join } from 'node:path';
const dist = resolve(process.argv[2] || 'dist');
const template = await readFile(new URL('./sw-template.js', import.meta.url), 'utf8');
async function walk(dir) {
  const files = [];
  for (const item of await readdir(dir, {withFileTypes:true})) {
    const path = join(dir,item.name);
    if (item.isDirectory()) files.push(...await walk(path));
    else if (item.isFile()) files.push(relative(dist,path).split('\\').join('/'));
    else throw new Error(`Unexpected build entry: ${path}`);
  }
  return files;
}
const files = (await walk(dist)).filter(path => path !== 'sw.js').sort();
for (const required of ['index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png']) {
  if (!files.includes(required)) throw new Error(`Missing required asset: ${required}`);
}
if (!files.some(path => path.startsWith('assets/') && path.endsWith('.js'))) throw new Error('Missing JS bundle');
const hash = createHash('sha256').update(template);
let size = 0;
for (const file of files) {
  const data = await readFile(join(dist,file));
  hash.update(JSON.stringify([file,data.length])).update(data);
  size += (await stat(join(dist,file))).size;
}
if (size > 16 * 1024 * 1024) throw new Error(`CP08.5 precache exceeds 16 MiB: ${size} bytes`);
const id = hash.digest('hex');
const paths = files.map(path => path.split('/').map(encodeURIComponent).join('/'));
await writeFile(join(dist,'sw.js'), `const BUILD_ID = ${JSON.stringify(id)};\nconst ASSETS = ${JSON.stringify(paths)};\n${template}`);
console.log(`Native PWA: ${files.length} precache entries, ${(size/1024).toFixed(2)} KiB, revision ${id.slice(0,12)}`);
