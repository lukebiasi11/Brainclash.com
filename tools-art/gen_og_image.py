#!/usr/bin/env python3
"""Renders the link-preview card (assets/og-1200x630.png) and the home-screen icons from the repo's brand assets.

    python3 tools-art/gen_og_image.py

Needs Playwright (Chromium) and network access for the Anton + Bricolage Grotesque Google Fonts.
Outputs: assets/og-1200x630.png, assets/apple-touch-icon.png (180), assets/icon-192.png, assets/icon-512.png.
"""
import os
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
A = "file://" + os.path.join(ROOT, "assets") + "/"
FONTS = '<link href="https://fonts.googleapis.com/css2?family=Anton&family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">'

OG = """<!doctype html><html><head><meta charset="utf-8">%(fonts)s<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden;background:#E8582A}
.card{position:relative;width:1200px;height:630px;overflow:hidden;background:#E8582A;font-family:'Bricolage Grotesque',system-ui,sans-serif}
.card::before{content:"";position:absolute;inset:0;background:radial-gradient(#120B2E 2px,transparent 2.6px) 0 0/16px 16px;opacity:.12;-webkit-mask:linear-gradient(160deg,#000,transparent 50%);mask:linear-gradient(160deg,#000,transparent 50%)}
.panel{position:absolute;right:-300px;top:-90px;width:1100px;height:520px;
  background:repeating-linear-gradient(115deg,#ffffff10 0 3px,transparent 3px 20px),radial-gradient(#ffffff22 2px,transparent 2.6px) 0 0/18px 18px,#1F2C7A;
  clip-path:polygon(38%% 0,100%% 0,100%% 100%%,58%% 72%%,66%% 60%%,46%% 54%%,55%% 40%%)}
.logo{position:absolute;left:64px;top:52px;font-family:Anton,Impact,sans-serif;font-size:236px;line-height:.84;letter-spacing:-.01em;color:#120B2E}
.logo span{display:block;color:#FFF6E8;margin-left:.4615em;-webkit-text-stroke:4px #120B2E;text-shadow:9px 9px 0 #120B2E}
.logo i{position:absolute;left:1.1346em;top:.4615em;width:.6923em;height:1.0385em;background:url(%(a)sbrain-clash-bolt.svg) center/100%% 100%% no-repeat}
.art{position:absolute;left:626px;top:160px;width:560px;height:330px}
.art img{position:absolute;filter:drop-shadow(2px 0 0 #120B2E) drop-shadow(-2px 0 0 #120B2E) drop-shadow(0 2px 0 #120B2E) drop-shadow(0 -2px 0 #120B2E) drop-shadow(6px 8px 0 rgba(18,11,46,.35))}
.art .l{left:0;top:48px;width:268px}
.art .r{right:0;top:60px;width:250px}
.art .vs{left:206px;top:82px;width:156px;z-index:3}
.bar{position:absolute;left:0;right:0;bottom:0;height:128px;background:#120B2E;display:flex;align-items:center;justify-content:center;gap:26px;color:#FFF6E8;font-weight:800;font-size:40px;white-space:nowrap;letter-spacing:.01em}
.bar b{color:#F2C230;font-weight:800}
.bar .dot{width:12px;height:12px;border-radius:50%%;background:#E8582A}
.bar::before{content:"";position:absolute;left:0;right:0;top:-8px;height:8px;background:#F2C230}
</style></head><body><div class="card">
<div class="panel"></div>
<div class="logo">DAILY<span>DOSE</span><i></i></div>
<div class="art"><img class="l" src="%(a)sbrain-clash-fighter-left.webp"><img class="vs" src="%(a)sbrain-clash-vs.svg"><img class="r" src="%(a)sbrain-clash-fighter-right.webp"></div>
<div class="bar"><span>5 rounds</span><span class="dot"></span><span><b>1</b> shot a day</span><span class="dot"></span><span>New Clash every midnight ET</span></div>
</div></body></html>"""

ICON = """<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0}html,body{width:%(s)dpx;height:%(s)dpx;background:#E8582A;overflow:hidden}
.w{position:relative;width:%(s)dpx;height:%(s)dpx;background:#E8582A;overflow:hidden}
.w::after{content:"";position:absolute;right:-30%%;top:-20%%;width:110%%;height:70%%;background:#1F2C7A;clip-path:polygon(38%% 0,100%% 0,100%% 100%%,58%% 72%%,66%% 60%%,46%% 54%%,55%% 40%%)}
.b{position:absolute;z-index:2;left:%(l)dpx;top:%(t)dpx;width:%(bw)dpx;height:%(bh)dpx;background:url(%(a)sbrain-clash-bolt.svg) center/100%% 100%% no-repeat;filter:drop-shadow(%(sh)dpx %(sh)dpx 0 #120B2E)}
</style></head><body><div class="w"><div class="b"></div></div></body></html>"""

def fill(tpl, **kw):
    for k, v in kw.items(): tpl = tpl.replace("%(" + k + ")s", str(v)).replace("%(" + k + ")d", str(v))
    return tpl.replace("%%", "%")

def main():
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=1)
        tmp = os.path.join(ROOT, "assets", ".og-render.html")
        open(tmp, "w").write(fill(OG, a=A, fonts=FONTS))
        pg.goto("file://" + tmp, wait_until="networkidle")
        pg.wait_for_function("document.fonts.ready.then(()=>document.fonts.check('100px Anton'))")
        pg.wait_for_timeout(400)
        pg.screenshot(path=os.path.join(ROOT, "assets", "og-1200x630.png"), clip={"x": 0, "y": 0, "width": 1200, "height": 630})
        for name, s in [("apple-touch-icon.png", 180), ("icon-192.png", 192), ("icon-512.png", 512)]:
            pg2 = b.new_page(viewport={"width": s, "height": s}, device_scale_factor=1)
            bh = s * 0.62; bw = bh * 60 / 90
            open(tmp, "w").write(fill(ICON, s=s, a=A, bw=round(bw), bh=round(bh), l=round((s - bw) / 2), t=round((s - bh) / 2), sh=max(2, round(s / 40))))
            pg2.goto("file://" + tmp, wait_until="load")
            pg2.wait_for_timeout(200)
            pg2.screenshot(path=os.path.join(ROOT, "assets", name), clip={"x": 0, "y": 0, "width": s, "height": s})
        b.close()
        os.remove(tmp)

if __name__ == "__main__":
    main()
