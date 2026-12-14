/**
 * Rehype plugin: a post image /blog-assets/.../<name>.gif with two or more frames becomes the first frame image
 * plus the frame list in data-gif-frames. The script in src/pages/blog/[slug].astro turns it into a player
 * (autoplay, step dots, arrows, pause on hover). The frame list comes from the GIF itself, so the rendered page
 * never depends on generated files (astro check renders and caches posts before the build makes them).
 * scripts/gif-frames.mjs writes the frame images, using gifManifest below for their names.
 */
import path from 'node:path';
import sharp from 'sharp';

const PUBLIC_DIR = path.resolve('public');
// A frame held this long is a scene the reader can step to. Shorter frames are motion between scenes.
const STEP_MS = 500;

export async function gifManifest(src) {
  const { pages = 1, delay = [], width, pageHeight, height } = await sharp(path.join(PUBLIC_DIR, src)).metadata();
  const dir = src.replace(/\.gif$/, '.frames');
  const frames = Array.from({ length: pages }, (_, i) => [
    `${dir}/${String(i + 1).padStart(2, '0')}.webp`,
    delay[i] || 100,
  ]);
  const steps = frames.flatMap(([, ms], i) => (ms >= STEP_MS ? [i] : []));
  return { width, height: pageHeight ?? height, frames, steps: steps.length ? steps : [0] };
}

export default function rehypeGifFrames() {
  return async (tree) => {
    const imgs = [];
    const visit = (node) => {
      if (!node || !Array.isArray(node.children)) return;
      for (const child of node.children) {
        const src = child.type === 'element' && child.tagName === 'img' ? child.properties?.src : null;
        if (typeof src === 'string' && src.startsWith('/blog-assets/') && src.endsWith('.gif')) imgs.push(child);
        visit(child);
      }
    };
    visit(tree);
    for (const img of imgs) {
      const { width, height, frames, steps } = await gifManifest(img.properties.src);
      if (frames.length < 2) continue;
      img.properties.src = frames[0][0];
      img.properties.width = width;
      img.properties.height = height;
      img.properties.dataGifFrames = JSON.stringify({ frames, steps });
    }
  };
}
