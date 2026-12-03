import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public" / "icons"
ROOT.mkdir(parents=True, exist_ok=True)


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int, pixels: bytes) -> None:
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    raw = b"".join(b"\x00" + pixels[y * size * 4 : (y + 1) * size * 4] for y in range(size))
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def inside(px: float, py: float, poly: list[tuple[float, float]]) -> bool:
    # Fan of triangles from the first point.
    ax, ay = poly[0]
    for index in range(1, len(poly) - 1):
        bx, by = poly[index]
        cx, cy = poly[index + 1]
        den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if den == 0:
            continue
        wa = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den
        wb = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den
        wc = 1 - wa - wb
        if wa >= -0.001 and wb >= -0.001 and wc >= -0.001:
            return True
    return False


def render(size: int, inset: float) -> bytes:
    scale = size / 64
    shift = (1 - inset) / 2
    def p(x: float, y: float) -> tuple[float, float]:
        return ((shift * 64 + x * inset) * scale, (shift * 64 + y * inset) * scale)

    shapes = [
        ([(32, 8), (44, 32), (32, 28), (20, 32)], (255, 231, 196, 255)),
        ([(56, 32), (32, 44), (36, 32), (32, 20)], (126, 219, 208, 255)),
        ([(32, 56), (20, 32), (32, 36), (44, 32)], (245, 180, 0, 255)),
        ([(8, 32), (32, 20), (28, 32), (32, 44)], (142, 176, 255, 255)),
    ]
    shapes = [([p(x, y) for x, y in poly], color) for poly, color in shapes]
    center = p(32, 32)
    radius = 5 * inset * scale
    coral = (255, 106, 61, 255)
    out = bytearray()
    for y in range(size):
        for x in range(size):
            color = coral
            px, py = x + 0.5, y + 0.5
            for poly, paint in shapes:
                if inside(px, py, poly):
                    color = paint
                    break
            if (px - center[0]) ** 2 + (py - center[1]) ** 2 <= radius ** 2:
                color = (255, 255, 255, 255)
            out += bytes(color)
    return bytes(out)


write_png(ROOT / "icon-192.png", 192, render(192, 1))
write_png(ROOT / "icon-512.png", 512, render(512, 1))
write_png(ROOT / "icon-maskable.png", 512, render(512, 0.72))
write_png(ROOT / "apple-touch-icon.png", 180, render(180, 0.86))
print("wrote", ROOT)
