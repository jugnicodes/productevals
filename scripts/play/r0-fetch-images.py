# Fetches a real product photo for every Round 0 listing (Ask Ecomz, Act 1). Photos need not match the listing exactly.
# Source 1: the Hugging Face dataset milistu/AMAZON-Products-2023 (searched through the datasets-server API); its rows link to
#           product photos on Amazon's image server (m.media-amazon.com). These photos belong to their sellers: fine for this
#           private prototype, not for a public release.
# Source 2 (fallback): Wikimedia Commons, openly licensed photos. Author and license are recorded.
#   python -X utf8 scripts/play/r0-fetch-images.py            # every missing image
#   python -X utf8 scripts/play/r0-fetch-images.py --redo r0h # fetch one search again
# Writes public/play/ecomz/r0/<case>-<k>.webp (480px), src/content/play/larkbay/r0-images.json (which exist) and
# public/play/ecomz/r0/CREDITS.md (where each came from).
import argparse, io, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/play/ecomz/r0"
MANIFEST = ROOT / "src/content/play/larkbay/r0-images.json"
CREDITS = OUT / "credits.json"
UA = {"User-Agent": "EvalsLab-prototype/1.0 (educational; image fetch)"}

# (search words, must match in title, must not match in title). One row per listing, in page order.
NOT_MATTRESS = r"crib|topper|pad\b|pack.?n.?play|playard|baby|toddler|bassinet|pillow|protector|cover only|foundation|frame"
Q = {
  "x1": [("", r"", r"")] * 6,
  "x2": [("", r"", r"")] * 8,
  "x3": [("", r"", r"")] * 8,
  "w1": [("brown leather sofa", r"sofa|couch", r"cover|slipcover|cushion|pillow|leg"), ("faux leather loveseat", r"loveseat|love seat", r"cover"),
         ("leather sectional sofa", r"sectional", r"cover"), ("brown leather recliner chair living room", r"recliner", r"cover|remote|chizzysit|massage"),
         ("leather couch cover", r"cover", r""), ("chesterfield sofa leather", r"chesterfield|sofa", r"cover")],
  "w2": [("basketball sticker decal", r"sticker|decal", r""), ("silicone wristband", r"wristband|bracelet", r""),
         ("penny sleeves trading cards", r"sleeve", r""), ("basketball poster print", r"poster|print", r"frame"),
         ("basketball keychain", r"keychain|key chain", r""), ("blank certificate paper award", r"certificate", r"coin|pendant|jewel|necklace|silver|gold plated")],
  "r0a": [("full memory foam mattress", r"memory foam.*mattress|mattress.*memory foam", NOT_MATTRESS)] * 3
       + [("kids innerspring mattress", r"spring|coil", NOT_MATTRESS), ("gel memory foam mattress 10 inch", r"gel.*memory|memory.*gel", NOT_MATTRESS),
          ("natural latex mattress", r"latex", NOT_MATTRESS + r"|pillow"), ("bunk bed mattress memory foam", r"memory foam", NOT_MATTRESS.replace("|toddler", "")),
          ("pocket coil hybrid mattress", r"hybrid|pocket", NOT_MATTRESS), ("charcoal memory foam mattress", r"memory foam", NOT_MATTRESS),
          ("bonnell coil spring mattress", r"spring|coil", NOT_MATTRESS), ("latex hybrid mattress", r"hybrid|latex", NOT_MATTRESS)],
  "r0b": [("compression socks 15-20 mmHg women", r"15.?20", r"20.?30"), ("compression socks 20-30 mmHg women knee high", r"20.?30", r"zipper"),
          ("compression socks 8-15 mmHg", r"8.?15|support", r"20.?30"), ("compression socks 20-30 mmHg travel", r"20.?30", r""),
          ("compression stockings 30-40 mmHg", r"30.?40|20.?30|medical", r""), ("wide calf compression socks 15-20", r"wide|plus", r""),
          ("copper compression socks", r"copper|compression", r""), ("wide calf compression socks 20-30", r"wide|plus|compression", r""),
          ("running compression socks", r"compression", r"sleeve"), ("diabetic socks women", r"diabetic|non.?binding", r""),
          ("open toe compression socks", r"open toe|toeless", r"")],
  "r0c": [("Ring Floodlight Cam", r"\bring\b.*(cam|flood)", r"ring light"), ("Ring Spotlight Cam", r"\bring\b.*cam", r"ring light"),
          ("ring light tripod phone holder 10 inch", r"ring light", r""), ("Ring Pathlight smart lighting", r"\bring\b|path ?light", r"ring light"),
          ("clip on ring light laptop", r"ring light|clip", r""), ("Ring Video Doorbell", r"doorbell", r""),
          ("desk ring light phone holder 12 inch", r"ring light", r""), ("18 inch ring light stand", r"ring light", r""),
          ("Ring floodlight battery", r"flood ?light", r"ring light"), ("6 inch ring light desk", r"ring light", r""),
          ("video conference lighting kit", r"light", r"ring light holder")],
  "r0d": [("Samsung Galaxy S24 unlocked smartphone", r"galaxy s2\d", r"case|protector|charger|cover|glass|holder|mount"),
          ("Galaxy S24 screen protector tempered glass 2 pack", r"screen protector|tempered glass", r"case"),
          ("Samsung Galaxy S23 unlocked", r"galaxy s2\d", r"case|protector|charger|cover|glass|holder|mount"),
          ("Galaxy S24 clear case", r"case", r"protector only"), ("Galaxy S24 screen protector camera lens protector", r"protector", r"case"),
          ("Samsung Galaxy S23 Ultra unlocked", r"galaxy s2\d", r"case|protector|charger|cover|glass|holder|mount|pen"),
          ("Galaxy privacy screen protector", r"privacy", r""), ("Galaxy screen protector easy install", r"protector", r"case"),
          ("matte screen protector galaxy", r"matte|anti.?glare|protector", r"case"), ("Samsung Galaxy S22 unlocked", r"galaxy s2\d", r"case|protector|charger|cover|glass|holder|mount"),
          ("Galaxy S23 screen protector tempered glass", r"protector|glass", r"case")],
  "r0e": [("wireless earbuds bluetooth charging case", r"earbud|ear buds|earphone", r"case only|cover|tips|replacement"), ("sport earbuds ear hooks running", r"hook|sport|running", r"replacement"),
          ("noise cancelling wireless earbuds", r"earbud|ear buds|earphone", r"case only|cover|tips|replacement"), ("sweat resistant earbuds workout", r"earbud|ear buds|earphone|headphone", r"replacement"),
          ("mini wireless earbuds", r"earbud|ear buds|earphone", r"cover|tips|replacement"), ("open ear headphones running", r"open|bone|headphone", r"replacement"),
          ("true wireless earbuds touch control", r"earbud|ear buds|earphone", r"cover|tips|replacement"), ("waterproof earbuds swimming", r"waterproof|swim|ipx8", r"replacement"),
          ("wireless earbuds long battery", r"earbud|ear buds|earphone", r"cover|tips|replacement"), ("wing tip sport earbuds", r"earbud|ear buds|earphone|sport", r"replacement"),
          ("heart rate earbuds", r"earbud|earphone|headphone", r"replacement")],
  "r0f": [("women little black dress", r"dress", r"shoe|shirt|men's"), ("men oxford dress shoes black", r"oxford|dress shoe", r"women|sock"),
          ("black sheath dress women", r"dress", r"shoe|shirt"), ("men black dress shirt slim fit", r"shirt", r"women"),
          ("men black derby shoes leather", r"shoe|derby|oxford", r"women|sock"), ("black wrap dress women", r"dress", r"shoe|shirt"),
          ("men black dress socks", r"sock", r"women|compression"), ("men black penny loafers", r"loafer", r"women"),
          ("black midi dress women", r"dress", r"shoe|shirt"), ("men cap toe oxford shoes", r"oxford|cap toe|dress shoe", r"women"),
          ("men patent leather tuxedo shoes", r"patent|tuxedo|formal|dress shoe", r"women")],
  "r0g": [("ceramic front brake pads Honda Civic", r"brake pad", r"rotor|caliper|tool|wear sensor")] * 2
       + [("ceramic front brake pads", r"brake pad", r"rotor|caliper|tool|sensor")] * 5
       + [("front brake pads and rotors kit", r"rotor", r"")] + [("ceramic front brake pads", r"brake pad", r"rotor|caliper|tool|sensor")] * 3,
  "r0h": [("gluten free penne pasta", r"pasta|penne", r"bowl|maker|machine|cutter|drainer|strainer|pot|book|cooker|plate|supplement"),
          ("spaghetti pasta box", r"spaghetti|pasta", r"bowl|maker|machine|cutter|drainer|strainer|pot|book|cooker|measure|plate|server|supplement"),
          ("chickpea pasta", r"pasta|rotini|chickpea", r"bowl|maker|machine|cutter|drainer|strainer|pot|book|cooker|plate|supplement"),
          ("rigatoni pasta", r"pasta|rigatoni", r"bowl|maker|machine|cutter|drainer|strainer|pot|book|cooker|plate|supplement"),
          ("protein pasta", r"pasta", r"bowl|maker|machine|cutter|drainer|strainer|pot|book|cooker|plate|supplement|powder"),
          ("fusilli pasta", r"pasta|fusilli", r"bowl|maker|machine|cutter|drainer|strainer|pot|book|cooker|plate|supplement"),
          ("egg noodles", r"noodle", r"bowl|maker|machine|cutter|pot|book|cooker|plate|supplement"),
          ("lentil pasta", r"pasta|lentil", r"bowl|maker|machine|cutter|drainer|strainer|pot|book|cooker|plate|supplement"),
          ("whole wheat pasta", r"pasta|penne", r"bowl|maker|machine|cutter|drainer|strainer|pot|book|cooker|plate|supplement"),
          ("quinoa pasta", r"pasta|quinoa", r"bowl|maker|machine|cutter|drainer|strainer|pot|book|cooker|plate|supplement"),
          ("lasagna noodles", r"lasagna", r"pan|dish|book|plate")],
  "r0i": [("baby plush toy gift set", r"plush|stuffed", r""), ("crystal growing kit kids", r"crystal", r""), ("personalized coffee mug dad", r"mug", r""),
          ("volcano science kit kids", r"volcano|science", r""), ("electronics circuit kit kids", r"circuit|electronic", r""),
          ("birthday balloons party pack", r"balloon", r""), ("kids microscope", r"microscope", r""), ("solar robot kit 12 in 1", r"robot|solar", r""),
          ("toddler sippy cup", r"cup", r""), ("slime kit kids", r"slime", r""), ("rock mineral dig kit", r"dig|mineral|rock|gem", r"")],
  "r0j": [("full motion tv wall mount", r"mount", r""), ("hdmi 2.1 cable 8k", r"hdmi", r""),
          ("55 inch 4k smart tv", r"\btv\b|television", r"stand|mount|remote|cover|cable|antenna|console|bracket|shelf|cabinet|furniture|table|fireplace|light"),
          ("tv stand storage", r"stand|console", r""),
          ("55 inch 4k uhd led tv", r"\btv\b|television", r"stand|mount|remote|cover|cable|antenna|console|bracket|shelf|cabinet|furniture|table|fireplace|light"),
          ("screen cleaner kit tv", r"clean", r""),
          ("oled tv 4k", r"\btv\b|television|oled", r"stand|mount|remote|cover|cable|antenna|console|bracket|shelf|cabinet|furniture|table|fireplace|light")]
       + [("smart tv 4k 55", r"\btv\b|television", r"stand|mount|remote|cover|cable|antenna|console|bracket|shelf|cabinet|furniture|table|fireplace|light")] * 4,
}

