# One-off: makes Round 0 listings read like a real US marketplace page (long titles, list prices, badges, sales, delivery).
# Edits src/content/play/larkbay/round0.ts in place. Safe to re-run: skips items that already have `ship`.
import re, random
P = "src/content/play/larkbay/round0.ts"
s = open(P, encoding="utf8").read()
T = {
 # r0a mattresses
 'Cool Gel Memory Foam Mattress, Full, 8"': 'Slumberly 8 Inch Cool Gel Memory Foam Mattress, Full, Medium Firm, Bed-in-a-Box',
 'Green Tea Memory Foam Mattress, Full': 'Slumberly 6 Inch Green Tea Memory Foam Mattress, Full Size, Pressure Relief',
 'Memory Foam Mattress, Cooling Cover, Full': 'Cozynest 10" Memory Foam Mattress with Cooling Cover, Full, CertiPUR-US Foam',
 'Kids Innerspring Mattress, Full, Medium Firm': 'Restwell Kids Innerspring Mattress, Full, Medium Firm, Waterproof Cover',
 'Gel Memory Foam Mattress 10", Full': 'Lullabed 10 Inch Gel Memory Foam Mattress, Full, Medium Feel',
 'Natural Latex Mattress, Full, 6"': 'Pure Rest 6" Natural Latex Mattress, Full, Organic Cotton Cover, Sleeps Cool',
 'Memory Foam Bunk Bed Mattress, Full': 'Cozynest 6" Memory Foam Bunk Bed Mattress, Full, Firm, Kids',
 'Pocket Coil Hybrid, Full, Medium Firm': 'Allnight 12" Pocket Coil Hybrid Mattress, Full, Medium Firm, Breathable Cover',
 'Graphite Memory Foam Mattress, Full': 'Lullabed 10" Graphite-Infused Memory Foam Mattress, Full',
 'Bonnell Coil Mattress, Full, 8"': 'Restwell 8" Bonnell Coil Spring Mattress, Full, Medium Firm, Tight Top',
 'Breathable Hybrid Mattress, Full, 10"': 'Allnight 10" Latex Hybrid Mattress, Full, Coils + Natural Latex',
 # r0b socks
 'Graduated Compression Socks 15-20 mmHg, 3 pairs': 'Aeroleg Graduated Compression Socks for Women 15-20 mmHg, Knee High, 3 Pairs',
 'Travel Compression Socks 20-30 mmHg': 'Flyfit Travel Compression Socks for Women 20-30 mmHg, Knee High, Flight Socks',
 'Everyday Support Socks 8-15 mmHg, 6 pairs': 'Calmwalk Everyday Support Socks 8-15 mmHg, Crew, Women, 6 Pairs',
 'Flight Socks 20-30 mmHg, Knee High': 'Medisock Women\'s Flight Socks 20-30 mmHg, Knee High, Moisture Wicking',
 'Medical Compression Stockings 30-40 mmHg': 'Medisock Medical Compression Stockings 30-40 mmHg, Firm Support, Closed Toe',
 'Compression Socks 15-20 mmHg, Wide Calf': 'Aeroleg Wide Calf Compression Socks for Women 15-20 mmHg, Plus Size',
 'Copper Compression Socks 20-30 mmHg, 2 pairs': 'Fitstep Copper Infused Compression Socks 20-30 mmHg, Women, 2 Pairs',
 'Wide Calf Compression Socks 20-30 mmHg': 'Medisock Wide Calf Compression Socks for Women 20-30 mmHg, Knee High',
 'Running Compression Socks 20-30 mmHg': 'Flyfit Running Compression Socks 20-30 mmHg, Women, Cushioned Sole',
 'Diabetic Socks, Non-binding, 4 pairs': 'Calmwalk Diabetic Socks for Women, Non-Binding Loose Top, 4 Pairs',
 'Graduated Socks 20-30 mmHg, Open Toe': 'Fitstep Graduated Compression Socks 20-30 mmHg, Open Toe, Women',
 # r0c lights
 'Floodlight Cam Wired Plus': 'Ring Floodlight Cam Wired Plus, Motion-Activated 1080p HD Security Cam',
 'Spotlight Cam, Battery': 'Ring Spotlight Cam Battery, Outdoor Security Camera with Two-Way Talk',
 '10" Ring Light with Tripod and Phone Holder': 'Glowpod 10" Selfie Ring Light with Tripod Stand and Phone Holder, for Zoom Calls',
 'Smart Pathlight, 2-pack': 'Ring Smart Lighting Pathlight, Battery-Powered, Motion Sensor, 2-Pack',
 'Clip-on Ring Light for Laptop': 'Brightpal Clip-On Ring Light for Laptop and Monitor, Video Conference Light',
 'Video Doorbell, 2nd Gen': 'Ring Video Doorbell (2nd Gen), 1080p HD Video, Easy Installation',
 '12" Desk Ring Light with Phone Mount': 'Lumora 12" Desk Ring Light with Phone Mount, Dimmable, 3 Color Modes',
 '18" Ring Light Kit, Stand and Remote': 'Lumora 18" Ring Light Kit with Floor Stand, Phone Holder and Remote',
 'Floodlight, Battery, Motion Sensor': 'Ring Smart Lighting Floodlight, Battery, Motion-Activated Outdoor Light',
 '6" LED Ring Light with Phone Holder': 'Brightpal 6" LED Desk Ring Light with Phone Holder, USB Powered',
 'Video Call Light, Clamp Mount': 'Camcraft Video Conference Lighting Kit, Clamp Mount, Soft Light for Webcams',
 # r0d phones and protectors
 'Galaxy S24, 128GB, Unlocked': 'Samsung Galaxy S24 Cell Phone, 128GB, Unlocked Android Smartphone, Onyx Black',
 'Tempered Glass Screen Protector, Galaxy S24, 2 Pack': 'Shieldmax Tempered Glass Screen Protector for Galaxy S24, 2 Pack, Case Friendly',
 'Galaxy S24 + Buds Bundle': 'Samsung Galaxy S24 128GB + Galaxy Buds Bundle, Unlocked',
 'Galaxy S24 Clear Case': 'ClearArmor Clear Case for Galaxy S24, Shockproof, Anti-Yellowing',
 'Screen Protector 2 Pack + Camera Lens, Galaxy S24': 'Glassly 2+2 Pack Screen Protector for Galaxy S24 with Camera Lens Protector, 9H Glass',
 'Galaxy S24 Ultra, 512GB': 'Samsung Galaxy S24 Ultra, 512GB, Unlocked, Titanium Gray',
 'Privacy Screen Protector, Galaxy S24, 2 Pack': 'Vuguard Privacy Screen Protector for Galaxy S24, Anti-Spy Tempered Glass, 2 Pack',
 'Tempered Glass, Galaxy S24, Install Frame, 3 Pack': 'Glassly Tempered Glass for Galaxy S24 with Easy Install Frame, 3 Pack',
 'Matte Screen Protector, Galaxy S24, 2 Pack': 'Shieldmax Matte Screen Protector for Galaxy S24, Anti-Glare Glass, 2 Pack',
 'Galaxy S24 FE, 128GB': 'Samsung Galaxy S24 FE, 128GB, Unlocked Android Smartphone, Mint',
 'Ultra-Clear Glass Protector, Galaxy S24, 2 Pack': 'Vuguard Ultra-Clear Tempered Glass Protector for Galaxy S24, 2 Pack',
 # r0e earbuds
 'Pulse Air Wireless Earbuds': 'Sonora Pulse Air Wireless Earbuds, Bluetooth 5.3, 24H Playtime, Charging Case',
 'Run Pro Earbuds with Ear Hooks': 'Fitbeat Run Pro Wireless Earbuds with Ear Hooks, IPX7 Sweatproof, for Running',
 'Studio Buds Wireless, Noise Canceling': 'Auralis Studio Buds True Wireless, Active Noise Canceling, Bluetooth',
 'Sport Loop Earbuds': 'Vexa Sport Loop Wireless Earbuds, IPX5 Sweat Resistant, Secure Fit',
 'Everyday Earbuds Lite': 'Sonora Everyday Earbuds Lite, Compact Wireless Earbuds, Touch Control',
 'TrailRun Open-Ear Buds': 'Fitbeat TrailRun Open-Ear Wireless Headphones, IP55, for Running and Cycling',
 'Classic True Wireless Earbuds': 'Hush Classic True Wireless Earbuds, Bluetooth, Built-in Mic',
 'AquaFit Earbuds': 'Vexa AquaFit Wireless Earbuds, IPX8 Waterproof, Swim and Gym',
 'Office Pods, Long Battery': 'Auralis Office Pods Wireless Earbuds, 40H Battery, Clear Calls',
 'Sprint Wings Earbuds': 'Kinetik Sprint Wings Wireless Sport Earbuds, IPX6, Wing Tips',
 'Gym Buds Pro': 'Kinetik Gym Buds Pro Wireless Earbuds, IPX7, Heart Rate Monitor',
 # r0f
 'Little Black Dress, Size 10': 'Veloura Women\'s Little Black Dress, Sleeveless Cocktail Dress, Size 10',
 "Men's Oxford Dress Shoes, Black, Size 10": "Baxter & Co Men's Oxford Dress Shoes, Black Leather, Lace-Up, Size 10",
 'Black Sheath Dress, Size 10': 'Veloura Women\'s Black Sheath Dress, Knee Length, Work Dress, Size 10',
 "Men's Dress Shirt, Black, Slim Fit": "Harlan Men's Dress Shirt, Black, Slim Fit, Wrinkle Free",
 "Black Leather Derby Shoes, Men's 10": "Norwood Men's Black Leather Derby Shoes, Formal, Size 10",
 'Wrap Dress, Black, Size 10': 'Mira Women\'s Black Wrap Dress, V-Neck, Midi, Size 10',
 "Men's Black Dress Socks, 6 pairs": "Harlan Men's Black Dress Socks, Cotton Blend, 6 Pairs",
 "Classic Black Loafers, Men's 10": "Norwood Men's Classic Black Penny Loafers, Leather, Size 10",
 'Black Midi Dress, Size 10': 'Mira Women\'s Black Midi Dress, Long Sleeve, Size 10',
 "Cap-Toe Oxfords, Black, Men's 10": "Baxter & Co Men's Cap-Toe Oxford Shoes, Black, Size 10",
 "Patent Tuxedo Shoes, Men's 10": "Baxter & Co Men's Patent Leather Tuxedo Shoes, Black, Size 10",
 # r0g
 'Ceramic Front Brake Pads, Civic 2016–2021': 'Stopwell Ceramic Front Brake Pads for Honda Civic 2016–2021, Low Noise',
 'Front Brake Pads, Ford F-150 2015–2020': 'Brakeline Front Brake Pad Set, Severe Duty, for Ford F-150 2015–2020',
 'Ceramic Front Pads, Civic 2017–2021': 'Kinsler Ceramic Front Brake Pads, Honda Civic 2017–2021, with Hardware',
 'Front Brake Pads, Toyota Camry 2018–2023': 'Stopwell Front Ceramic Brake Pads for Toyota Camry 2018–2023',
 'OE-Style Front Pads, Honda Civic 2019': 'Kinsler OE-Style Front Brake Pads for 2019 Honda Civic, Shims Included',
 'Semi-Metallic Front Pads, Civic 2016–2021': 'Brakeline Semi-Metallic Front Brake Pads, Honda Civic 2016–2021',
 'Front Brake Pads, Jeep Wrangler JL': 'Torqa Front Brake Pads for Jeep Wrangler JL, Off-Road Ceramic',
 'Front Pads and Rotors Kit, Civic 2019': 'Stopwell Front Brake Pads and Rotors Kit for 2019 Honda Civic',
 'Performance Front Pads, Chevy Silverado': 'Brakeline Performance Front Brake Pads, Chevy Silverado 1500',
 'Low-Dust Ceramic Front Pads, Civic Sedan 2019': 'Kinsler Low-Dust Ceramic Front Pads, 2019 Honda Civic Sedan',
 'Front Brake Pads, Nissan Altima 2019': 'Torqa Front Brake Pads, Ceramic, for Nissan Altima 2019',
 # r0h
 'Brown Rice Penne, Gluten Free, 6 pack': 'Harvest Lane Gluten Free Brown Rice Penne Pasta, 12 oz Box (Pack of 6)',
 'Classic Spaghetti, Durum Wheat, 6 pack': 'Bellavia Classic Spaghetti, Durum Wheat Semolina, 16 oz (Pack of 6)',
 'Chickpea Rotini, Gluten Free, 6 pack': 'Pulse Kitchen Chickpea Rotini, Gluten Free, High Protein, 8 oz (Pack of 6)',
 'Rigatoni 6 pack, Free Shipping': 'Bellavia Rigatoni Pasta, 16 oz (Pack of 6), Free Shipping on Pantry Orders',
 'Protein Pasta, Added Wheat Gluten, 6 pack': 'Fortis Protein Pasta Penne, with Added Wheat Gluten, 12 oz (Pack of 6)',
 'Corn and Rice Fusilli, Gluten Free, 6 pack': 'Harvest Lane Corn & Rice Fusilli, Gluten Free, 12 oz (Pack of 6)',
 'Wide Egg Noodles, 6 pack': "Nonna's Wide Egg Noodles, 12 oz Bag (Pack of 6)",
 'Lentil Elbows, Gluten Free, 6 pack': 'Pulse Kitchen Red Lentil Elbows, Gluten Free, 8 oz (Pack of 6)',
 'Whole Wheat Penne, 6 pack': 'Bellavia Whole Wheat Penne Rigate, 16 oz (Pack of 6)',
 'Quinoa Spaghetti, Gluten Free, 6 pack': 'Andes Grain Quinoa Spaghetti, Gluten Free, 8 oz (Pack of 6)',
 'Gluten Free Lasagna Sheets, 6 pack': 'Harvest Lane Gluten Free Oven Ready Lasagna, 10 oz (Pack of 6)',
 # r0i
 "Baby's First Birthday Plush Set": "Cuddlebug Baby's First Birthday Plush Gift Set, Ages 0–2",
 'Crystal Growing Kit': 'Labtastic Crystal Growing Kit for Kids, 7 Crystals, Science Gift Ages 8–12',
 'Personalized Coffee Mug, “Best Dad”': 'GiftHaus Personalized "Best Dad Ever" Coffee Mug, 15 oz Ceramic',
 'Build-Your-Own Volcano Kit': 'Labtastic Build Your Own Volcano Kit, Erupting Science Experiment, Ages 8+',
 'Circuit Explorer Kit, 100 Projects': 'Voltkid Circuit Explorer Electronics Kit, 100 Projects, STEM Toy Ages 8+',
 'Birthday Balloon Party Pack': 'Partyline Birthday Balloon Party Pack, 50 Pieces, Banner and Confetti',
 'Kids Microscope, 40x to 400x': 'Optiq Kids Microscope 40x–400x with Slides, Science Kit Ages 8–12',
 'Solar Robot 12-in-1 Kit': 'Voltkid Solar Robot 12-in-1 Building Kit, STEM Science Toy, Ages 8+',
 'Dinosaur Sippy Cup Gift Set': 'Cuddlebug Dinosaur Sippy Cup Gift Set for Toddlers, Ages 1–3',
 'Slime Science Lab': 'Labtastic Slime Science Lab Kit, Chemistry Set for Kids Ages 8+',
 'Rock and Mineral Dig Kit': 'Earthwise Rock and Mineral Dig Kit, 15 Real Specimens, Geology Gift',
 # r0j
 'Universal TV Wall Mount, 32 to 70"': 'Mountix Full Motion TV Wall Mount for 32–70" TVs, Swivel and Tilt',
 'HDMI 2.1 Cable, 120Hz, 6 ft': 'Linkwire HDMI 2.1 Cable 6 ft, 4K 120Hz, 48Gbps, Gaming',
 '55" 4K QLED, 120Hz, Game Mode': 'Vireo 55" Class 4K QLED Smart TV, 120Hz, Game Mode, HDR10+',
 'TV Stand with Storage, up to 60"': 'Oakline TV Stand with Storage for TVs up to 60", Farmhouse Oak',
 '55" 4K Mini-LED, 144Hz': 'Lumora 55" 4K Mini-LED Smart TV, 144Hz, Dolby Vision, VRR',
 'Screen Cleaning Kit': 'Clearly Screen Cleaner Kit, Spray + Microfiber Cloth, for TVs',
 '55" 4K OLED, 120Hz, HDMI 2.1': 'Vireo 55" 4K OLED Smart TV, 120Hz, 4x HDMI 2.1, G-Sync Compatible',
 '55" 4K LED, 120Hz': 'Kestrel 55" Class 4K UHD LED Smart TV, 120Hz Motion Rate',
 '55" 4K QLED, 120Hz, VRR': 'Kestrel 55" 4K QLED Smart TV, 120Hz, VRR, Low Latency Mode',
 '55" 4K Smart TV, 120Hz': 'Halo 55" 4K Smart TV, 120Hz, Built-in Streaming, Dolby Atmos',
 '55" 4K OLED Gaming, 144Hz': 'Lumora 55" 4K OLED Gaming TV, 144Hz, 0.1ms Response',
}
SHIP = ["FREE delivery Tue, Dec 30", "FREE delivery Wed, Dec 31", "FREE delivery Fri, Jan 2", "FREE delivery Tomorrow", "$5.99 delivery Mon, Jan 5", "FREE delivery Sat, Jan 3"]
VAR = {"socks": "+4 colors", "earbuds": "+3 colors", "dress": "+5 sizes", "shirt": "+6 colors", "shoe": "+8 sizes", "case": "+2 colors", "phone": "+3 colors", "mattress": "+4 sizes"}
def num(r):  # "12.4k" -> 12400
    return float(r[:-1]) * 1000 if r.endswith("k") else float(r)
