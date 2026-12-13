"""Crop, upscale, enhance and audit Doce Estouro real photos from Instagram screenshots."""
import os
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

UP = "/home/antigravity/upload/85925e34-5410-40fc-b9f5-0b8d0c6b3143"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "img")
SCRATCH = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/226f50d0-ea9a-4b9b-a7cc-bc6939ac4151/scratch"
os.makedirs(OUT, exist_ok=True)
os.makedirs(SCRATCH, exist_ok=True)


def progressive_upscale(im: Image.Image, factor: float = 3.0625) -> Image.Image:
    """Two-stage Lanczos upscale (~1.75x -> subtle micro-sharpen -> ~1.75x) to avoid ringing."""
    step1_factor = factor ** 0.5
    w1, h1 = max(1, round(im.width * step1_factor)), max(1, round(im.height * step1_factor))
    im = im.resize((w1, h1), Image.Resampling.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=0.8, percent=45, threshold=2))
    w2, h2 = max(1, round(im.width * step1_factor)), max(1, round(im.height * step1_factor))
    im = im.resize((w2, h2), Image.Resampling.LANCZOS)
    return im


def enhance_food_photo(im: Image.Image) -> Image.Image:
    """Gastronomic color, microcontrast and crispness enhancement."""
    # Blend 30% of subtle autocontrast to deepen blacks & clean highlights
    auto = ImageOps.autocontrast(im, cutoff=0.4)
    im = Image.blend(im, auto, 0.30)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=80, threshold=3))
    im = ImageEnhance.Color(im).enhance(1.13)
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Brightness(im).enhance(1.02)
    return im


def load_shot(num: str) -> Image.Image:
    return Image.open(os.path.join(UP, f"Captura_de_Tela_({num}).png")).convert("RGB")


def extract_logo(shots: dict) -> Image.Image:
    """Detect the inner white/dark-bordered logo circle inside Instagram story ring on screenshot 47."""
    s47 = shots["47"]
    dark_xs, dark_ys = [], []
    for y in range(122, 208):
        for x in range(292, 378):
            r, g, b = s47.getpixel((x, y))
            if r < 115 and g < 115 and b < 115 and max(r, g, b) - min(r, g, b) < 25:
                dark_xs.append(x)
                dark_ys.append(y)

    cx = (min(dark_xs) + max(dark_xs)) / 2.0
    cy = (min(dark_ys) + max(dark_ys)) / 2.0
    radius = max(max(dark_xs) - min(dark_xs), max(dark_ys) - min(dark_ys)) / 2.0
    # Crop inside the white gap before Instagram's story ring (r_logo ≈ 39.5px, white margin extends ~7px)
    side = round((radius + 4.5) * 2)
    x0 = round(cx - side / 2)
    y0 = round(cy - side / 2)
    crop = s47.crop((x0, y0, x0 + side, y0 + side))
    print(f"Logo detected center=({cx:.1f}, {cy:.1f}) r={radius:.1f} crop=({x0},{y0},{x0+side},{y0+side})")

    # 4x progressive upscale
    up = crop.resize((crop.width * 2, crop.height * 2), Image.Resampling.LANCZOS)
    up = up.filter(ImageFilter.UnsharpMask(radius=0.7, percent=40, threshold=2))
    up = up.resize((up.width * 2, up.height * 2), Image.Resampling.LANCZOS)
    up = up.filter(ImageFilter.UnsharpMask(radius=1.1, percent=65, threshold=2))
    up = ImageEnhance.Color(up).enhance(1.08)
    up = ImageEnhance.Contrast(up).enhance(1.05)

    # Anti-aliased circular mask at 4x supersampling
    w, h = up.size
    mask_hi = Image.new("L", (w * 4, h * 4), 0)
    draw = ImageDraw.Draw(mask_hi)
    margin = 12
    draw.ellipse((margin, margin, w * 4 - margin, h * 4 - margin), fill=255)
    mask = mask_hi.resize((w, h), Image.Resampling.LANCZOS)

    rgba = up.convert("RGBA")
    rgba.putalpha(mask)
    dest = os.path.join(OUT, "logo-doce-estouro.png")
    rgba.save(dest, optimize=True)
    print(f"Saved logo-doce-estouro.png {rgba.size}")
    return rgba


