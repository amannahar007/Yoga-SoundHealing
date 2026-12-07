"""Generate transparent logo PNGs, lotus mark, favicons, app icons, and OG image
strictly from the original client logo file without redrawing or altering shapes.
"""

from pathlib import Path
import shutil
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DESIGN_SOURCE = ROOT / "design" / "source"
PUBLIC_DIR = ROOT / "public"
BRAND_DIR = PUBLIC_DIR / "brand"

GREEN_RGB = np.array([12, 49, 36], dtype=np.float32)  # #0C3124
CREAM_RGB = (235, 220, 191)  # #EBDCBF


def load_source_image() -> Image.Image:
    png_path = DESIGN_SOURCE / "logo-original.png"
    jpg_path = DESIGN_SOURCE / "logo-original.jpg"
    if png_path.exists():
        return Image.open(png_path).convert("RGB")
    if jpg_path.exists():
        return Image.open(jpg_path).convert("RGB")
    raise FileNotFoundError(
        "Missing design/source/logo-original.png (or logo-original.jpg)."
    )


def extract_alpha(rgb_crop: Image.Image) -> Image.Image:
    """Extract clean anti-aliased alpha for monochrome #0C3124 logo on cream background."""
    arr = np.array(rgb_crop, dtype=np.float32)
    # Estimate local cream background from outer 4px border median to avoid JPEG drift
    border_pixels = np.concatenate(
        [
            arr[:4, :, :].reshape(-1, 3),
            arr[-4:, :, :].reshape(-1, 3),
            arr[:, :4, :].reshape(-1, 3),
            arr[:, -4:, :].reshape(-1, 3),
        ],
        axis=0,
    )
    bg = np.median(border_pixels, axis=0)
    vec = bg - GREEN_RGB
    denom = float(np.dot(vec, vec))
    diff = bg[None, None, :] - arr
    proj = np.sum(diff * vec[None, None, :], axis=2) / denom
    alpha = np.clip(proj, 0.0, 1.0)
    # Suppress tiny JPEG compression ripples (<5% alpha) cleanly
    alpha = np.where(alpha < 0.055, 0.0, (alpha - 0.055) / (1.0 - 0.055))
    alpha = np.clip(alpha, 0.0, 1.0)
    alpha_u8 = np.round(alpha * 255.0).astype(np.uint8)

    rgba = np.zeros((arr.shape[0], arr.shape[1], 4), dtype=np.uint8)
    rgba[..., 0] = int(GREEN_RGB[0])
    rgba[..., 1] = int(GREEN_RGB[1])
    rgba[..., 2] = int(GREEN_RGB[2])
    rgba[..., 3] = alpha_u8
    return Image.fromarray(rgba, mode="RGBA")


def find_bounds(rgba: Image.Image, min_alpha: int = 16) -> tuple[int, int, int, int]:
    alpha = np.array(rgba)[..., 3]
    ys, xs = np.where(alpha >= min_alpha)
    if len(xs) == 0 or len(ys) == 0:
        raise ValueError("No foreground pixels detected in logo.")
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def pad_and_save_scales(rgba_tight: Image.Image, prefix: str, pad: int) -> Image.Image:
    w, h = rgba_tight.size
    padded = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    padded.paste(rgba_tight, (pad, pad), rgba_tight)

    pw, ph = padded.size
    # Native resolution serves as 3x so we never upscale raster graphics
    s3 = padded
    s2 = padded.resize(
        (max(1, round(pw * 2 / 3)), max(1, round(ph * 2 / 3))),
        Image.Resampling.LANCZOS,
    )
    s1 = padded.resize(
        (max(1, round(pw / 3)), max(1, round(ph / 3))),
        Image.Resampling.LANCZOS,
    )
    s1.save(BRAND_DIR / f"{prefix}-1x.png", optimize=True)
    s2.save(BRAND_DIR / f"{prefix}-2x.png", optimize=True)
    s3.save(BRAND_DIR / f"{prefix}-3x.png", optimize=True)
    print(f"{prefix}: 1x={s1.size}, 2x={s2.size}, 3x={s3.size}")
    return s3


