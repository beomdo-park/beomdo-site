#!/usr/bin/env python3
"""Split blog GIFs into frame images for the frame player on post pages.

For public/blog-assets/<slug>/<name>.gif this writes <name>.frames/NN.webp (lossless, same pixels as the GIF)
and <name>.frames.json. The rehype plugin src/plugins/rehype-gif-frames.mjs reads the JSON at build time.

Usage:
  python3 scripts/gif-frames.py                 # every GIF under public/blog-assets
  python3 scripts/gif-frames.py path/to/a.gif   # only the given GIFs
"""
import json
import shutil
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
# A frame held this long is a scene the reader can step to. Shorter frames are motion between scenes.
STEP_MS = 500


def split(gif: Path) -> dict:
    out_dir = gif.with_suffix(".frames")
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir()
    url_dir = "/" + out_dir.relative_to(PUBLIC).as_posix()
    frames = []
    with Image.open(gif) as im:
        for i in range(im.n_frames):
            im.seek(i)
            name = f"{i + 1:02d}.webp"
            im.convert("RGB").save(out_dir / name, "WEBP", lossless=True, method=6)
            frames.append([f"{url_dir}/{name}", int(im.info.get("duration") or 100)])
        width, height = im.size
    steps = [i for i, (_, ms) in enumerate(frames) if ms >= STEP_MS] or [0]
    manifest = {"width": width, "height": height, "frames": frames, "steps": steps}
    gif.with_suffix(".frames.json").write_text(json.dumps(manifest, ensure_ascii=False) + "\n", encoding="utf-8")
    return manifest


def main() -> None:
    gifs = [Path(a).resolve() for a in sys.argv[1:]] or sorted((PUBLIC / "blog-assets").glob("*/*.gif"))
    for gif in gifs:
        m = split(gif)
        size = sum(f.stat().st_size for f in gif.with_suffix(".frames").iterdir())
        print(f"{gif.relative_to(PUBLIC)}: frames {len(m['frames'])}, steps {len(m['steps'])}, "
              f"webp {size // 1024} KiB (gif {gif.stat().st_size // 1024} KiB)")


main()
