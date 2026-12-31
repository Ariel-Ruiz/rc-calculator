"""Measures where each hamster stands inside its image, so its feet can be put on the ground.
Run after adding a hamster image: python scripts/measure-hamsters.py   (needs Pillow)
feet = lowest visible point / image height, x = centre of the figure / image width."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / 'src'
out = {}
for f in sorted((ROOT / 'assets/hamsters').iterdir()):
    if f.suffix not in ('.gif', '.png'):
        continue
    im = Image.open(f)
    boxes = []
    for i in range(getattr(im, 'n_frames', 1)):
        im.seek(i)
        box = im.convert('RGBA').getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
        if box:
            boxes.append(box)
    w, h = im.size
    out[f.name] = {
        'feet': round(max(b[3] for b in boxes) / h, 3),
        'x': round((min(b[0] for b in boxes) + max(b[2] for b in boxes)) / 2 / w, 3),
    }
(ROOT / 'components/hamsters/sprites.json').write_text(json.dumps(out, indent=2) + '\n', encoding='utf-8')
print(len(out), 'images measured')