def fit_square_canvas(
    mark: Image.Image, size: int, padding_ratio: float, bg_rgb: tuple[int, int, int] | None
) -> Image.Image:
    bg = (bg_rgb[0], bg_rgb[1], bg_rgb[2], 255) if bg_rgb else (0, 0, 0, 0)
    canvas = Image.new("RGBA", (size, size), bg)
    target = max(1, round(size * (1.0 - 2.0 * padding_ratio)))
    mw, mh = mark.size
    scale = min(target / mw, target / mh)
    nw, nh = max(1, round(mw * scale)), max(1, round(mh * scale))
    resized = mark.resize((nw, nh), Image.Resampling.LANCZOS)
    ox = (size - nw) // 2
    oy = (size - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def main() -> None:
    BRAND_DIR.mkdir(parents=True, exist_ok=True)
    src = load_source_image()
    rgba_all = extract_alpha(src)

    # Full logo bounds
    x0, y0, x1, y1 = find_bounds(rgba_all)
    full_tight = rgba_all.crop((x0, y0, x1, y1))
    pad = max(8, round(full_tight.height * 0.08))
    full_3x = pad_and_save_scales(full_tight, "logo-full", pad)

    # Split lotus vs wordmark+tagline by vertical transparent gap
    alpha_sub = np.array(full_tight)[..., 3]
    col_has = (alpha_sub >= 16).any(axis=0)
    gap_start = None
    for x in range(len(col_has)):
        if not col_has[x]:
            # Check gap width >= 8px
            end = x
            while end < len(col_has) and not col_has[end]:
                end += 1
            if end - x >= 8 and x > full_tight.width * 0.15 and x < full_tight.width * 0.40:
                gap_start = (x + end) // 2
                break
    if gap_start is None:
        raise RuntimeError("Could not detect clear gap between lotus mark and wordmark.")

    # Lotus mark tight crop
    lotus_slice = full_tight.crop((0, 0, gap_start, full_tight.height))
    lx0, ly0, lx1, ly1 = find_bounds(lotus_slice)
    lotus_tight = lotus_slice.crop((lx0, ly0, lx1, ly1))
    lotus_pad = max(8, round(max(lotus_tight.size) * 0.10))
    lotus_square_transparent = fit_square_canvas(
        lotus_tight, max(lotus_tight.size) + lotus_pad * 2, 0.08, None
    )
    lotus_square_transparent.save(BRAND_DIR / "lotus-mark.png", optimize=True)
    print(f"lotus-mark: {lotus_square_transparent.size}")

    # Compact lockup (lotus + OJASWANI wordmark, excluding the small tagline row)
    right_alpha = alpha_sub[:, gap_start:]
    row_has = (right_alpha >= 16).any(axis=1)
    row_spans: list[tuple[int, int]] = []
    in_span = False
    span_start = 0
    for y, active in enumerate(row_has):
        if active and not in_span:
            span_start = y
            in_span = True
        elif not active and in_span:
            row_spans.append((span_start, y))
            in_span = False
    if in_span:
        row_spans.append((span_start, len(row_has)))
    if len(row_spans) < 2:
        raise RuntimeError(f"Expected wordmark and tagline rows, got {row_spans}")

    wordmark_bottom = row_spans[0][1]
    tagline_top = row_spans[1][0]
    # Remove only the tagline region on the right of gap_start, preserving full lotus petals on the left
    compact_arr = np.array(full_tight).copy()
    cut_y = (wordmark_bottom + tagline_top) // 2
    compact_arr[cut_y:, gap_start:, 3] = 0
    compact_clean = Image.fromarray(compact_arr, mode="RGBA")
    cx0, cy0, cx1, cy1 = find_bounds(compact_clean)
    compact_tight = compact_clean.crop((cx0, cy0, cx1, cy1))
    pad_and_save_scales(compact_tight, "logo-compact", pad)

    # Favicons and app icons from lotus mark on cream background
    fit_square_canvas(lotus_tight, 32, 0.10, CREAM_RGB).save(
        PUBLIC_DIR / "favicon-32x32.png", optimize=True
    )
    fit_square_canvas(lotus_tight, 180, 0.14, CREAM_RGB).save(
        PUBLIC_DIR / "apple-touch-icon.png", optimize=True
    )
    fit_square_canvas(lotus_tight, 192, 0.14, CREAM_RGB).save(
        PUBLIC_DIR / "icon-192.png", optimize=True
    )
    fit_square_canvas(lotus_tight, 512, 0.14, CREAM_RGB).save(
        PUBLIC_DIR / "icon-512.png", optimize=True
    )

    ico_48 = fit_square_canvas(lotus_tight, 48, 0.10, CREAM_RGB)
    ico_48.save(
        PUBLIC_DIR / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )
    app_dir = ROOT / "src" / "app"
    if app_dir.exists():
        shutil.copy2(PUBLIC_DIR / "favicon.ico", app_dir / "favicon.ico")

    # Open Graph image: 1200 x 630 with full logo centered on cream background (never upscaled)
    og = Image.new("RGBA", (1200, 630), (*CREAM_RGB, 255))
    max_logo_w = min(880, full_3x.width)
    scale = max_logo_w / full_3x.width
    lw = round(full_3x.width * scale)
    lh = round(full_3x.height * scale)
    logo_for_og = full_3x.resize((lw, lh), Image.Resampling.LANCZOS)
    og.paste(logo_for_og, ((1200 - lw) // 2, (630 - lh) // 2), logo_for_og)
    og.convert("RGB").save(PUBLIC_DIR / "og-image.png", optimize=True)
    print("og-image: (1200, 630)")


if __name__ == "__main__":
    main()