# Second pass: listings whose first match was wrong (gloves for "latex", batteries for "Ring", pool noodles for "noodles").
TVX = r"stand|mount|remote|cover|cable|antenna|console|bracket|shelf|cabinet|furniture|table|fireplace|light|adapter"
CAMX = r"battery|batteries|replacement|mount|charger|cover|skin|screwdriver|bracket|plate|chime|sticker|sign"
BLACKDRESS = (r"dress", r"shoe|shirt|men's|sock|heel|sandal")
OVERRIDE = {
  "r0a-5": ("latex mattress", r"mattress", NOT_MATTRESS + r"|glove"),
  "r0c-0": ("floodlight camera wired outdoor", r"cam", CAMX), "r0c-1": ("spotlight camera outdoor wireless security", r"cam", CAMX),
  "r0c-3": ("solar pathway lights outdoor", r"path|pathway|garden|landscape", r""), "r0c-5": ("video doorbell camera wireless", r"doorbell", CAMX),
  "r0c-8": ("motion sensor flood light outdoor", r"flood", r"camera"), "r0c-9": ("selfie ring light", r"ring light", r""),
  "r0d-3": ("Samsung Galaxy S23 clear case", r"case", r"buds|watch|tablet"),
  "r0d-5": ("SAMSUNG Galaxy smartphone unlocked", r"galaxy", r"case|protector|charger|cover|glass|holder|mount|pen|watch|buds|tab"),
  "r0e-9": ("sport wireless earbuds", r"earbud|earphone|headphone", r"cover|tips|replacement|watch|case only"),
  "r0e-10": ("running earbuds waterproof", r"earbud|earphone|headphone", r"cover|tips|replacement|watch|case only"),
  "r0f-0": ("black cocktail dress women",) + BLACKDRESS, "r0f-2": ("black dress women party",) + BLACKDRESS,
  "r0f-3": ("men solid black button down dress shirt", r"shirt", r"women|t-shirt|tee|flag|funny|graphic|plaid|print"),
  "r0f-4": ("men leather dress shoes", r"shoe", r"women|sock|t-shirt|insole|polish|horn|tree"),
  "r0f-5": ("wrap dress women",) + BLACKDRESS, "r0f-8": ("midi dress women",) + BLACKDRESS,
  "r0f-9": ("men black oxford shoes", r"black|oxford", r"women|orange|brown|tan"),
  "r0g-3": ("rear ceramic brake pads", r"brake pad", r"bike|bicycle|shimano|sram|caliper|tool|sensor|scooter|motorcycle|atv"),
  "r0g-9": ("Detroit Axle front ceramic brake pads", r"brake pad", r"bike|bicycle|shimano|sram|caliper|tool|sensor|scooter|motorcycle|atv"),
  "r0i-1": ("crystal growing kit science", r"crystal", r"diamond|painting|jewelry"), "r0i-3": ("volcano science experiment kit", r"science|experiment|volcano", r"lamp"),
  "r0i-4": ("electronics circuit kit kids stem", r"circuit|electronic|stem", r"solder|gun|tool|tester|meter"),
  "r0i-5": ("birthday party balloons", r"balloon", r"cat"), "r0i-7": ("solar robot kit kids", r"robot", r"filter|vacuum|irobot|roomba|replacement|mop"),
  "r0i-9": ("slime kit kids", r"slime", r"car|clean|keyboard"), "r0i-10": ("gemstone dig kit kids", r"dig|excavation|gem|fossil", r"capsule|supplement|iron|vitamin"),
  "r0j-1": ("HDMI cable 4k 120hz", r"hdmi cable|hdmi 2", r"adapter|converter|switch|splitter"),
  "r0j-7": ("TCL 4K UHD smart TV", r"\btv\b", TVX), "r0j-8": ("Samsung 4K UHD smart TV", r"\btv\b", TVX),
  "r0j-9": ("LG 4K UHD smart TV", r"\btv\b", TVX), "r0j-10": ("Sony Bravia 4K TV", r"\btv\b|bravia", TVX),
}
# Pasta: the dataset has no grocery, so these come from Open Food Facts (photos of real packages, CC BY-SA).
OFF_ITEM = {
  "r0h-0": "gluten free brown rice penne", "r0h-1": "spaghetti durum wheat", "r0h-2": "chickpea rotini", "r0h-3": "rigatoni",
  "r0h-4": "protein pasta", "r0h-5": "corn rice fusilli gluten free", "r0h-6": "egg noodles wide", "r0h-7": "red lentil pasta",
  "r0h-8": "whole wheat penne", "r0h-9": "quinoa spaghetti", "r0h-10": "gluten free lasagne",
}
COMMONS_ITEM = {"x1-0": ('restaurant interior tables', r"restaurant"), "x1-1": ('restaurant private dining room', r"dining|restaurant"), "x1-2": ('indian restaurant interior', r"restaurant|indian"), "x1-3": ('sushi restaurant counter', r"sushi"), "x1-4": ('mexican restaurant interior', r"restaurant|mexican|cantina|taqueria"), "x1-5": ('gastropub interior', r"pub|restaurant|bar"), "x2-0": ('pizza funghi', r"pizza"), "x2-1": ('pizza margherita', r"margherita"), "x2-2": ('mushroom pizza', r"pizza"), "x2-3": ('pizza peppers olives', r"pizza"), "x2-4": ('pizza salami', r"pizza"), "x2-5": ('spinach pizza', r"pizza"), "x2-6": ('bbq chicken pizza', r"pizza"), "x2-7": ('sausage pizza', r"pizza"), "x3-0": ('hotel bedroom', r"bedroom|bed\b"), "x3-1": ('beach resort hotel california', r"resort|hotel"), "x3-2": ('hotel pool lounge chairs', r"pool|hotel|resort"), "x3-3": ('modern hotel lobby', r"lobby|hotel"), "x3-4": ('hotel exterior modern', r"hotel"), "x3-5": ('hotel balcony room view', r"hotel|balcony|room"), "x3-6": ('luxury resort pool ocean', r"resort|pool"), "x3-7": ('hotel suites building', r"hotel|suite")}
# Toys: milistu has no toy category, so these come from Hugging Face Marqo/amazon-products-eval (older Amazon listings).
MARQO_ITEM = {"r0i-1": ("crystal growing kit", r"crystal growing"), "r0i-4": ("snap circuits", r"snap circuits"),
              "r0i-5": ("birthday balloons", r"anagram|mylar|latex balloon"), "r0i-7": ("toy robot kit", r"robot kit"), "r0i-9": ("slime kit", r"science kit|slime"), "r0i-3": ("science kit", r"^(?!.*lab in a bag).*(science|experiment|chemistry|volcano).*kit")}
