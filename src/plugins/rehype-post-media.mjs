/**
 * Rehype plugin for post media written in plain markdown (how to write them: WRITING.md, "글에 넣는 시각자료"):
 *
 *   ![설명](/blog-assets/slug/demo.mp4)                 -> autoplaying, muted, looping <video> (also .webm)
 *   ![설명](/blog-assets/slug/run.cast)                 -> terminal recording player (asciinema), script in [slug].astro
 *   ![수정 전](a.svg "compare") ![수정 후](b.svg "compare") -> before/after slider, when the two sit in one paragraph
 *   ## 참고 자료  (or ## References)                     -> that section folded into a quiet <details>, closed
 *
 * Everything else is left alone, so posts without these patterns render exactly as before.
 */

const isEl = (n, tag) => n?.type === 'element' && (!tag || n.tagName === tag);
const isBlank = (n) => n?.type === 'text' && !n.value.trim();
const text = (n) => (n.type === 'text' ? n.value : (n.children ?? []).map(text).join(''));

function mediaFor(img) {
  const src = img.properties?.src;
  if (typeof src !== 'string' || !src.startsWith('/blog-assets/')) return null;
  const alt = img.properties.alt ?? '';
  if (/\.(mp4|webm)$/i.test(src)) {
    return {
      type: 'element',
      tagName: 'video',
      properties: {
        className: ['post-video'],
        src,
        autoPlay: true,
        muted: true,
        loop: true,
        playsInline: true,
        preload: 'metadata',
        ariaLabel: alt || undefined,
      },
      children: [],
    };
  }
  if (/\.cast$/i.test(src)) {
    return {
      type: 'element',
      tagName: 'span',
      properties: { className: ['cast-player'], dataCast: src, role: 'img', ariaLabel: alt || '터미널 녹화' },
      children: [
        {
          type: 'element',
          tagName: 'a',
          properties: { href: src, className: ['cast-fallback'] },
          children: [{ type: 'text', value: `터미널 녹화 보기${alt ? `: ${alt}` : ''}` }],
        },
      ],
    };
  }
  return null;
}

/** A paragraph holding exactly two images titled "compare" (and only whitespace besides) becomes a slider. */
function compareFor(p) {
  const imgs = p.children.filter((c) => isEl(c, 'img'));
  if (imgs.length !== 2 || !p.children.every((c) => isEl(c, 'img') || isBlank(c))) return null;
  if (!imgs.every((i) => i.properties?.title === 'compare')) return null;
  const [before, after] = imgs.map((i) => {
    // draggable=false: a mouse drag on an image would otherwise start the browser's own image drag and cancel ours.
    const { title: _, ...props } = i.properties;
    return { ...i, properties: { ...props, draggable: 'false' } };
  });
  const label = (img, side) => ({
    type: 'element',
    tagName: 'span',
    properties: { className: ['compare-label', `compare-label-${side}`] },
    children: [{ type: 'text', value: img.properties.alt ?? '' }],
  });
  after.properties.className = ['compare-after'];
  return {
    type: 'element',
    tagName: 'div',
    properties: { className: ['compare'], dataCompare: '' },
    children: [before, after, label(before, 'before'), label(after, 'after')],
  };
}

function foldReferences(root) {
  const kids = root.children;
  const at = kids.findIndex((n) => isEl(n, 'h2') && /^(참고\s*자료|references?)$/i.test(text(n).trim()));
  if (at < 0) return;
  let end = kids.findIndex((n, i) => i > at && isEl(n, 'h2'));
  if (end < 0) end = kids.length;
  const body = kids.slice(at + 1, end);
  const count = body.reduce((s, n) => s + (isEl(n, 'ol') || isEl(n, 'ul') ? n.children.filter((c) => isEl(c, 'li')).length : 0), 0);
  // The count sits beside the heading, not inside it, so the heading text (and its id and TOC entry) stays as written.
  const countBadge = {
    type: 'element',
    tagName: 'span',
    properties: { className: ['post-refs-count'], ariaHidden: 'true' },
    children: [{ type: 'text', value: count ? String(count) : '' }],
  };
  const details = {
    type: 'element',
    tagName: 'details',
    properties: { className: ['post-refs'] },
    children: [
      { type: 'element', tagName: 'summary', properties: {}, children: [kids[at], countBadge] },
      { type: 'element', tagName: 'div', properties: { className: ['post-refs-body'] }, children: body },
    ],
  };
  kids.splice(at, end - at, details);
}

export default function rehypePostMedia() {
  return (tree) => {
    const visit = (node) => {
      if (!Array.isArray(node?.children)) return;
      node.children = node.children.map((child) => {
        if (isEl(child, 'p')) {
          const slider = compareFor(child);
          if (slider) return slider;
        }
        if (isEl(child, 'img')) return mediaFor(child) ?? child;
        visit(child);
        return child;
      });
    };
    visit(tree);
    foldReferences(tree);
  };
}
