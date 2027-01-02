# Generates a photo-real product image for every Round 0 listing (Ask Ecomz, Act 1) with Gemini image generation.
#   python -X utf8 scripts/play/r0-images.py                 # all missing images
#   python -X utf8 scripts/play/r0-images.py --only r0a       # one search
#   python -X utf8 scripts/play/r0-images.py --limit 3        # try a few first
# Needs GOOGLE_AI_API_KEY (or GOOGLE_API_KEY) with image generation enabled (billing on; the free tier allows 0 image requests).
# Saves 480px WebP files to public/play/ecomz/r0/<case>-<index>.webp and lists them in src/content/play/larkbay/r0-images.json,
# which the cards read: a listing shows its photo once its file exists, and a drawing until then. Skips files that already exist.
import argparse, base64, io, json, os, re, sys, time, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src/content/play/larkbay/round0.ts"
OUT = ROOT / "public/play/ecomz/r0"
MANIFEST = ROOT / "src/content/play/larkbay/r0-images.json"

# How each kind of product should be photographed. The listing title supplies the specifics.
LOOK = {
    "mattress": "a mattress shown at a three-quarter angle on a white floor, one corner cut away to show the inner layers that match the title",
    "socks": "a pair of knee-high compression socks laid flat side by side, folded neatly",
    "ringlight": "an LED ring light on its stand with a smartphone clamped in the center",
    "camera": "a white outdoor home security camera with its mount",
    "doorbell": "a slim smart video doorbell, front view",
    "light": "a small outdoor smart light fixture",
    "phone": "a modern Android smartphone, front and back view, screen showing a soft abstract wallpaper",
    "protector": "two clear tempered-glass phone screen protectors fanned out next to their retail box with no printing",
    "case": "a clear phone case, back view",
    "earbuds": "a pair of wireless earbuds next to their open charging case",
    "shoe": "a single men's black leather dress shoe in side profile",
    "dress": "a women's black dress on an invisible mannequin",
    "shirt": "a men's black dress shirt folded, collar up",
    "pads": "a set of four disc brake pads with metal backing plates and clips",
    "pasta": "a retail pasta box with a clear window showing the pasta inside, plain unbranded packaging",
    "kit": "a children's science kit box with its parts arranged in front of it, plain unbranded packaging",
    "plush": "a soft baby plush toy gift set",
    "mug": "a white ceramic coffee mug",
    "balloon": "a party pack of colorful latex balloons with a paper banner, no words",
    "cup": "a set of toddler sippy cups with dinosaur drawings",
    "microscope": "a children's student microscope with a few glass slides",
    "robot": "a small solar-powered robot toy built from a kit",
    "tv": "a 55-inch flat-screen TV, front view on its stand, screen showing a colorful game landscape",
    "mount": "a black full-motion TV wall mount bracket",
    "cable": "a coiled black HDMI cable",
    "stand": "a low wooden TV stand with storage shelves",
    "spray": "a screen-cleaning spray bottle with a folded microfiber cloth",
}

def items():
    s = SRC.read_text(encoding="utf8")
    for case in re.finditer(r'id: "(r0\w)".*?items: \[(.*?)\n    \],', s, re.S):
        for k, m in enumerate(re.finditer(r'\{ name: "((?:[^"\\]|\\.)*)", brand: "([^"]*)".*?g: "(\w+)"', case.group(2))):
            yield case.group(1), k, m.group(1).replace('\\"', '"'), m.group(2), m.group(3)

def prompt(name, brand, g):
    what = name.replace(brand, "").strip(" ,")
    return (f"E-commerce marketplace listing photo: {LOOK.get(g, 'the product')}. The product is: {what}. "
            "Pure white seamless studio background, soft even softbox lighting, gentle contact shadow, product centered and filling most of the frame. "
            "Shot on Canon EOS R5, 100mm macro lens at f/8. Accurate materials and colors. "
            "NO text, NO logos, NO brand names, NO watermarks, NO people.")

def generate(p, key, model):
    body = {"contents": [{"parts": [{"text": p}]}], "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "1:1"}}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                                 json.dumps(body).encode(), {"content-type": "application/json", "x-goog-api-key": key})
    with urllib.request.urlopen(req, timeout=120) as r:
        d = json.loads(r.read())
    for part in d.get("candidates", [{}])[0].get("content", {}).get("parts", []):
        if "inlineData" in part: return base64.b64decode(part["inlineData"]["data"])
    raise RuntimeError(f"no image returned: {d.get('candidates', [{}])[0].get('finishReason')}")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only"); ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--model", default="gemini-2.5-flash-image")
    a = ap.parse_args()
    key = os.environ.get("GOOGLE_AI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not key: sys.exit("Set GOOGLE_AI_API_KEY first.")
    from PIL import Image
    OUT.mkdir(parents=True, exist_ok=True)
    have = set(json.loads(MANIFEST.read_text())) if MANIFEST.exists() else set()
    made = 0
    for cid, k, name, brand, g in items():
        tag = f"{cid}-{k}"
        if (a.only and cid != a.only) or (OUT / f"{tag}.webp").exists(): continue
        if a.limit and made >= a.limit: break
        for attempt in range(3):
            try:
                raw = generate(prompt(name, brand, g), key, a.model); break
            except urllib.error.HTTPError as e:
                msg = e.read().decode()
                if e.code == 429 and ("limit: 0" in msg or "FreeTier" in msg): sys.exit("Image generation isn't enabled for this key (free tier allows 0 image requests). Turn on billing in Google AI Studio and rerun.")
                if e.code == 429: time.sleep(10 * (attempt + 1)); continue
                sys.exit(f"{tag}: HTTP {e.code} {msg[:300]}")
            except Exception as e:
                print(f"{tag}: {e}"); raw = None; break
        else: raw = None
        if not raw:
            made += 1; continue
        im = Image.open(io.BytesIO(raw)).convert("RGB"); im.thumbnail((480, 480))
        im.save(OUT / f"{tag}.webp", "WEBP", quality=80)
        have.add(tag); made += 1
        MANIFEST.write_text(json.dumps(sorted(have), indent=0) + "\n")
        print(f"saved {tag}  {name[:60]}")
        time.sleep(1)
    print(f"done: {made} new, {len(have)} total")

if __name__ == "__main__":
    main()
