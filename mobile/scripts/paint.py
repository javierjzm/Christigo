"""Prepara los cuadros que se pintan: el dibujo a lápiz y un trozo a color por cada día de la etapa.

Uso, desde mobile/:  pip install numpy opencv-python-headless pillow
                     python scripts/paint.py [etapa ...]

Lee src/data/paintings.json y assets/art/. Escribe assets/paint/ y src/lib/paint-images.ts.

En paintings.json cada etapa tiene su cuadro y sus trozos, en el orden en que se pintan, con lo más
importante al final. Un trozo es su nombre, tal como sigue a "Hoy pintas", y las elipses que ocupa: centro x,
centro y, radio x, radio y, en tanto por ciento. El trozo sin elipses se queda con todo lo demás.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent.parent
ART, OUT = HERE / "assets/art", HERE / "assets/paint"
LONG = 1080  # lado largo, en píxeles
PLAN = json.loads((HERE / "src/data/paintings.json").read_text(encoding="utf8"))


def sketch(image):
    """Dibujo a lápiz sobre papel."""
    gray = cv2.createCLAHE(1.6, (6, 6)).apply(cv2.cvtColor(image, cv2.COLOR_RGB2GRAY))
    gray = cv2.bilateralFilter(cv2.medianBlur(gray, 3), 9, 45, 9)
    size = max(5, image.shape[1] // 90) | 1
    blur = cv2.GaussianBlur(255 - gray, (0, 0), size / 2.2).astype(float)
    line = np.clip(gray * 256.0 / (256 - blur), 0, 255)
    tone = 255 - (255 - cv2.GaussianBlur(gray, (0, 0), 3).astype(float)) * 0.13
    line = np.clip(np.clip(255 - (255 - line) * 1.25, 0, 255) * tone / 255, 95, 255)
    line = np.clip(95 + (line - 95) * 1.22, 0, 255)
    return np.dstack([line, line, line * 0.992]).astype(np.uint8)


def without_islands(owner, count):
    """Las manchas sueltas pasan al trozo que tienen al lado."""
    loose = np.zeros(owner.shape, np.uint8)
    for n in range(count):
        _, labels, stats, _ = cv2.connectedComponentsWithStats((owner == n).astype(np.uint8))
        areas = stats[1:, cv2.CC_STAT_AREA]
        for k in np.flatnonzero((areas < owner.size * 0.012) & (areas < areas.max())):
            loose[labels == k + 1] = 1
    _, near = cv2.distanceTransformWithLabels(loose, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    of_label = np.zeros(near.max() + 1, owner.dtype)
    of_label[near[loose == 0]] = owner[loose == 0]
    return of_label[near]


def masks(parts, width, height, seed):
    """Reparte el cuadro entero entre los trozos. Cada uno se mete un poco en los de al lado, así que juntos lo
    tapan todo se pinten en el orden en que se pinten."""
    rng = np.random.default_rng(seed)

    def noise(step_x, step_y):
        grid = rng.random((height // step_y + 2, width // step_x + 2)).astype(np.float32)
        return cv2.resize(grid, (width, height), interpolation=cv2.INTER_CUBIC) - 0.5

    y, x = np.mgrid[0:height, 0:width].astype(np.float32)
    x, y = x * 100 / width, y * 100 / height
    rough = noise(110, 80) * 0.5 + noise(48, 16) * 0.32
    far = []
    for _, *ovals in parts:
        far.append(np.min([np.hypot((x - cx) / rx, (y - cy) / ry) for cx, cy, rx, ry in ovals], axis=0) + rough if ovals else np.ones_like(x))
    owner = without_islands(np.argmin(far, axis=0), len(parts))
    reach = max(width, height) * 0.02
    for n in range(len(parts)):
        away = cv2.distanceTransform((owner != n).astype(np.uint8), cv2.DIST_L2, 5) + noise(26, 9) * reach * 0.7
        yield np.where(owner == n, 1, np.clip(1.25 - away / reach, 0, 1))


def paint(job):
    seed, stage = job
    plan = PLAN[stage]
    image = Image.open(ART / f"{plan['art']}.jpg").convert("RGB")
    image.thumbnail((LONG, LONG), Image.LANCZOS)
    color = np.asarray(image)
    folder = OUT / stage
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.glob("*.webp"):
        old.unlink()
    Image.fromarray(sketch(color)).save(folder / "dibujo.webp", quality=52, method=4)
    for i, mask in enumerate(masks(plan["parts"], image.width, image.height, seed)):
        alpha = (mask * 255).round().astype(np.uint8)
        Image.fromarray(np.dstack([color, alpha])).save(folder / f"{i + 1}.webp", quality=74, alpha_quality=60, method=4)


def main():
    only = sys.argv[1:]
    cv2.setNumThreads(1)
    with ProcessPoolExecutor(4) as pool:
        list(pool.map(paint, [(n + 4, stage) for n, stage in enumerate(PLAN) if not only or stage in only]))

    lines = ["// Generado por scripts/paint.py. No editar a mano.", "", "export const PAINT_IMAGES: Record<string, { sketch: number; parts: number[] }> = {"]
    for stage, plan in PLAN.items():
        parts = ", ".join(f'require("../../assets/paint/{stage}/{i + 1}.webp")' for i in range(len(plan["parts"])))
        lines.append(f'  "{stage}": {{ sketch: require("../../assets/paint/{stage}/dibujo.webp"), parts: [{parts}] }},')
    (HERE / "src/lib/paint-images.ts").write_text("\n".join([*lines, "};", ""]), encoding="utf8", newline="\n")
    print(f"{sum(f.stat().st_size for f in OUT.rglob('*.webp')) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