_UNUSED_COMMONS = {
  "r0h-0": ("penne pasta", r"penne|pasta"), "r0h-1": ("spaghetti uncooked", r"spaghetti"), "r0h-2": ("rotini pasta", r"rotini|fusilli|pasta"),
  "r0h-3": ("rigatoni", r"rigatoni"), "r0h-4": ("penne rigate", r"penne"), "r0h-5": ("fusilli", r"fusilli"), "r0h-6": ("egg noodles", r"noodle"),
  "r0h-7": ("macaroni elbows dry", r"macaroni|elbow|pasta"), "r0h-8": ("whole wheat pasta", r"wheat|pasta|penne"), "r0h-9": ("spaghetti dry pasta", r"spaghetti|pasta"),
  "r0h-10": ("lasagna sheets", r"lasagn"),
}

# Wikimedia Commons fallback queries, by kind of product.
COMMONS = {}

def get(u, timeout=90):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=timeout).read()

def hf(q, n=40):
    u = ("https://datasets-server.huggingface.co/search?dataset=milistu/AMAZON-Products-2023&config=default&split=train"
         f"&query={urllib.parse.quote(q)}&length={n}")
    for attempt in range(4):
        try: return json.loads(get(u))["rows"]
        except Exception as e:
            print(f"   search retry ({e})"); time.sleep(4 * (attempt + 1))
    return []