def inpaint_whatsapp_play_icon(tile: Image.Image) -> Image.Image:
    """Cover ONLY the small Instagram reel play icon at x=w-20..w-2, y=3..18
    using the solid light-green WhatsApp message bubble background directly to its left."""
    im = tile.copy()
    w, _ = im.size
    # In 49, x=853..861 (tile x=159..167, i.e., w-25..w-17) is pure solid WhatsApp bubble green
    strip = im.crop((w - 25, 2, w - 18, 22))
    for offset in (w - 18, w - 11, w - 7):
        im.paste(strip, (offset, 2))
    return im


# Crop specs: (shot_num, filename, (x0, y0, x1, y1), optional_post_fn)
CROPS = [
    ("48", "baldes-dupla.jpg", (320, 154, 503, 272), None),
    ("48", "pistache-chocolate-macro.jpg", (320, 362, 503, 493), None),
    ("48", "kit-natal-lacos.jpg", (719, 129, 858, 242), None),
    ("49", "kit-natal-mix.jpg", (133, 94, 316, 234), None),
    ("49", "balde-nutella-ninho.jpg", (133, 353, 316, 484), None),
    ("49", "pote-brigadeiro-laco.jpg", (320, 362, 503, 535), None),
    ("49", "baldes-pistache-topo.jpg", (507, 362, 690, 535), None),
    ("49", "depoimento-whatsapp.jpg", (694, 72, 878, 316), inpaint_whatsapp_play_icon),
    ("50", "sacola-delivery.jpg", (320, 76, 503, 260), None),
    ("50", "lembrancinha-buque-kraft.jpg", (694, 70, 878, 173), None),
    ("50", "lembrancinha-kits-elegantes.jpg", (694, 176, 878, 297), None),
    ("50", "mini-donuts.jpg", (320, 302, 422, 466), None),
    ("50", "pote-bala-brigadeiro.jpg", (698, 328, 852, 472), None),
    ("51", "balas-gourmet-dupla.jpg", (133, 146, 316, 315), None),
    ("51", "pipoca-morango-ninho.jpg", (320, 70, 503, 316), None),
    ("51", "lembrancinha-cones-coloridos.jpg", (507, 104, 690, 316), None),
    ("51", "lembrancinha-laco-lilas.jpg", (133, 364, 316, 535), None),
    ("51", "lembrancinha-minnie.jpg", (507, 364, 690, 535), None),
    ("51", "pipoca-ninho-laco-verde.jpg", (694, 320, 878, 476), None),
    ("48", "story-sabores-balde.jpg", (507, 102, 690, 330), None),
]


def build_contact_sheet(items):
    """Create a labeled contact sheet in scratch/ for visual inspection."""
    cols = 4
    cell_w, cell_h = 340, 320
    pad = 16
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell_w + (cols + 1) * pad, rows * cell_h + (rows + 1) * pad), (28, 20, 16))
    draw = ImageDraw.Draw(sheet)

    for idx, (label, path) in enumerate(items):
        r, c = divmod(idx, cols)
        x = pad + c * (cell_w + pad)
        y = pad + r * (cell_h + pad)
        # Checkerboard background for transparent PNGs
        draw.rectangle((x, y, x + cell_w, y + cell_h - 32), fill=(52, 42, 36))
        im = Image.open(path)
        thumb = ImageOps.contain(im.convert("RGBA"), (cell_w - 8, cell_h - 44), Image.Resampling.LANCZOS)
        tx = x + (cell_w - thumb.width) // 2
        ty = y + (cell_h - 32 - thumb.height) // 2
        sheet.paste(thumb, (tx, ty), thumb if thumb.mode == "RGBA" else None)
        draw.text((x + 6, y + cell_h - 24), f"{label} ({im.width}x{im.height})", fill=(245, 225, 195))

    out_path = os.path.join(SCRATCH, "crop_review.jpg")
    sheet.save(out_path, quality=90)
    print(f"Saved contact sheet: {out_path}")


def main():
    shots = {num: load_shot(num) for num in ["47", "48", "49", "50", "51"]}
    extract_logo(shots)

    produced = [("logo-doce-estouro.png", os.path.join(OUT, "logo-doce-estouro.png"))]
    for shot_num, fname, box, post_fn in CROPS:
        tile = shots[shot_num].crop(box)
        if post_fn is not None:
            tile = post_fn(tile)
        up = progressive_upscale(tile, factor=3.0625)
        out = enhance_food_photo(up)
        dest = os.path.join(OUT, fname)
        out.save(dest, quality=92, optimize=True, progressive=True)
        print(f"Saved {fname}: raw={tile.size} -> final={out.size}")
        produced.append((fname, dest))

    build_contact_sheet(produced)


if __name__ == "__main__":
    main()
