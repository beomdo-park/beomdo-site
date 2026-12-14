// Write the frame images of every blog GIF for the post frame player. Runs before `astro dev` and `astro build`
// (package.json), so the deploy CI makes them each time; the output is gitignored.
// public/blog-assets/<slug>/<name>.gif -> <name>.frames/NN.webp (lossless). A GIF whose frames are newer is skipped.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { gifManifest } from '../src/plugins/rehype-gif-frames.mjs';

const PUBLIC_DIR = path.resolve('public');
const ASSET_DIR = path.join(PUBLIC_DIR, 'blog-assets');

const gifs = fs.existsSync(ASSET_DIR)
  ? fs.readdirSync(ASSET_DIR, { recursive: true }).filter((f) => f.endsWith('.gif')).sort()
  : [];
let made = 0;
for (const rel of gifs) {
  const gif = path.join(ASSET_DIR, rel);
  const { frames } = await gifManifest('/' + path.relative(PUBLIC_DIR, gif).split(path.sep).join('/'));
  // Frames are written in order, so an up-to-date last frame means the whole set is done.
  const last = path.join(PUBLIC_DIR, frames.at(-1)[0]);
  if (frames.length < 2 || (fs.existsSync(last) && fs.statSync(last).mtimeMs >= fs.statSync(gif).mtimeMs)) continue;
  fs.rmSync(path.dirname(last), { recursive: true, force: true });
  fs.mkdirSync(path.dirname(last));
  for (const [i, [url]] of frames.entries()) {
    // GIF frames can be partial; libvips composites each page onto the previous ones, so this is the full frame.
    await sharp(gif, { page: i })
      .flatten({ background: '#ffffff' })
      .webp({ lossless: true, effort: 4 })
      .toFile(path.join(PUBLIC_DIR, url));
  }
  made++;
  console.log(`gif-frames: ${rel} -> ${frames.length} frames`);
}
console.log(`gif-frames: ${made} split, ${gifs.length - made} up to date or single frame`);
