/**
 * Rehype plugin: a post image /blog-assets/.../<name>.gif that has <name>.frames.json next to it
 * (written by scripts/gif-frames.py) becomes the first frame image plus the frame list in data-gif-frames.
 * The script in src/pages/blog/[slug].astro turns it into a player (autoplay, step dots, arrows, pause on hover).
 * Without the JSON the GIF stays as it is.
 */
import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_DIR = path.resolve('public');

export default function rehypeGifFrames() {
  return (tree) => {
    const visit = (node) => {
      if (!node || !Array.isArray(node.children)) return;
      for (const child of node.children) {
        const src = child.type === 'element' && child.tagName === 'img' ? child.properties?.src : null;
        if (typeof src === 'string' && src.startsWith('/blog-assets/') && src.endsWith('.gif')) {
          const json = path.join(PUBLIC_DIR, src.replace(/\.gif$/, '.frames.json'));
          if (fs.existsSync(json)) {
            const manifest = JSON.parse(fs.readFileSync(json, 'utf-8'));
            child.properties.src = manifest.frames[0][0];
            child.properties.width = manifest.width;
            child.properties.height = manifest.height;
            child.properties.dataGifFrames = JSON.stringify({ frames: manifest.frames, steps: manifest.steps });
          }
        }
        visit(child);
      }
    };
    visit(tree);
  };
}
