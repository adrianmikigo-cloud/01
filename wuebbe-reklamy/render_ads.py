#!/usr/bin/env python3
"""WUEBBE - trzy reklamy motion-design 2.5D.

Jedyne materialy zrodlowe: zdjecie Wuebbe-GmbH-1500x630.jpg oraz
Logo_Wuebbe_weiss-1.png. Bez napisow, obcych assetow i generatywnej
rekonstrukcji. Render: 1920x1080, 30 fps, 9 s, H.264 High/CRF 16.
"""
from __future__ import annotations

import argparse
import math
import os
import subprocess
import sys
import time
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

W, H = 1920, 1080
FPS = 30
DURATION = 9.0
N_FRAMES = FPS * int(DURATION)
PHOTO_W = 1920
PHOTO_H = 806  # 1920 / (1500 / 630), bez kadrowania oryginalu
PHOTO_Y = (H - PHOTO_H) // 2
GREEN = (166, 211, 64)
WARM = (255, 224, 181)
WHITE = (255, 248, 235)

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
OUT = ROOT / "output"
WORK = ROOT / "work"


def clamp(x: float, a: float = 0.0, b: float = 1.0) -> float:
    return max(a, min(b, x))


def smooth(x: float) -> float:
    x = clamp(x)
    return x * x * (3.0 - 2.0 * x)


def smoother(x: float) -> float:
    x = clamp(x)
    return x * x * x * (x * (x * 6.0 - 15.0) + 10.0)


def ease_out(x: float) -> float:
    return 1.0 - (1.0 - clamp(x)) ** 3


def ease_in_out(x: float) -> float:
    return smooth(x)


def ease_out_back(x: float, overshoot: float = 1.15) -> float:
    x = clamp(x)
    c1 = overshoot
    c3 = c1 + 1.0
    return 1.0 + c3 * (x - 1.0) ** 3 + c1 * (x - 1.0) ** 2


def pulse(t: float, center: float, width: float) -> float:
    return math.exp(-0.5 * ((t - center) / width) ** 2)


def fade_window(t: float, start: float, end: float, feather: float = 0.5) -> float:
    return smooth((t - start) / feather) * (1.0 - smooth((t - end + feather) / feather))