out, n = [], 0
for m in re.finditer(r'\{ name: "((?:[^"\\]|\\.)*)", brand: "[^"]*", price: "\$([\d,]+\.?\d*)", rating: [\d.]+, reviews: "([\d.k]+)"(.*?)g: "(\w+)"( , ad: true|, ad: true)? \}', s):
    pass
def repl(m):
    global n
    whole = m.group(0)
    if "ship:" in whole: return whole
    name, price, reviews, glyph = m.group(1), m.group(2), m.group(3), m.group(4)
    new = T.get(name.replace('\\"', '"'), name.replace('\\"', '"')).replace('"', '\\"')
    rnd = random.Random(name)
    p = float(price.replace(",", ""))
    extra = []
    if rnd.random() < 0.4 and "ad: true" not in whole:
        lp = round(p * rnd.choice([1.15, 1.2, 1.25, 1.33]) ) - 0.01
        extra.append(f'list: "${lp:,.2f}"')
    rv = num(reviews)
    if rv >= 10000 and rnd.random() < 0.6: extra.append(f'bought: "{int(rv/10000)+1}K+ bought in past month"')
    elif rv >= 2000 and rnd.random() < 0.5: extra.append(f'bought: "{int(rv/2000)*100 + 100}+ bought in past month"')
    extra.append(f'ship: "{rnd.choice(SHIP)}"')
    if glyph in VAR and rnd.random() < 0.5: extra.append(f'variants: "{VAR[glyph]}"')
    n += 1
    whole = whole.replace(f'name: "{m.group(1)}"', f'name: "{new}"', 1)
    return whole.replace(f'g: "{glyph}"', ", ".join(extra) + f', g: "{glyph}"', 1)
s2 = re.sub(r'\{ name: "((?:[^"\\]|\\.)*)", brand: "[^"]*", price: "\$([\d,]+\.?\d*)", rating: [\d.]+, reviews: "([\d.k]+)".*?g: "(\w+)"[^}]*\}', repl, s)
# badges: per case, the item with the most reviews (not an ad) is the Best Seller; one more gets Ecomz's Choice
open(P, "w", encoding="utf8").write(s2)
print("enriched", n, "items; titles mapped:", sum(1 for k in T if k.replace('"','\\"') in s))