def commons(q, n=20):
    u = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6"
         f"&gsrlimit={n}&gsrsearch={urllib.parse.quote(q)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=600")
    pages = None
    for attempt in range(5):
        time.sleep(1.5 + 4 * attempt)
        try:
            d = json.loads(get(u))
            if "error" in d: print(f"   commons busy, retry ({d['error'].get('code')})"); continue
            pages = d.get("query", {}).get("pages", {}); break
        except Exception as e: print(f"   commons retry ({e})")
    if pages is None: return []
    out = []
    for p in sorted(pages.values(), key=lambda p: p.get("index", 0)):
        ii = p["imageinfo"][0]; m = ii.get("extmetadata", {})
        lic = m.get("LicenseShortName", {}).get("value", "")
        if not re.search(r"CC|Public domain", lic, re.I): continue
        artist = re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", "unknown"))[:80]
        out.append((ii.get("thumburl") or ii["url"], p["title"][5:], lic, artist, ii["descriptionurl"]))
    return out

def marqo(q, n=10):
    u = ("https://datasets-server.huggingface.co/search?dataset=Marqo/amazon-products-eval&config=default&split=data"
         f"&query={urllib.parse.quote(q)}&length={n}")
    for attempt in range(3):
        try: return [r["row"] for r in json.loads(get(u))["rows"]]
        except Exception as e: print(f"   marqo retry ({e})"); time.sleep(4)
    return []