class WuebbeRenderer:
    def __init__(self, variant: str):
        self.variant = variant
        self.source = Image.open(ASSETS / "Wuebbe-GmbH-1500x630.jpg").convert("RGB")
        logo_full = Image.open(ASSETS / "Logo_Wuebbe_weiss-1.png").convert("RGBA")
        # Kadrowanie wylacznie przezroczystego marginesu; grafika i proporcje bez zmian.
        self.logo_master = logo_full.crop(logo_full.getchannel("A").getbbox())
        self.logo_cache: dict[tuple[int, int], Image.Image] = {}
        self.glow_cache: dict[tuple, Image.Image] = {}
        self.streak_cache: dict[tuple, Image.Image] = {}

        # Lekka, kinowa korekta; zdjecie nie jest generowane ani przemalowywane.
        graded = ImageEnhance.Contrast(self.source).enhance(1.045)
        graded = ImageEnhance.Color(graded).enhance(1.035)
        self.photo_source = graded
        self.photo_hi = graded.resize((2400, 1008), Image.Resampling.LANCZOS)

        # Ambiente: to samo zdjecie, rozmyte i przyciemnione, bez dodatkowych elementow.
        cover_scale = max(2304 / self.source.width, 1296 / self.source.height)
        cover_size = (math.ceil(self.source.width * cover_scale), math.ceil(self.source.height * cover_scale))
        cover = graded.resize(cover_size, Image.Resampling.LANCZOS)
        left = (cover.width - 2304) // 2
        top = (cover.height - 1296) // 2
        ambient = cover.crop((left, top, left + 2304, top + 1296))
        ambient = ambient.filter(ImageFilter.GaussianBlur(34))
        ambient = ImageEnhance.Color(ambient).enhance(0.78)
        ambient = ImageEnhance.Brightness(ambient).enhance(0.36)
        self.ambient_master = ambient

        self.dark_bg = self._make_dark_background()
        self.vignette = self._make_vignette()
        self.photo_mask = self._make_photo_mask()
        self.particles = self._make_particles()
        self.dust = self._make_dust()

    def _make_dark_background(self) -> Image.Image:
        # Chlodna, niemal czarna baza z bardzo delikatnym, zielonym poblaskiem logo.
        y, x = np.mgrid[0:H, 0:W].astype(np.float32)
        nx = (x - W * 0.5) / (W * 0.65)
        ny = (y - H * 0.46) / (H * 0.7)
        r2 = nx * nx + ny * ny
        base = np.zeros((H, W, 3), np.float32)
        base[:] = (5, 8, 9)
        halo = np.exp(-r2 * 2.4)
        base += halo[..., None] * np.array((9, 14, 10), np.float32)
        base += np.exp(-((nx + 0.8) ** 2 * 5 + (ny + 0.5) ** 2 * 4))[..., None] * np.array((10, 8, 5), np.float32)
        return Image.fromarray(np.uint8(np.clip(base, 0, 255)), "RGB")

    def _make_vignette(self) -> np.ndarray:
        y, x = np.mgrid[0:H, 0:W].astype(np.float32)
        nx = (x - W / 2) / (W / 2)
        ny = (y - H / 2) / (H / 2)
        r = np.sqrt(nx * nx * 0.72 + ny * ny * 1.12)
        v = 1.0 - 0.24 * smooth(0) * 0  # zachowuje float32; wlasciwa krzywa nizej
        v = 1.0 - 0.30 * np.clip((r - 0.30) / 0.85, 0, 1) ** 1.65
        return v.astype(np.float32)

    def _make_photo_mask(self) -> Image.Image:
        a = np.full((PHOTO_H, PHOTO_W), 255, np.uint8)
        top_n = 92
        bot_n = 118
        top = np.linspace(0, 1, top_n, dtype=np.float32)
        top = top * top * (3 - 2 * top)
        bot = np.linspace(1, 0, bot_n, dtype=np.float32)
        bot = bot * bot * (3 - 2 * bot)
        a[:top_n, :] = np.uint8(top * 255)[:, None]
        a[-bot_n:, :] = np.uint8(bot * 255)[:, None]
        return Image.fromarray(a, "L")

    def _make_particles(self):
        rng = np.random.default_rng(8614338)
        items = []
        for i in range(70):
            items.append({
                "x": rng.uniform(0, W),
                "y": rng.uniform(0, H),
                "z": rng.uniform(0.25, 1.0),
                "size": rng.choice([7, 9, 13, 17, 23, 31]),
                "phase": rng.uniform(0, math.tau),
                "speed": rng.uniform(0.55, 1.35),
                "drift": rng.uniform(-20, 20),
                "green": rng.random() < 0.24,
            })
        return items

    def _make_dust(self):
        rng = np.random.default_rng(20261202)
        return [{
            "x": rng.uniform(0, W), "y": rng.uniform(0, H),
            "r": rng.uniform(0.45, 1.45), "phase": rng.uniform(0, math.tau),
            "speed": rng.uniform(3, 13), "drift": rng.uniform(-7, 7),
            "green": rng.random() < 0.16,
        } for _ in range(115)]

    def ambient(self, zoom=1.0, dx=0.0, dy=0.0) -> Image.Image:
        cw = int(W / max(zoom, 0.8))
        ch = int(H / max(zoom, 0.8))
        cx = 1152 + dx
        cy = 648 + dy
        box = (int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))
        return self.ambient_master.crop(box).resize((W, H), Image.Resampling.BILINEAR)

    def photo_plane(self, zoom=1.0, pan_x=0.0, pan_y=0.0) -> Image.Image:
        """Zwroca 1920x806; zoom=1 pokazuje caly oryginal bez kadrowania."""
        if zoom >= 0.999:
            tw, th = int(math.ceil(PHOTO_W * zoom)), int(math.ceil(PHOTO_H * zoom))
            im = self.photo_hi.resize((tw, th), Image.Resampling.LANCZOS)
            cx = (tw - PHOTO_W) / 2 + pan_x
            cy = (th - PHOTO_H) / 2 + pan_y
            cx = max(0, min(tw - PHOTO_W, cx))
            cy = max(0, min(th - PHOTO_H, cy))
            return im.crop((int(cx), int(cy), int(cx) + PHOTO_W, int(cy) + PHOTO_H))
        tw, th = int(PHOTO_W * zoom), int(PHOTO_H * zoom)
        small = self.photo_hi.resize((tw, th), Image.Resampling.LANCZOS)
        plane = Image.new("RGB", (PHOTO_W, PHOTO_H), (8, 10, 10))
        plane.paste(small, ((PHOTO_W - tw) // 2, (PHOTO_H - th) // 2))
        return plane

    def compose_photo(self, zoom=1.0, pan_x=0.0, pan_y=0.0,
                      ambient_zoom=None, ambient_dx=0.0, ambient_dy=0.0,
                      offset_x=0.0, offset_y=0.0, opacity=1.0,
                      exposure=1.0) -> Image.Image:
        if ambient_zoom is None:
            ambient_zoom = 1.035 + (zoom - 1.0) * 0.22
        base = self.ambient(ambient_zoom, ambient_dx + pan_x * 0.08, ambient_dy + pan_y * 0.08)
        plane = self.photo_plane(zoom, pan_x, pan_y)
        if exposure != 1.0:
            plane = ImageEnhance.Brightness(plane).enhance(exposure)
        sharp_full = Image.new("RGB", (W, H), (0, 0, 0))
        sharp_full.paste(plane, (int(offset_x), PHOTO_Y + int(offset_y)))
        mask = Image.new("L", (W, H), 0)
        mask.paste(self.photo_mask, (int(offset_x), PHOTO_Y + int(offset_y)))
        if opacity < 1:
            mask = mask.point(lambda p: int(p * clamp(opacity)))
        out = Image.composite(sharp_full, base, mask)
        # Kinowa winieta, bez zmiany geometrii i bez generowania obiektow.
        arr = np.asarray(out, dtype=np.float32)
        arr *= self.vignette[..., None]
        return Image.fromarray(np.uint8(np.clip(arr, 0, 255)), "RGB")

    def darken(self, im: Image.Image, amount: float) -> Image.Image:
        amount = clamp(amount)
        return Image.blend(im, self.dark_bg, amount)

    def glow_sprite(self, diameter: int, color=GREEN, strength=1.0, power=2.0) -> Image.Image:
        key = (diameter, color, round(strength, 3), power)
        if key in self.glow_cache:
            return self.glow_cache[key]
        n = max(8, diameter)
        yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
        r = np.sqrt((xx - (n - 1) / 2) ** 2 + (yy - (n - 1) / 2) ** 2) / ((n - 1) / 2)
        a = np.clip(1 - r, 0, 1) ** power * clamp(strength) * 255
        rgba = np.zeros((n, n, 4), np.uint8)
        rgba[..., :3] = color
        rgba[..., 3] = np.uint8(a)
        im = Image.fromarray(rgba, "RGBA")
        self.glow_cache[key] = im
        return im

    def screen_sprite(self, base: Image.Image, sprite: Image.Image,
                      center: tuple[float, float], opacity: float = 1.0,
                      scale: float = 1.0) -> Image.Image:
        if opacity <= 0 or scale <= 0:
            return base
        if scale != 1.0:
            sprite = sprite.resize((max(1, int(sprite.width * scale)), max(1, int(sprite.height * scale))), Image.Resampling.BILINEAR)
        x = int(center[0] - sprite.width / 2)
        y = int(center[1] - sprite.height / 2)
        x0, y0 = max(0, x), max(0, y)
        x1, y1 = min(W, x + sprite.width), min(H, y + sprite.height)
        if x1 <= x0 or y1 <= y0:
            return base
        crop = base.crop((x0, y0, x1, y1))
        sp = sprite.crop((x0 - x, y0 - y, x0 - x + (x1 - x0), y0 - y + (y1 - y0)))
        screened = ImageChops.screen(crop, sp.convert("RGB"))
        alpha = sp.getchannel("A").point(lambda p: int(p * clamp(opacity)))
        mixed = Image.composite(screened, crop, alpha)
        base.paste(mixed, (x0, y0))
        return base

    def streak_sprite(self, width=850, height=80, color=WHITE, angle=0, strength=1.0) -> Image.Image:
        key = (width, height, color, angle, round(strength, 3))
        if key in self.streak_cache:
            return self.streak_cache[key]
        # Miekki, waski impuls: jasny rdzen i dlugi, zanikajacy ogon.
        sw, sh = width, height
        xx = np.linspace(-1, 1, sw, dtype=np.float32)
        yy = np.linspace(-1, 1, sh, dtype=np.float32)
        xfall = np.clip(1 - np.abs(xx), 0, 1) ** 0.65
        xfall *= np.clip((xx + 1) * 2.5, 0, 1)
        yfall = np.exp(-((yy / 0.20) ** 2) * 2.2)
        a = xfall[None, :] * yfall[:, None]
        a = np.uint8(np.clip(a * strength * 255, 0, 255))
        rgba = np.zeros((sh, sw, 4), np.uint8)
        rgba[..., :3] = color
        rgba[..., 3] = a
        im = Image.fromarray(rgba, "RGBA")
        if angle:
            im = im.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
        self.streak_cache[key] = im
        return im

    def add_particles(self, base: Image.Image, t: float, intensity: float = 1.0,
                      energy: float = 0.0, converge: bool = False) -> Image.Image:
        if intensity <= 0:
            return base
        # Rozmyte czasteczki dalszego planu.
        for p in self.particles:
            twinkle = 0.36 + 0.64 * (0.5 + 0.5 * math.sin(t * (1.1 + p["speed"]) + p["phase"]))
            rise = (t * 13.0 * p["speed"] * (1.0 + energy * 1.7)) % (H + 160)
            x = (p["x"] + math.sin(t * 0.27 + p["phase"]) * 24 + p["drift"] * t) % W
            y = (p["y"] - rise + 80) % (H + 160) - 80
            if converge:
                pull = clamp((t - 3.4) / 2.6) * 0.38
                x = x * (1 - pull) + W * 0.5 * pull
                y = y * (1 - pull) + H * 0.47 * pull
            size = int(p["size"] * (0.75 + p["z"] * 0.55) * (1 + energy * 0.18))
            color = GREEN if p["green"] else WARM
            op = intensity * twinkle * (0.10 + 0.22 * p["z"])
            self.screen_sprite(base, self.glow_sprite(size, color, strength=0.85, power=1.7),
                               (x, y), opacity=op)
        # Ostre, male drobiny pierwszego planu.
        draw_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(draw_layer)
        for p in self.dust:
            twinkle = 0.25 + 0.75 * max(0, math.sin(t * 1.8 + p["phase"])) ** 2
            x = (p["x"] + p["drift"] * t + math.sin(t * 0.4 + p["phase"]) * 9) % W
            y = (p["y"] - p["speed"] * t * (1 + energy)) % H
            r = p["r"] * (1 + energy * 0.35)
            col = GREEN if p["green"] else WHITE
            alpha = int(170 * twinkle * intensity)
            d.ellipse((x - r, y - r, x + r, y + r), fill=(*col, alpha))
        base = Image.alpha_composite(base.convert("RGBA"), draw_layer).convert("RGB")
        return base

    def add_sweep(self, base: Image.Image, progress: float, strength=0.35,
                  y=460, angle=-10, width=1100, color=WARM) -> Image.Image:
        if progress <= 0 or progress >= 1 or strength <= 0:
            return base
        x = -width * 0.65 + progress * (W + width * 1.3)
        sprite = self.streak_sprite(width=width, height=150, color=color, angle=angle, strength=0.7)
        envelope = math.sin(math.pi * clamp(progress)) ** 0.7
        return self.screen_sprite(base, sprite, (x, y), opacity=strength * envelope)

    def add_orb(self, base: Image.Image, center, radius: float,
                intensity: float, color=GREEN) -> Image.Image:
        if intensity <= 0 or radius <= 0:
            return base
        r = int(radius)
        base = self.screen_sprite(base, self.glow_sprite(r * 2, color, strength=0.75, power=2.0),
                                  center, opacity=intensity * 0.62)
        base = self.screen_sprite(base, self.glow_sprite(max(16, r // 2), WHITE, strength=0.95, power=1.5),
                                  center, opacity=intensity * 0.72)
        return base

    def flash(self, base: Image.Image, amount: float, color=WHITE) -> Image.Image:
        amount = clamp(amount)
        if amount <= 0:
            return base
        return Image.blend(base, Image.new("RGB", (W, H), color), amount)

    def logo(self, width: int) -> Image.Image:
        h = round(width * self.logo_master.height / self.logo_master.width)
        key = (width, h)
        if key not in self.logo_cache:
            self.logo_cache[key] = self.logo_master.resize((width, h), Image.Resampling.LANCZOS)
        return self.logo_cache[key]

    def logo_reveal_mask(self, size: tuple[int, int], amount: float, mode="center") -> Image.Image:
        w, h = size
        if mode == "horizontal":
            xx = np.linspace(0, 1, w, dtype=np.float32)
            edge = 0.17
            threshold = (1 - clamp(amount)) * (1 + edge) - edge
            v = np.clip((xx - threshold) / edge, 0, 1)
            v = v * v * (3 - 2 * v)
            a = np.repeat(v[None, :], h, axis=0)
        else:
            yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
            nx = (xx - w / 2) / (w * 0.56)
            ny = (yy - h / 2) / (h * 0.60)
            r = np.sqrt(nx * nx + ny * ny)
            threshold = (1 - clamp(amount)) * 1.25
            a = np.clip((1.0 - r + threshold * 0.32) / 0.28 + clamp(amount) * 0.35, 0, 1)
            a = a * a * (3 - 2 * a)
        return Image.fromarray(np.uint8(np.clip(a * 255, 0, 255)), "L")

    def place_logo(self, base: Image.Image, center=(960, 500), width=700,
                   opacity=1.0, scale=1.0, reveal=1.0, reveal_mode="center",
                   glow=0.0, glow_color=GREEN, reflection=0.0,
                   light_sweep=None) -> Image.Image:
        logo = self.logo(width)
        if scale != 1.0:
            logo = logo.resize((max(1, int(logo.width * scale)), max(1, int(logo.height * scale))), Image.Resampling.LANCZOS)
        x = int(center[0] - logo.width / 2)
        y = int(center[1] - logo.height / 2)
        if glow > 0:
            # Poswiata jest wykonana z oryginalnego ksztaltu i kolorow logo.
            glow_im = logo.copy()
            a = glow_im.getchannel("A").filter(ImageFilter.GaussianBlur(28))
            glow_im.putalpha(a.point(lambda p: int(p * 0.66)))
            self.screen_sprite(base, glow_im, center, opacity=glow)
            self.screen_sprite(base, self.glow_sprite(int(logo.width * 1.2), glow_color, strength=0.45, power=2.2),
                               center, opacity=glow * 0.35)
        if reflection > 0:
            ref_h = int(logo.height * 0.52)
            ref = logo.transpose(Image.Transpose.FLIP_TOP_BOTTOM).resize((logo.width, ref_h), Image.Resampling.BILINEAR)
            ref = ref.filter(ImageFilter.GaussianBlur(5))
            grad = np.linspace(0.26, 0, ref_h, dtype=np.float32)
            alpha = np.asarray(ref.getchannel("A"), dtype=np.float32) * grad[:, None]
            ref.putalpha(Image.fromarray(np.uint8(np.clip(alpha, 0, 255)), "L"))
            ry = y + logo.height - 3
            self.screen_sprite(base, ref, (center[0], ry + ref_h / 2), opacity=reflection)
        layer = logo.copy()
        a = np.asarray(layer.getchannel("A"), dtype=np.float32) / 255.0
        if reveal < 1:
            rm = np.asarray(self.logo_reveal_mask(layer.size, reveal, reveal_mode), dtype=np.float32) / 255.0
            a *= rm
        a *= clamp(opacity)
        layer.putalpha(Image.fromarray(np.uint8(np.clip(a * 255, 0, 255)), "L"))
        base.paste(layer, (x, y), layer)
        if light_sweep is not None and 0 < light_sweep < 1:
            # Waski refleks clipped do oryginalnej alfy logo.
            sweep = Image.new("RGBA", layer.size, (0, 0, 0, 0))
            sw = int(layer.width * 0.20)
            sx = int(-sw + light_sweep * (layer.width + sw * 2))
            grad = np.zeros((layer.height, layer.width), np.float32)
            xx = np.arange(layer.width, dtype=np.float32)
            band = np.exp(-((xx - sx) / max(1, sw * 0.32)) ** 2)
            grad[:] = band[None, :] * 0.42
            orig_a = np.asarray(logo.getchannel("A"), dtype=np.float32) / 255.0
            grad *= orig_a
            sweep_arr = np.zeros((layer.height, layer.width, 4), np.uint8)
            sweep_arr[..., :3] = (255, 255, 246)
            sweep_arr[..., 3] = np.uint8(np.clip(grad * 255, 0, 255))
            sweep = Image.fromarray(sweep_arr, "RGBA")
            base.paste(sweep, (x, y), sweep)
        return base

    def cinematic(self, t: float) -> Image.Image:
        # 0-6 s: zdjecie; 6-9 s: czysty, premiumowy final logo.
        cam = ease_in_out(clamp(t / 6.0))
        zoom = 1.0 + 0.086 * cam
        pan_x = -24 * cam + 10 * math.sin(t * 0.31)
        pan_y = -5 * cam
        im = self.compose_photo(zoom=zoom, pan_x=pan_x, pan_y=pan_y,
                                ambient_zoom=1.03 + 0.022 * cam,
                                exposure=0.84 + 0.16 * smooth(t / 1.8))
        reveal = smooth((t - 0.45) / 1.65)
        if reveal < 1:
            dark = self.dark_bg.copy()
            im = Image.blend(dark, im, reveal)
        im = self.darken(im, 0.10 * smooth((t - 4.8) / 1.2))
        im = self.add_sweep(im, clamp((t - 1.6) / 2.7), strength=0.31, y=440, angle=-9, width=1200)
        im = self.add_particles(im, t, intensity=fade_window(t, 1.0, 6.1, 0.8) * 0.78)
        # Delikatny, dynamiczny refleks swiatla na fotografii.
        glow_strength = 0.15 * pulse(t, 3.3, 1.25)
        im = self.screen_sprite(im, self.glow_sprite(780, WARM, strength=0.45, power=2.3),
                                (420 + 90 * math.sin(t * 0.3), 260), opacity=glow_strength)
        fade = smooth((t - 5.35) / 1.15)
        if fade > 0:
            im = Image.blend(im, self.dark_bg, fade)
        if t >= 5.95:
            lt = t - 5.95
            logo_in = smoother(lt / 1.25)
            reveal_logo = smoother((lt - 0.05) / 1.45)
            glow = 0.85 * smooth(lt / 0.65) * (1 - 0.48 * smooth((lt - 1.5) / 1.0))
            im = self.place_logo(im, center=(960, 493), width=700,
                                 opacity=logo_in, scale=0.965 + 0.035 * ease_out(lt / 1.4),
                                 reveal=reveal_logo, reveal_mode="center", glow=glow,
                                 light_sweep=clamp((lt - 0.65) / 1.3))
            # Elegancka linia swiatla pod logo, nie bedaca napisem ani znakiem.
            line_op = 0.5 * smooth((lt - 0.6) / 0.8) * (1 - 0.55 * smooth((lt - 2.0) / 0.9))
            if line_op > 0:
                line = self.streak_sprite(width=720, height=20, color=GREEN, angle=0, strength=0.6)
                im = self.screen_sprite(im, line, (960, 801), opacity=line_op)
        return im

    def dynamic(self, t: float) -> Image.Image:
        # Szybki ingress, dwa ruchy kamery i parallax dwoch plaszczyzn.
        if t < 0.9:
            p = ease_out(t / 0.9)
            zoom = 1.24 - 0.18 * p
            offx = 410 * (1 - p)
            exposure = 0.74 + 0.26 * p
        elif t < 2.55:
            p = ease_in_out((t - 0.9) / 1.65)
            zoom = 1.06 + 0.055 * p
            offx = 0
            exposure = 1.03
        else:
            p = ease_in_out((t - 2.55) / 3.3)
            zoom = 1.115 - 0.035 * p
            offx = 0
            exposure = 1.03
        pan_x = (-95 + 190 * ease_in_out(clamp((t - 0.7) / 5.0))) if t > 0.7 else 0
        pan_y = -10 * math.sin(t * 0.7)
        im = self.compose_photo(zoom=zoom, pan_x=pan_x, pan_y=pan_y,
                                ambient_zoom=1.09 - 0.035 * ease_in_out(t / 6),
                                ambient_dx=-pan_x * 0.22,
                                offset_x=offx if t < 0.9 else 0,
                                exposure=exposure)
        # Dynamiczne smugi i dwa kontrolowane przeblysaki.
        im = self.add_sweep(im, clamp((t - 0.08) / 0.72), strength=0.78, y=380, angle=-5, width=1450, color=WHITE)
        im = self.add_sweep(im, clamp((t - 2.15) / 0.72), strength=0.58, y=655, angle=7, width=1280, color=WARM)
        im = self.add_sweep(im, clamp((t - 4.25) / 0.82), strength=0.50, y=390, angle=-7, width=1380, color=GREEN)
        im = self.add_particles(im, t, intensity=0.46 + 0.18 * pulse(t, 4.7, 0.8), energy=0.45)
        im = self.flash(im, 0.23 * pulse(t, 0.47, 0.075), WHITE)
        im = self.flash(im, 0.20 * pulse(t, 2.63, 0.065), WARM)
        # Logo wjezdza z prawej z minimalnym, kontrolowanym overshoot.
        if t >= 4.95:
            lt = t - 4.95
            enter = clamp(lt / 0.92)
            ex = ease_out_back(enter, overshoot=0.9)
            x = 2200 - (2200 - 960) * ex
            if enter < 1:
                x += 55 * math.sin(enter * math.pi)
            im = self.darken(im, 0.48 * smooth(lt / 0.6))
            if lt < 0.85:
                trail_strength = (1 - enter) * 0.45
                for k in range(3, 0, -1):
                    ghost = self.logo(640).copy()
                    a = ghost.getchannel("A").point(lambda p: int(p * trail_strength * (0.12 + 0.05 * k)))
                    ghost.putalpha(a)
                    im.paste(ghost, (int(x + k * 95 - ghost.width / 2), int(500 - ghost.height / 2)), ghost)
            hit = pulse(t, 5.92, 0.09)
            im = self.flash(im, 0.48 * hit, WHITE)
            im = self.screen_sprite(im, self.glow_sprite(880, GREEN, strength=0.65, power=2.0),
                                    (960, 500), opacity=0.44 * pulse(t, 5.93, 0.33))
            # Mocny, ale stabilny final: foto przygaszone, logo bez ruchu.
            # Poblask tla jest dodawany PRZED logo, aby nie zmieniac jego kolorow.
            if t > 6.9:
                im = self.screen_sprite(im, self.glow_sprite(1100, GREEN, strength=0.25, power=2.5),
                                        (960, 510), opacity=0.16 + 0.035 * math.sin(t * 1.5))
            im = self.place_logo(im, center=(x, 500), width=640,
                                 opacity=smooth(lt / 0.24), scale=1.0,
                                 reveal=1.0, glow=0.35 + 0.40 * pulse(t, 5.95, 0.35),
                                 light_sweep=clamp((lt - 0.8) / 0.85))
        return im

    def epic(self, t: float) -> Image.Image:
        cam = ease_in_out(clamp(t / 6.1))
        zoom = 1.015 + 0.095 * cam
        pan_x = 32 * math.sin(t * 0.22) - 18 * cam
        im = self.compose_photo(zoom=zoom, pan_x=pan_x, pan_y=-4 * cam,
                                ambient_zoom=1.045 + 0.025 * cam,
                                exposure=0.78 + 0.25 * smooth(t / 4.8))
        energy = smooth((t - 2.2) / 3.5)
        # Narastajaca energia centralna; kolor pochodzi z zieleni logo.
        if 1.8 < t < 6.55:
            orb_r = 110 + 400 * energy + 80 * math.sin(t * 2.1) * energy
            orb_i = 0.12 + 0.70 * energy
            im = self.add_orb(im, (960, 493), orb_r, orb_i * fade_window(t, 1.8, 6.5, 0.45), GREEN)
            im = self.screen_sprite(im, self.glow_sprite(int(orb_r * 2.4), WARM, strength=0.28, power=2.7),
                                    (960, 493), opacity=0.18 * energy)
        im = self.add_particles(im, t, intensity=0.36 + energy * 0.86, energy=energy, converge=True)
        im = self.add_sweep(im, clamp((t - 3.25) / 2.0), strength=0.24 + 0.26 * energy,
                            y=480, angle=-8, width=1150, color=WARM)
        # Krotkie, coraz szybsze impulsy przed reveal.
        for tt in (4.65, 5.30, 5.78):
            im = self.flash(im, (0.05 + 0.08 * energy) * pulse(t, tt, 0.055), WHITE)
        fade = smooth((t - 5.15) / 1.05)
        if fade > 0:
            im = Image.blend(im, self.dark_bg, fade)
        # Eksplozja swiatla i przestrzenny reveal logo.
        blast = pulse(t, 6.17, 0.12)
        if t >= 5.65:
            im = self.screen_sprite(im, self.glow_sprite(1700, GREEN, strength=0.75, power=1.8),
                                    (960, 493), opacity=clamp(blast * 1.3 + 0.16 * smooth((t - 5.65) / 0.5)))
            im = self.screen_sprite(im, self.glow_sprite(820, WHITE, strength=0.95, power=1.5),
                                    (960, 493), opacity=clamp(blast))
        im = self.flash(im, 0.72 * blast, WHITE)
        if t >= 6.03:
            lt = t - 6.03
            settle = ease_out(lt / 1.1)
            scale = 1.17 - 0.17 * settle
            logo_opacity = smooth(lt / 0.30)
            glow = 0.85 * (1 - 0.48 * smooth((lt - 0.8) / 1.4))
            im = self.place_logo(im, center=(960, 482), width=690,
                                 opacity=logo_opacity, scale=scale,
                                 reveal=smoother(lt / 0.72), reveal_mode="center",
                                 glow=glow, reflection=0.40 * smooth((lt - 0.45) / 0.9),
                                 light_sweep=clamp((lt - 0.65) / 1.15))
            ring = pulse(t, 6.28, 0.23)
            if ring > 0.02:
                im = self.screen_sprite(im, self.glow_sprite(1150, GREEN, strength=0.45, power=4.0),
                                        (960, 490), opacity=ring * 0.55)
        return im

    def frame(self, index: int) -> Image.Image:
        t = index / FPS
        if self.variant == "cinematic":
            im = self.cinematic(t)
        elif self.variant == "dynamic":
            im = self.dynamic(t)
        else:
            im = self.epic(t)
        return im

    def render(self):
        OUT.mkdir(exist_ok=True)
        WORK.mkdir(exist_ok=True)
        names = {
            "cinematic": "WUEBBE_01_CINEMATIC_PREMIUM",
            "dynamic": "WUEBBE_02_DYNAMIC_ENERGY",
            "epic": "WUEBBE_03_EPIC_LOGO_REVEAL",
        }
        target = OUT / f"{names[self.variant]}_1920x1080.mp4"
        ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        cmd = [
            ffmpeg, "-y", "-loglevel", "error", "-f", "rawvideo", "-vcodec", "rawvideo",
            "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an",
            "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-profile:v", "high",
            "-level", "4.1", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
            "-metadata", f"title={names[self.variant]}", "-metadata", "artist=WUEBBE",
            str(target)
        ]
        posters = {24: "start", 105: "middle", 180: "reveal", 262: "final"}
        start = time.time()
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
        assert proc.stdin is not None
        try:
            for i in range(N_FRAMES):
                im = self.frame(i)
                if i in posters:
                    im.save(WORK / f"{self.variant}_{posters[i]}.jpg", quality=94)
                proc.stdin.write(np.asarray(im, dtype=np.uint8).tobytes())
                if i % 30 == 0 or i == N_FRAMES - 1:
                    elapsed = time.time() - start
                    print(f"[{self.variant}] {i + 1}/{N_FRAMES} klatek | {elapsed:.1f}s", flush=True)
            proc.stdin.close()
            err = proc.stderr.read().decode("utf-8", errors="replace") if proc.stderr else ""
            code = proc.wait()
            if code:
                raise RuntimeError(f"ffmpeg ({code}): {err}")
        except Exception:
            try:
                proc.stdin.close()
            except Exception:
                pass
            proc.kill()
            raise
        print(f"GOTOWE: {target} ({target.stat().st_size / 1024 / 1024:.1f} MB)", flush=True)
        return target


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("variant", choices=["cinematic", "dynamic", "epic"])
    args = ap.parse_args()
    WuebbeRenderer(args.variant).render()


if __name__ == "__main__":
    main()