def off(q, n=10):
    u = f"https://search.openfoodfacts.org/search?q={urllib.parse.quote(q)}&page_size={n}&fields=product_name,brands,image_front_url,code"
    for attempt in range(3):
        try: return [h for h in json.loads(get(u)).get("hits", []) if h.get("image_front_url")]
        except Exception as e: print(f"   off retry ({e})"); time.sleep(3)
    return []

def save(raw, tag):
    from PIL import Image
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    im.thumbnail((480, 480))
    canvas = Image.new("RGB", (480, 480), "white"); canvas.paste(im, ((480 - im.width) // 2, (480 - im.height) // 2))
    canvas.save(OUT / f"{tag}.webp", "WEBP", quality=80)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--redo"); ap.add_argument("--tags", help="comma list, or \"override\"") ; a = ap.parse_args()
    tags = set(OVERRIDE) | set(COMMONS_ITEM) | set(OFF_ITEM) | set(MARQO_ITEM) if a.tags == "override" else set((a.tags or "").split(",")) - {""}
    OUT.mkdir(parents=True, exist_ok=True)
    have = set(json.loads(MANIFEST.read_text())) if MANIFEST.exists() else set()
    credits = json.loads(CREDITS.read_text()) if CREDITS.exists() else {}
    cache = {}
    for cid, rows in Q.items():
        used = {credits[t]["url"] for t in credits if t.startswith(cid + "-")}
        for k, (q, must, bad) in enumerate(rows):
            tag = f"{cid}-{k}"
            if (OUT / f"{tag}.webp").exists() and a.redo != cid and tag not in tags: continue
            if tags and tag not in tags: continue
            if tag in credits: used.discard(credits[tag]["url"])
            q, must, bad = OVERRIDE.get(tag, (q, must, bad))
            pick = None
            if tag in MARQO_ITEM:
                mq, mm = MARQO_ITEM[tag]
                for row in marqo(mq):
                    src = (row.get("image") or {}).get("src")
                    if src and re.search(mm, row.get("title", ""), re.I):
                        pick = {"src": "Amazon product photo via Hugging Face Marqo/amazon-products-eval", "title": row["title"][:120], "url": src, "asin": row.get("item_ID")}; break
            if tag in OFF_ITEM:
                for h in off(OFF_ITEM[tag]):
                    url = h["image_front_url"].replace(".400.jpg", ".full.jpg")
                    if url in used: continue
                    pick = {"src": "Open Food Facts · CC BY-SA", "title": f"{h.get('product_name', '')} ({', '.join(b.split(':')[-1] for b in h.get('brands') or [])})", "url": url, "page": f"https://world.openfoodfacts.org/product/{h['code']}"}; break
            if tag in COMMONS_ITEM:
                cq, cm = COMMONS_ITEM[tag]
                for url, title, lic, artist, page in commons(cq):
                    if url in used or not re.search(cm, title, re.I) or re.search(r"dent|tooth|logo|map|\\.svg|\\.pdf|menu card|sign|circa|LOC|\\b1[89]\\d\\d\\b|painting|disney|postcard|drawing|hut|domino|mcdonald", title, re.I): continue
                    pick = {"src": f"Wikimedia Commons · {lic} · {artist}", "title": title, "url": url, "page": page}; break
            if not pick and tag not in COMMONS_ITEM and tag not in OFF_ITEM and tag not in MARQO_ITEM and q not in cache: cache[q] = hf(q)
            for r in ([] if pick or tag in COMMONS_ITEM or tag in OFF_ITEM or tag in MARQO_ITEM else cache[q]):
                row = r["row"]; t = row.get("title") or ""; img = row.get("image") or ""
                if not img or img in used: continue
                if not re.search(must, t, re.I) or (bad and re.search(bad, t, re.I)): continue
                pick = {"src": "Amazon product photo via Hugging Face milistu/AMAZON-Products-2023", "title": t[:120], "url": img, "asin": row.get("parent_asin")}
                break
            if not pick and cid in COMMONS and tag not in COMMONS_ITEM:
                for url, title, lic, artist, page in commons(COMMONS[cid]):
                    if url in used: continue
                    pick = {"src": f"Wikimedia Commons · {lic} · {artist}", "title": title, "url": url, "page": page}; break
            if not pick: print(f"{tag}: nothing found for “{q}”"); continue
            try: save(get(pick["url"]), tag)
            except Exception as e: print(f"{tag}: download failed ({e})"); continue
            used.add(pick["url"]); have.add(tag); credits[tag] = pick
            print(f"{tag}: {pick['title'][:70]}")
            time.sleep(0.3)
        MANIFEST.write_text(json.dumps(sorted(have)) + "\n"); CREDITS.write_text(json.dumps(credits, indent=1))
    print(f"done: {len(have)} images")

if __name__ == "__main__":
    main()
