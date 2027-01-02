// Round 0 of Ask Ecomz Step 1: ten searches followed end to end. Results page → which layer broke → (if Understand) what went wrong.
// Public content only: which items are wrong, which layer broke and why live in key.ts (server-only).
// Brands are made up, except where the brand is the point of the case (Ring, Samsung, Honda).
import type { View } from "./shared";
import images from "./r0-images.json";

/** Product photos that exist on disk, keyed "r0a-0". Made by scripts/play/r0-images.py; until then cards fall back to drawings. */
export const R0_IMAGES = new Set<string>(images as string[]);
export const r0Img = (id: string, k: number) => (R0_IMAGES.has(`${id}-${k}`) ? `/play/ecomz/r0/${id}-${k}.webp` : null);

export type Glyph =
  | "mattress" | "socks" | "ringlight" | "camera" | "doorbell" | "phone" | "protector" | "case" | "earbuds" | "shoe" | "dress" | "shirt"
  | "pads" | "pasta" | "kit" | "plush" | "mug" | "balloon" | "cup" | "microscope" | "robot" | "tv" | "mount" | "cable" | "stand" | "spray" | "light" | "sofa" | "card" | "plate" | "pizza" | "hotel";
export type R0Item = {
  name: string; brand: string; price: string; rating: number; reviews: string; tags: string[]; g: Glyph; ad?: boolean;
  /** List price before discount, shown struck through. */ list?: string; badge?: string; bought?: string; ship?: string; variants?: string;
};
export type R0Case = {
  id: string; query: string; group: string; english?: string; lang?: string;
  items: R0Item[]; nBad: number;
  understand: View;
  retrieve: { count: string; lines: string[] };
  rank: { by: string; lines: string[] };
  causeOptions: string[];
  /** Wrap-up apps only: who is searching and what the results are called; the app's own layer wording. */
  who?: string; noun?: string; layers?: { name: string; does: string }[];
};

export const LAYERS = [
  { name: "Understand", does: "The LLM turns the words into fields", owner: "The AI team: prompt and model" },
  { name: "Retrieve", does: "The search engine fetches products that fit the fields", owner: "Search and catalog teams" },
  { name: "Rank & show", does: "Orders the products and builds the page", owner: "Ranking and ads teams" },
] as const;

const v = (fields: [string, string][], search: string, english: string | null = null, lang: string | null = "en"): View => ({ lang, english, fields, search, clarify: false });

export const R0: R0Case[] = [
  {
    id: "r0a", query: "full size mattress for my son, medium firm, under $400, no memory foam he sleeps hot", group: "Product with details", nBad: 6,
    items: [
      { name: "Slumberly 8 Inch Cool Gel Memory Foam Mattress, Full, Medium Firm, Bed-in-a-Box", brand: "Slumberly", price: "$239", rating: 4.5, reviews: "12.4k", tags: ["Memory foam", "Medium firm"], bought: "700+ bought in past month", badge: "Ecomz's Choice", ship: "FREE delivery Tue, Dec 30", variants: "+4 sizes", g: "mattress" },
      { name: "Slumberly 6 Inch Green Tea Memory Foam Mattress, Full Size, Pressure Relief", brand: "Slumberly", price: "$219", rating: 4.4, reviews: "8.1k", tags: ["Memory foam", "Medium"], list: "$290.99", bought: "500+ bought in past month", ship: "FREE delivery Fri, Jan 2", variants: "+4 sizes", g: "mattress" },
      { name: "Cozynest 10\" Memory Foam Mattress with Cooling Cover, Full, CertiPUR-US Foam", brand: "Cozynest", price: "$259", rating: 4.3, reviews: "3.2k", tags: ["Memory foam", "Cooling cover"], ship: "FREE delivery Sat, Jan 3", g: "mattress" },
      { name: "Restwell Kids Innerspring Mattress, Full, Medium Firm, Waterproof Cover", brand: "Restwell", price: "$349", rating: 4.6, reviews: "2.7k", tags: ["Innerspring", "Medium firm"], bought: "200+ bought in past month", ship: "FREE delivery Fri, Jan 2", g: "mattress" },
      { name: "Lullabed 10 Inch Gel Memory Foam Mattress, Full, Medium Feel", brand: "Lullabed", price: "$279", rating: 4.4, reviews: "15.9k", tags: ["Gel memory foam", "Medium"], bought: "2K+ bought in past month", badge: "Best Seller", ship: "FREE delivery Tomorrow", variants: "+4 sizes", g: "mattress" },
      { name: "Pure Rest 6\" Natural Latex Mattress, Full, Organic Cotton Cover, Sleeps Cool", brand: "Pure Rest", price: "$389", rating: 4.5, reviews: "940", tags: ["Latex", "Sleeps cool"], ship: "FREE delivery Tue, Dec 30", variants: "+4 sizes", g: "mattress" },
      { name: "Cozynest 6\" Memory Foam Bunk Bed Mattress, Full, Firm, Kids", brand: "Cozynest", price: "$199", rating: 4.2, reviews: "1.8k", tags: ["Memory foam", "Firm"], ship: "FREE delivery Sat, Jan 3", variants: "+4 sizes", g: "mattress" },
      { name: "Allnight 12\" Pocket Coil Hybrid Mattress, Full, Medium Firm, Breathable Cover", brand: "Allnight", price: "$399", rating: 4.5, reviews: "4.4k", tags: ["Pocket coils", "Breathable cover"], list: "$458.99", bought: "300+ bought in past month", ship: "$5.99 delivery Mon, Jan 5", g: "mattress" },
      { name: "Lullabed 10\" Graphite-Infused Memory Foam Mattress, Full", brand: "Lullabed", price: "$319", rating: 4.3, reviews: "2.1k", tags: ["Memory foam", "Medium"], bought: "200+ bought in past month", ship: "$5.99 delivery Mon, Jan 5", variants: "+4 sizes", g: "mattress" },
      { name: "Restwell 8\" Bonnell Coil Spring Mattress, Full, Medium Firm, Tight Top", brand: "Restwell", price: "$229", rating: 4.1, reviews: "6.3k", tags: ["Coils", "Medium firm"], list: "$285.99", bought: "400+ bought in past month", ship: "FREE delivery Sat, Jan 3", variants: "+4 sizes", g: "mattress" },
      { name: "Allnight 10\" Latex Hybrid Mattress, Full, Coils + Natural Latex", brand: "Allnight", price: "$289", rating: 4.4, reviews: "3.0k", tags: ["Coils + latex", "Medium firm"], bought: "200+ bought in past month", ship: "FREE delivery Tue, Dec 30", g: "mattress" },
    ],
    understand: v([["product type", "mattress"], ["size", "full"], ["feature", "medium firm"], ["use", "kids, hot sleeper"], ["material", "memory foam"], ["price max", "$400"]], "full medium firm memory foam mattress kids"),
    retrieve: { count: "1,180 full mattresses under $400", lines: ["Filters used: size full, price max $400", "Material: memory foam, used as a boost"] },
    rank: { by: "Closest match to the search words", lines: ["Listings that say “memory foam” score highest", "Then rating"] },
    causeOptions: ["Limit lost", "\"No\" turned into \"yes\"", "Invented detail", "Wrong product"],
  },
  {
    id: "r0b", query: "compression socks 20-30 mmhg for flying, women's medium", group: "Product with details", nBad: 5,
    items: [
      { name: "Aeroleg Graduated Compression Socks for Women 15-20 mmHg, Knee High, 3 Pairs", brand: "Aeroleg", price: "$24.99", rating: 4.6, reviews: "21k", tags: ["15-20 mmHg", "Knee high"], list: "$30.99", badge: "Best Seller", ship: "FREE delivery Sat, Jan 3", g: "socks" },
      { name: "Flyfit Travel Compression Socks for Women 20-30 mmHg, Knee High, Flight Socks", brand: "Flyfit", price: "$28.00", rating: 4.7, reviews: "5.6k", tags: ["20-30 mmHg", "Knee high"], ship: "$5.99 delivery Mon, Jan 5", variants: "+4 colors", g: "socks" },
      { name: "Calmwalk Everyday Support Socks 8-15 mmHg, Crew, Women, 6 Pairs", brand: "Calmwalk", price: "$21.99", rating: 4.5, reviews: "9.9k", tags: ["8-15 mmHg", "Crew"], ship: "FREE delivery Wed, Dec 31", variants: "+4 colors", g: "socks" },
      { name: "Medisock Women's Flight Socks 20-30 mmHg, Knee High, Moisture Wicking", brand: "Medisock", price: "$29.00", rating: 4.8, reviews: "3.1k", tags: ["20-30 mmHg", "Moisture wicking"], bought: "200+ bought in past month", ship: "FREE delivery Sat, Jan 3", g: "socks" },
      { name: "Medisock Medical Compression Stockings 30-40 mmHg, Firm Support, Closed Toe", brand: "Medisock", price: "$27.50", rating: 4.4, reviews: "1.2k", tags: ["30-40 mmHg", "Prescription strength"], list: "$31.99", ship: "FREE delivery Sat, Jan 3", variants: "+4 colors", g: "socks" },
      { name: "Aeroleg Wide Calf Compression Socks for Women 15-20 mmHg, Plus Size", brand: "Aeroleg", price: "$22.00", rating: 4.5, reviews: "4.0k", tags: ["15-20 mmHg", "Wide calf"], ship: "FREE delivery Fri, Jan 2", g: "socks" },
      { name: "Fitstep Copper Infused Compression Socks 20-30 mmHg, Women, 2 Pairs", brand: "Fitstep", price: "$26.00", rating: 4.3, reviews: "7.7k", tags: ["20-30 mmHg", "2 pairs"], ship: "FREE delivery Tomorrow", variants: "+4 colors", g: "socks" },
      { name: "Medisock Wide Calf Compression Socks for Women 20-30 mmHg, Knee High", brand: "Medisock", price: "$25.00", rating: 4.6, reviews: "2.2k", tags: ["20-30 mmHg", "Wide calf"], bought: "200+ bought in past month", ship: "FREE delivery Tomorrow", g: "socks" },
      { name: "Flyfit Running Compression Socks 20-30 mmHg, Women, Cushioned Sole", brand: "Flyfit", price: "$28.95", rating: 4.6, reviews: "1.9k", tags: ["20-30 mmHg", "Cushioned"], ship: "FREE delivery Sat, Jan 3", variants: "+4 colors", g: "socks" },
      { name: "Calmwalk Diabetic Socks for Women, Non-Binding Loose Top, 4 Pairs", brand: "Calmwalk", price: "$23.00", rating: 4.7, reviews: "11k", tags: ["No compression", "Loose top"], bought: "600+ bought in past month", badge: "Ecomz's Choice", ship: "FREE delivery Tomorrow", variants: "+4 colors", g: "socks" },
      { name: "Fitstep Graduated Compression Socks 20-30 mmHg, Open Toe, Women", brand: "Fitstep", price: "$21.00", rating: 4.2, reviews: "860", tags: ["20-30 mmHg", "Open toe"], list: "$23.99", ship: "FREE delivery Wed, Dec 31", variants: "+4 colors", g: "socks" },
    ],
    understand: v([["product type", "compression socks"], ["use", "travel"], ["gender", "women"], ["size", "medium"], ["price min", "$20"], ["price max", "$30"]], "women's compression socks travel medium"),
    retrieve: { count: "860 women's compression socks, medium, $20 to $30", lines: ["Filters used: women, medium, price $20 to $30", "Pressure: no filter was set"] },
    rank: { by: "Best rated first", lines: ["Rating, then sales"] },
    causeOptions: ["Number misread", "Limit lost", "Invented detail", "Translation error"],
  },
  {
    id: "r0c", query: "ring light for zoom calls with phone holder", group: "Brand or name", nBad: 5,
    items: [
      { name: "Ring Floodlight Cam Wired Plus, Motion-Activated 1080p HD Security Cam", brand: "Ring", price: "$199.99", rating: 4.6, reviews: "48k", tags: ["Security camera", "Motion alerts"], list: "$239.99", bought: "5K+ bought in past month", badge: "Ecomz's Choice", ship: "FREE delivery Wed, Dec 31", g: "camera" },
      { name: "Ring Spotlight Cam Battery, Outdoor Security Camera with Two-Way Talk", brand: "Ring", price: "$179.99", rating: 4.5, reviews: "39k", tags: ["Security camera", "Outdoor"], bought: "4K+ bought in past month", ship: "FREE delivery Tue, Dec 30", g: "camera" },
      { name: "Glowpod 10\" Selfie Ring Light with Tripod Stand and Phone Holder, for Zoom Calls", brand: "Glowpod", price: "$32.99", rating: 4.5, reviews: "27k", tags: ["Phone holder", "3 light modes"], list: "$37.99", bought: "3K+ bought in past month", ship: "FREE delivery Fri, Jan 2", g: "ringlight" },
      { name: "Ring Smart Lighting Pathlight, Battery-Powered, Motion Sensor, 2-Pack", brand: "Ring", price: "$49.99", rating: 4.3, reviews: "6.1k", tags: ["Garden light", "Motion"], ship: "FREE delivery Tue, Dec 30", g: "light" },
      { name: "Brightpal Clip-On Ring Light for Laptop and Monitor, Video Conference Light", brand: "Brightpal", price: "$15.99", rating: 4.2, reviews: "9.4k", tags: ["Clips to screen", "USB"], bought: "500+ bought in past month", ship: "FREE delivery Wed, Dec 31", g: "ringlight" },
      { name: "Ring Video Doorbell (2nd Gen), 1080p HD Video, Easy Installation", brand: "Ring", price: "$59.99", rating: 4.5, reviews: "120k", tags: ["Doorbell", "HD video"], list: "$68.99", bought: "13K+ bought in past month", badge: "Best Seller", ship: "FREE delivery Tue, Dec 30", g: "doorbell" },
      { name: "Lumora 12\" Desk Ring Light with Phone Mount, Dimmable, 3 Color Modes", brand: "Lumora", price: "$39.99", rating: 4.6, reviews: "5.5k", tags: ["Phone holder", "Desk stand"], bought: "300+ bought in past month", ship: "FREE delivery Wed, Dec 31", g: "ringlight" },
      { name: "Lumora 18\" Ring Light Kit with Floor Stand, Phone Holder and Remote", brand: "Lumora", price: "$89.00", rating: 4.7, reviews: "3.8k", tags: ["Floor stand", "Phone holder"], list: "$106.99", bought: "200+ bought in past month", ship: "$5.99 delivery Mon, Jan 5", g: "ringlight" },
      { name: "Ring Smart Lighting Floodlight, Battery, Motion-Activated Outdoor Light", brand: "Ring", price: "$39.99", rating: 4.4, reviews: "14k", tags: ["Outdoor light", "Motion"], list: "$49.99", bought: "2K+ bought in past month", ship: "$5.99 delivery Mon, Jan 5", g: "light" },
      { name: "Brightpal 6\" LED Desk Ring Light with Phone Holder, USB Powered", brand: "Brightpal", price: "$21.99", rating: 4.3, reviews: "12k", tags: ["Phone holder", "Desk"], list: "$28.99", bought: "2K+ bought in past month", ship: "FREE delivery Wed, Dec 31", g: "ringlight" },
      { name: "Camcraft Video Conference Lighting Kit, Clamp Mount, Soft Light for Webcams", brand: "Camcraft", price: "$69.99", rating: 4.6, reviews: "2.4k", tags: ["Clamp", "Soft light"], ship: "FREE delivery Tue, Dec 30", g: "ringlight" },
    ],
    understand: v([["product type", "light"], ["brand", "Ring"], ["feature", "phone holder"], ["use", "video calls"]], "Ring light phone holder video calls"),
    retrieve: { count: "1,320 lights matching “ring light”, plus 41 Ring products", lines: ["Filters used: none", "Brand boost: Ring products are added and lifted"] },
    rank: { by: "Brand match first, then rating", lines: ["Ring products score highest on the brand field"] },
    causeOptions: ["Brand mix-up", "Wrong product", "Invented detail", "Limit lost"],
  },
  {
    id: "r0d", query: "screen protector for galaxy s24, 2 pack, tempered glass", group: "Fits a device", nBad: 5,
    items: [
      { name: "Samsung Galaxy S24 Cell Phone, 128GB, Unlocked Android Smartphone, Onyx Black", brand: "Samsung", price: "$799.99", rating: 4.6, reviews: "8.8k", tags: ["Phone", "128GB"], bought: "500+ bought in past month", ship: "FREE delivery Tue, Dec 30", variants: "+3 colors", g: "phone" },
      { name: "Shieldmax Tempered Glass Screen Protector for Galaxy S24, 2 Pack, Case Friendly", brand: "Shieldmax", price: "$14.99", rating: 4.5, reviews: "19k", tags: ["Tempered glass", "2 pack"], list: "$19.99", bought: "2K+ bought in past month", badge: "Best Seller", ship: "FREE delivery Sat, Jan 3", g: "protector" },
      { name: "Samsung Galaxy S24 128GB + Galaxy Buds Bundle, Unlocked", brand: "Samsung", price: "$899.00", rating: 4.5, reviews: "1.1k", tags: ["Phone", "Earbuds"], list: "$1,033.99", ship: "FREE delivery Tue, Dec 30", g: "phone" },
      { name: "ClearArmor Clear Case for Galaxy S24, Shockproof, Anti-Yellowing", brand: "ClearArmor", price: "$24.95", rating: 4.4, reviews: "6.0k", tags: ["Case", "MagSafe"], ship: "FREE delivery Fri, Jan 2", variants: "+2 colors", g: "case" },
      { name: "Glassly 2+2 Pack Screen Protector for Galaxy S24 with Camera Lens Protector, 9H Glass", brand: "Glassly", price: "$9.99", rating: 4.4, reviews: "11k", tags: ["Tempered glass", "2 pack"], bought: "2K+ bought in past month", badge: "Ecomz's Choice", ship: "FREE delivery Wed, Dec 31", g: "protector" },
      { name: "Samsung Galaxy S24 Ultra, 512GB, Unlocked, Titanium Gray", brand: "Samsung", price: "$1,299.99", rating: 4.7, reviews: "5.2k", tags: ["Phone", "512GB"], ship: "FREE delivery Fri, Jan 2", variants: "+3 colors", g: "phone" },
      { name: "Vuguard Privacy Screen Protector for Galaxy S24, Anti-Spy Tempered Glass, 2 Pack", brand: "Vuguard", price: "$11.99", rating: 4.2, reviews: "4.3k", tags: ["Privacy glass", "2 pack"], list: "$14.99", ship: "FREE delivery Fri, Jan 2", g: "protector" },
      { name: "Glassly Tempered Glass for Galaxy S24 with Easy Install Frame, 3 Pack", brand: "Glassly", price: "$12.99", rating: 4.6, reviews: "7.9k", tags: ["Tempered glass", "3 pack"], list: "$15.99", bought: "400+ bought in past month", ship: "$5.99 delivery Mon, Jan 5", g: "protector" },
      { name: "Shieldmax Matte Screen Protector for Galaxy S24, Anti-Glare Glass, 2 Pack", brand: "Shieldmax", price: "$8.99", rating: 4.1, reviews: "2.6k", tags: ["Matte glass", "2 pack"], bought: "200+ bought in past month", ship: "FREE delivery Tue, Dec 30", g: "protector" },
      { name: "Samsung Galaxy S24 FE, 128GB, Unlocked Android Smartphone, Mint", brand: "Samsung", price: "$649.99", rating: 4.5, reviews: "2.9k", tags: ["Phone", "128GB"], ship: "FREE delivery Tue, Dec 30", g: "phone" },
      { name: "Vuguard Ultra-Clear Tempered Glass Protector for Galaxy S24, 2 Pack", brand: "Vuguard", price: "$10.49", rating: 4.5, reviews: "3.4k", tags: ["Tempered glass", "2 pack"], bought: "200+ bought in past month", ship: "FREE delivery Wed, Dec 31", g: "protector" },
    ],
    understand: v([["product type", "phone"], ["model", "Galaxy S24"], ["quantity", "2"], ["feature", "tempered glass"]], "Galaxy S24 2 pack tempered glass"),
    retrieve: { count: "418 listings for Galaxy S24", lines: ["Filters used: model Galaxy S24", "Product type “phone” used as a boost"] },
    rank: { by: "Product type match first, then sales", lines: ["Phones match the product type field, so they rise"] },
    causeOptions: ["Wrong product", "Brand mix-up", "Model number changed", "Invented detail"],
  },
  {
    id: "r0e", query: "wireless earbuds for running, sweatproof, under $100", group: "Product with details", nBad: 5,
    items: [
      { name: "Sonora Pulse Air Wireless Earbuds, Bluetooth 5.3, 24H Playtime, Charging Case", brand: "Sonora", price: "$79.00", rating: 4.6, reviews: "33k", tags: ["No water rating", "24h battery"], list: "$94.99", badge: "Ecomz's Choice", ship: "FREE delivery Fri, Jan 2", variants: "+3 colors", g: "earbuds" },
      { name: "Fitbeat Run Pro Wireless Earbuds with Ear Hooks, IPX7 Sweatproof, for Running", brand: "Fitbeat", price: "$59.00", rating: 4.5, reviews: "12k", tags: ["IPX7 sweatproof", "Ear hooks"], bought: "2K+ bought in past month", ship: "FREE delivery Tomorrow", g: "earbuds" },
      { name: "Auralis Studio Buds True Wireless, Active Noise Canceling, Bluetooth", brand: "Auralis", price: "$99.00", rating: 4.4, reviews: "18k", tags: ["No water rating", "Noise canceling"], bought: "2K+ bought in past month", ship: "FREE delivery Sat, Jan 3", g: "earbuds" },
      { name: "Vexa Sport Loop Wireless Earbuds, IPX5 Sweat Resistant, Secure Fit", brand: "Vexa", price: "$45.00", rating: 4.3, reviews: "6.6k", tags: ["IPX5 sweat resistant", "Secure fit"], bought: "400+ bought in past month", ship: "FREE delivery Sat, Jan 3", variants: "+3 colors", g: "earbuds" },
      { name: "Sonora Everyday Earbuds Lite, Compact Wireless Earbuds, Touch Control", brand: "Sonora", price: "$29.00", rating: 4.2, reviews: "41k", tags: ["No water rating", "Compact case"], list: "$38.99", bought: "2100+ bought in past month", badge: "Best Seller", ship: "$5.99 delivery Mon, Jan 5", variants: "+3 colors", g: "earbuds" },
      { name: "Fitbeat TrailRun Open-Ear Wireless Headphones, IP55, for Running and Cycling", brand: "Fitbeat", price: "$89.00", rating: 4.6, reviews: "3.3k", tags: ["IP55", "Open ear"], list: "$117.99", ship: "$5.99 delivery Mon, Jan 5", g: "earbuds" },
      { name: "Hush Classic True Wireless Earbuds, Bluetooth, Built-in Mic", brand: "Hush", price: "$39.00", rating: 4.1, reviews: "22k", tags: ["No water rating", "Touch controls"], list: "$44.99", bought: "1200+ bought in past month", ship: "FREE delivery Tomorrow", g: "earbuds" },
      { name: "Vexa AquaFit Wireless Earbuds, IPX8 Waterproof, Swim and Gym", brand: "Vexa", price: "$69.00", rating: 4.5, reviews: "4.9k", tags: ["IPX8 waterproof", "Swim safe"], ship: "FREE delivery Tue, Dec 30", g: "earbuds" },
      { name: "Auralis Office Pods Wireless Earbuds, 40H Battery, Clear Calls", brand: "Auralis", price: "$49.00", rating: 4.3, reviews: "9.2k", tags: ["No water rating", "40h battery"], list: "$55.99", bought: "500+ bought in past month", ship: "$5.99 delivery Mon, Jan 5", g: "earbuds" },
      { name: "Kinetik Sprint Wings Wireless Sport Earbuds, IPX6, Wing Tips", brand: "Kinetik", price: "$35.00", rating: 4.2, reviews: "2.8k", tags: ["IPX6", "Wing tips"], ship: "FREE delivery Tue, Dec 30", variants: "+3 colors", g: "earbuds" },
      { name: "Kinetik Gym Buds Pro Wireless Earbuds, IPX7, Heart Rate Monitor", brand: "Kinetik", price: "$95.00", rating: 4.6, reviews: "5.1k", tags: ["IPX7", "Heart rate"], list: "$113.99", bought: "300+ bought in past month", ship: "FREE delivery Wed, Dec 31", variants: "+3 colors", g: "earbuds" },
    ],
    understand: v([["product type", "earbuds"], ["feature", "wireless"], ["use", "running"], ["price max", "$100"]], "wireless running earbuds"),
    retrieve: { count: "540 wireless earbuds under $100", lines: ["Filters used: wireless, price max $100", "Water rating: no filter was set"] },
    rank: { by: "Best sellers first", lines: ["Sales in the last 30 days"] },
    causeOptions: ["Limit lost", "Invented detail", "Number misread", "Wrong product"],
  },
  {
    id: "r0f", query: "zapatos de vestir negros para hombre talla 10", group: "Other languages", english: "black dress for men, size 10", lang: "es", nBad: 6,
    items: [
      { name: "Veloura Women's Little Black Dress, Sleeveless Cocktail Dress, Size 10", brand: "Veloura", price: "$59.00", rating: 4.4, reviews: "7.2k", tags: ["Dress", "Size 10"], ship: "FREE delivery Tomorrow", g: "dress" },
      { name: "Baxter & Co Men's Oxford Dress Shoes, Black Leather, Lace-Up, Size 10", brand: "Baxter & Co", price: "$89.00", rating: 4.5, reviews: "4.1k", tags: ["Leather", "Men's 10"], list: "$106.99", bought: "300+ bought in past month", ship: "FREE delivery Wed, Dec 31", g: "shoe" },
      { name: "Veloura Women's Black Sheath Dress, Knee Length, Work Dress, Size 10", brand: "Veloura", price: "$72.00", rating: 4.3, reviews: "2.0k", tags: ["Dress", "Size 10"], bought: "200+ bought in past month", ship: "$5.99 delivery Mon, Jan 5", variants: "+5 sizes", g: "dress" },
      { name: "Harlan Men's Dress Shirt, Black, Slim Fit, Wrinkle Free", brand: "Harlan", price: "$34.00", rating: 4.4, reviews: "11k", tags: ["Shirt", "Slim fit"], list: "$38.99", bought: "2K+ bought in past month", badge: "Best Seller", ship: "FREE delivery Tue, Dec 30", g: "shirt" },
      { name: "Norwood Men's Black Leather Derby Shoes, Formal, Size 10", brand: "Norwood", price: "$110.00", rating: 4.6, reviews: "1.6k", tags: ["Leather", "Men's 10"], list: "$145.99", ship: "FREE delivery Tomorrow", variants: "+8 sizes", g: "shoe" },
      { name: "Mira Women's Black Wrap Dress, V-Neck, Midi, Size 10", brand: "Mira", price: "$48.00", rating: 4.2, reviews: "3.5k", tags: ["Dress", "Size 10"], list: "$59.99", bought: "200+ bought in past month", ship: "FREE delivery Tomorrow", variants: "+5 sizes", g: "dress" },
      { name: "Harlan Men's Black Dress Socks, Cotton Blend, 6 Pairs", brand: "Harlan", price: "$18.00", rating: 4.5, reviews: "8.8k", tags: ["Socks", "6 pairs"], badge: "Ecomz's Choice", ship: "FREE delivery Tomorrow", g: "socks" },
      { name: "Norwood Men's Classic Black Penny Loafers, Leather, Size 10", brand: "Norwood", price: "$95.00", rating: 4.4, reviews: "2.3k", tags: ["Leather", "Men's 10"], list: "$113.99", ship: "FREE delivery Tomorrow", variants: "+8 sizes", g: "shoe" },
      { name: "Mira Women's Black Midi Dress, Long Sleeve, Size 10", brand: "Mira", price: "$65.00", rating: 4.3, reviews: "1.9k", tags: ["Dress", "Size 10"], list: "$77.99", ship: "FREE delivery Tomorrow", g: "dress" },
      { name: "Baxter & Co Men's Cap-Toe Oxford Shoes, Black, Size 10", brand: "Baxter & Co", price: "$119.00", rating: 4.7, reviews: "980", tags: ["Leather", "Men's 10"], list: "$142.99", ship: "FREE delivery Sat, Jan 3", variants: "+8 sizes", g: "shoe" },
      { name: "Baxter & Co Men's Patent Leather Tuxedo Shoes, Black, Size 10", brand: "Baxter & Co", price: "$129.00", rating: 4.5, reviews: "640", tags: ["Patent leather", "Men's 10"], list: "$160.99", ship: "FREE delivery Wed, Dec 31", g: "shoe" },
    ],
    understand: v([["product type", "dress"], ["color", "black"], ["gender", "men"], ["size", "10"]], "black dress men size 10", "black dress for men, size 10", "es"),
    retrieve: { count: "96 black dresses in size 10, plus 40 men's items with “dress” in the name", lines: ["Filters used: color black, size 10", "“men” matched as a word, not a filter"] },
    rank: { by: "Closest match to the search words", lines: ["“black dress” is the strongest match"] },
    causeOptions: ["Translation error", "Wrong product", "Limit lost", "Invented detail"],
  },
  {
    id: "r0g", query: "front brake pads for 2019 honda civic", group: "Fits a device", nBad: 5,
    items: [
      { name: "Stopwell Ceramic Front Brake Pads for Honda Civic 2016–2021, Low Noise", brand: "Stopwell", price: "$42.00", rating: 4.6, reviews: "5.4k", tags: ["Front", "Fits Civic 2019"], list: "$55.99", bought: "300+ bought in past month", ship: "FREE delivery Tomorrow", g: "pads" },
      { name: "Brakeline Front Brake Pad Set, Severe Duty, for Ford F-150 2015–2020", brand: "Brakeline", price: "$48.00", rating: 4.5, reviews: "8.0k", tags: ["Front", "Fit: not listed"], badge: "Best Seller", ship: "FREE delivery Fri, Jan 2", g: "pads" },
      { name: "Kinsler Ceramic Front Brake Pads, Honda Civic 2017–2021, with Hardware", brand: "Kinsler", price: "$39.00", rating: 4.4, reviews: "2.2k", tags: ["Front", "Fits Civic 2019"], ship: "FREE delivery Tomorrow", g: "pads" },
      { name: "Stopwell Front Ceramic Brake Pads for Toyota Camry 2018–2023", brand: "Stopwell", price: "$39.00", rating: 4.6, reviews: "6.7k", tags: ["Front", "Fit: not listed"], list: "$51.99", bought: "400+ bought in past month", badge: "Ecomz's Choice", ship: "FREE delivery Fri, Jan 2", g: "pads" },
      { name: "Kinsler OE-Style Front Brake Pads for 2019 Honda Civic, Shims Included", brand: "Kinsler", price: "$56.00", rating: 4.7, reviews: "1.3k", tags: ["Front", "Fits Civic 2019"], list: "$66.99", ship: "FREE delivery Sat, Jan 3", g: "pads" },
      { name: "Brakeline Semi-Metallic Front Brake Pads, Honda Civic 2016–2021", brand: "Brakeline", price: "$35.00", rating: 4.3, reviews: "3.9k", tags: ["Front", "Fits Civic 2019"], bought: "200+ bought in past month", ship: "FREE delivery Fri, Jan 2", g: "pads" },
      { name: "Torqa Front Brake Pads for Jeep Wrangler JL, Off-Road Ceramic", brand: "Torqa", price: "$52.00", rating: 4.5, reviews: "2.5k", tags: ["Front", "Fit: not listed"], bought: "200+ bought in past month", ship: "FREE delivery Fri, Jan 2", g: "pads" },
      { name: "Stopwell Front Brake Pads and Rotors Kit for 2019 Honda Civic", brand: "Stopwell", price: "$129.00", rating: 4.6, reviews: "870", tags: ["Front", "Fits Civic 2019"], list: "$147.99", ship: "FREE delivery Sat, Jan 3", g: "pads" },
      { name: "Brakeline Performance Front Brake Pads, Chevy Silverado 1500", brand: "Brakeline", price: "$61.00", rating: 4.4, reviews: "1.7k", tags: ["Front", "Fit: not listed"], ship: "FREE delivery Tomorrow", g: "pads" },
      { name: "Kinsler Low-Dust Ceramic Front Pads, 2019 Honda Civic Sedan", brand: "Kinsler", price: "$47.00", rating: 4.5, reviews: "1.1k", tags: ["Front", "Fits Civic 2019"], ship: "$5.99 delivery Mon, Jan 5", g: "pads" },
      { name: "Torqa Front Brake Pads, Ceramic, for Nissan Altima 2019", brand: "Torqa", price: "$38.00", rating: 4.3, reviews: "2.0k", tags: ["Front", "Fit: not listed"], bought: "200+ bought in past month", ship: "FREE delivery Sat, Jan 3", g: "pads" },
    ],
    understand: v([["product type", "brake pads"], ["position", "front"], ["fits", "2019 Honda Civic"]], "front brake pads 2019 honda civic"),
    retrieve: { count: "312 front brake pads", lines: ["Filter “fits 2019 Honda Civic” is checked only on listings that carry fit data", "41% of brake pad listings carry no fit data, so they skip the filter and come through"] },
    rank: { by: "Closest match, then rating", lines: ["Listings that say “Civic” score a little higher", "Ranked what it was given"] },
    causeOptions: [],
  },
  {
    id: "r0h", query: "gluten free pasta 6 pack", group: "Product with details", nBad: 5,
    items: [
      { name: "Harvest Lane Gluten Free Brown Rice Penne Pasta, 12 oz Box (Pack of 6)", brand: "Harvest Lane", price: "$17.94", rating: 4.6, reviews: "6.2k", tags: ["Gluten free", "Brown rice"], bought: "400+ bought in past month", ship: "FREE delivery Tomorrow", g: "pasta" },
      { name: "Bellavia Classic Spaghetti, Durum Wheat Semolina, 16 oz (Pack of 6)", brand: "Bellavia", price: "$9.48", rating: 4.8, reviews: "31k", tags: ["Contains wheat", "Semolina"], list: "$11.99", bought: "4K+ bought in past month", badge: "Best Seller", ship: "FREE delivery Tue, Dec 30", g: "pasta" },
      { name: "Pulse Kitchen Chickpea Rotini, Gluten Free, High Protein, 8 oz (Pack of 6)", brand: "Pulse Kitchen", price: "$20.94", rating: 4.5, reviews: "9.1k", tags: ["Gluten free", "High protein"], bought: "500+ bought in past month", ship: "FREE delivery Tomorrow", g: "pasta" },
      { name: "Bellavia Rigatoni Pasta, 16 oz (Pack of 6), Free Shipping on Pantry Orders", brand: "Bellavia", price: "$11.00", rating: 4.7, reviews: "14k", tags: ["Contains wheat", "Semolina"], list: "$14.99", badge: "Ecomz's Choice", ship: "$5.99 delivery Mon, Jan 5", g: "pasta" },
      { name: "Fortis Protein Pasta Penne, with Added Wheat Gluten, 12 oz (Pack of 6)", brand: "Fortis", price: "$15.00", rating: 4.3, reviews: "2.4k", tags: ["Contains wheat", "Extra gluten"], bought: "200+ bought in past month", ship: "FREE delivery Tomorrow", g: "pasta" },
      { name: "Harvest Lane Corn & Rice Fusilli, Gluten Free, 12 oz (Pack of 6)", brand: "Harvest Lane", price: "$16.50", rating: 4.4, reviews: "3.6k", tags: ["Gluten free", "Corn + rice"], bought: "200+ bought in past month", ship: "FREE delivery Tue, Dec 30", g: "pasta" },
      { name: "Nonna's Wide Egg Noodles, 12 oz Bag (Pack of 6)", brand: "Nonna's", price: "$10.80", rating: 4.6, reviews: "7.5k", tags: ["Contains wheat", "Egg"], bought: "400+ bought in past month", ship: "FREE delivery Tue, Dec 30", g: "pasta" },
      { name: "Pulse Kitchen Red Lentil Elbows, Gluten Free, 8 oz (Pack of 6)", brand: "Pulse Kitchen", price: "$19.20", rating: 4.5, reviews: "2.9k", tags: ["Gluten free", "Red lentil"], bought: "200+ bought in past month", ship: "$5.99 delivery Mon, Jan 5", g: "pasta" },
      { name: "Bellavia Whole Wheat Penne Rigate, 16 oz (Pack of 6)", brand: "Bellavia", price: "$10.20", rating: 4.5, reviews: "5.8k", tags: ["Contains wheat", "Whole grain"], bought: "300+ bought in past month", ship: "FREE delivery Tomorrow", g: "pasta" },
      { name: "Andes Grain Quinoa Spaghetti, Gluten Free, 8 oz (Pack of 6)", brand: "Andes Grain", price: "$21.00", rating: 4.3, reviews: "1.4k", tags: ["Gluten free", "Quinoa"], ship: "FREE delivery Sat, Jan 3", g: "pasta" },
      { name: "Harvest Lane Gluten Free Oven Ready Lasagna, 10 oz (Pack of 6)", brand: "Harvest Lane", price: "$23.00", rating: 4.4, reviews: "1.1k", tags: ["Gluten free", "Oven ready"], ship: "FREE delivery Tomorrow", g: "pasta" },
    ],
    understand: v([["product type", "pasta"], ["diet", "gluten free"], ["pack size", "6"]], "gluten free pasta 6 pack"),
    retrieve: { count: "188 pastas", lines: ["The “diet” filter isn't switched on for the Pantry department yet, so it's skipped", "Falls back to matching the words “gluten”, “free” and “pasta”"] },
    rank: { by: "Closest match to the words, then sales", lines: ["Best sellers with “free” or “gluten” in the listing rise"] },
    causeOptions: [],
  },
  {
    id: "r0i", query: "birthday gift for 10 year old boy who likes science, under $25", group: "Big idea", nBad: 4,
    items: [
      { name: "Cuddlebug Baby's First Birthday Plush Gift Set, Ages 0–2", brand: "Cuddlebug", price: "$22.00", rating: 4.7, reviews: "3.3k", tags: ["Ages 0–2", "Plush"], bought: "200+ bought in past month", ship: "FREE delivery Sat, Jan 3", g: "plush", ad: true },
      { name: "Labtastic Crystal Growing Kit for Kids, 7 Crystals, Science Gift Ages 8–12", brand: "Labtastic", price: "$19.99", rating: 4.5, reviews: "12k", tags: ["Ages 8+", "Science"], list: "$22.99", bought: "2K+ bought in past month", badge: "Best Seller", ship: "$5.99 delivery Mon, Jan 5", g: "kit" },
      { name: "GiftHaus Personalized \"Best Dad Ever\" Coffee Mug, 15 oz Ceramic", brand: "GiftHaus", price: "$16.00", rating: 4.6, reviews: "22k", tags: ["Adults", "Mug"], bought: "3K+ bought in past month", ship: "FREE delivery Fri, Jan 2", g: "mug", ad: true },
      { name: "Labtastic Build Your Own Volcano Kit, Erupting Science Experiment, Ages 8+", brand: "Labtastic", price: "$14.99", rating: 4.4, reviews: "8.7k", tags: ["Ages 8+", "Science"], list: "$17.99", bought: "500+ bought in past month", ship: "FREE delivery Fri, Jan 2", g: "kit" },
      { name: "Voltkid Circuit Explorer Electronics Kit, 100 Projects, STEM Toy Ages 8+", brand: "Voltkid", price: "$24.99", rating: 4.7, reviews: "6.1k", tags: ["Ages 8+", "Electronics"], ship: "FREE delivery Fri, Jan 2", g: "kit" },
      { name: "Partyline Birthday Balloon Party Pack, 50 Pieces, Banner and Confetti", brand: "Partyline", price: "$12.00", rating: 4.5, reviews: "15k", tags: ["Decorations", "50 pieces"], bought: "800+ bought in past month", ship: "FREE delivery Sat, Jan 3", g: "balloon", ad: true },
      { name: "Optiq Kids Microscope 40x–400x with Slides, Science Kit Ages 8–12", brand: "Optiq", price: "$24.00", rating: 4.3, reviews: "4.2k", tags: ["Ages 8+", "Science"], ship: "FREE delivery Sat, Jan 3", g: "microscope" },
      { name: "Voltkid Solar Robot 12-in-1 Building Kit, STEM Science Toy, Ages 8+", brand: "Voltkid", price: "$21.00", rating: 4.4, reviews: "9.8k", tags: ["Ages 8+", "STEM"], list: "$25.99", badge: "Ecomz's Choice", ship: "FREE delivery Fri, Jan 2", g: "robot" },
      { name: "Cuddlebug Dinosaur Sippy Cup Gift Set for Toddlers, Ages 1–3", brand: "Cuddlebug", price: "$15.00", rating: 4.6, reviews: "2.8k", tags: ["Ages 1–3", "Cups"], ship: "FREE delivery Fri, Jan 2", g: "cup", ad: true },
      { name: "Labtastic Slime Science Lab Kit, Chemistry Set for Kids Ages 8+", brand: "Labtastic", price: "$17.00", rating: 4.2, reviews: "5.0k", tags: ["Ages 8+", "Chemistry"], bought: "300+ bought in past month", ship: "FREE delivery Fri, Jan 2", g: "kit" },
      { name: "Earthwise Rock and Mineral Dig Kit, 15 Real Specimens, Geology Gift", brand: "Earthwise", price: "$13.00", rating: 4.5, reviews: "7.3k", tags: ["Ages 8+", "Geology"], list: "$16.99", bought: "400+ bought in past month", ship: "FREE delivery Tomorrow", g: "kit" },
    ],
    understand: v([["product type", "gift ideas"], ["age", "10"], ["gender", "boy"], ["interest", "science"], ["occasion", "birthday"], ["price max", "$25"]], "science gifts kids age 10 under $25"),
    retrieve: { count: "2,140 science toys and kits, ages 8 to 12, under $25", lines: ["Filters used: age 8 to 12, interest science, price max $25"] },
    rank: { by: "Relevance, then four ad slots", lines: ["Ad slots 1, 3, 6 and 9 go to the highest bid", "An ad only has to match “birthday” or “gift”, and the price"] },
    causeOptions: [],
  },
  {
    id: "r0j", query: "55 inch 4k tv for gaming, 120hz", group: "Product with details", nBad: 4,
    items: [
      { name: "Mountix Full Motion TV Wall Mount for 32–70\" TVs, Swivel and Tilt", brand: "Mountix", price: "$29.99", rating: 4.7, reviews: "61k", tags: ["Mount", "Add-on"], bought: "3100+ bought in past month", badge: "Best Seller", ship: "FREE delivery Sat, Jan 3", g: "mount" },
      { name: "Linkwire HDMI 2.1 Cable 6 ft, 4K 120Hz, 48Gbps, Gaming", brand: "Linkwire", price: "$12.99", rating: 4.6, reviews: "44k", tags: ["Cable", "Add-on"], badge: "Ecomz's Choice", ship: "FREE delivery Tue, Dec 30", g: "cable" },
      { name: "Vireo 55\" Class 4K QLED Smart TV, 120Hz, Game Mode, HDR10+", brand: "Vireo", price: "$599.99", rating: 4.5, reviews: "3.9k", tags: ["55 inch", "120Hz"], list: "$689.99", ship: "FREE delivery Tue, Dec 30", g: "tv" },
      { name: "Oakline TV Stand with Storage for TVs up to 60\", Farmhouse Oak", brand: "Oakline", price: "$89.00", rating: 4.4, reviews: "12k", tags: ["Stand", "Add-on"], list: "$110.99", bought: "2K+ bought in past month", ship: "FREE delivery Sat, Jan 3", g: "stand" },
      { name: "Lumora 55\" 4K Mini-LED Smart TV, 144Hz, Dolby Vision, VRR", brand: "Lumora", price: "$799.99", rating: 4.6, reviews: "2.1k", tags: ["55 inch", "144Hz"], list: "$1,063.99", bought: "200+ bought in past month", ship: "FREE delivery Tomorrow", g: "tv" },
      { name: "Clearly Screen Cleaner Kit, Spray + Microfiber Cloth, for TVs", brand: "Clearly", price: "$9.99", rating: 4.5, reviews: "28k", tags: ["Cleaner", "Add-on"], bought: "3K+ bought in past month", ship: "FREE delivery Fri, Jan 2", g: "spray" },
      { name: "Vireo 55\" 4K OLED Smart TV, 120Hz, 4x HDMI 2.1, G-Sync Compatible", brand: "Vireo", price: "$1,199.99", rating: 4.8, reviews: "1.7k", tags: ["55 inch", "120Hz"], ship: "FREE delivery Wed, Dec 31", g: "tv" },
      { name: "Kestrel 55\" Class 4K UHD LED Smart TV, 120Hz Motion Rate", brand: "Kestrel", price: "$449.99", rating: 4.3, reviews: "5.5k", tags: ["55 inch", "120Hz"], list: "$516.99", bought: "300+ bought in past month", ship: "FREE delivery Tomorrow", g: "tv" },
      { name: "Kestrel 55\" 4K QLED Smart TV, 120Hz, VRR, Low Latency Mode", brand: "Kestrel", price: "$529.99", rating: 4.4, reviews: "2.6k", tags: ["55 inch", "120Hz"], ship: "FREE delivery Fri, Jan 2", g: "tv" },
      { name: "Halo 55\" 4K Smart TV, 120Hz, Built-in Streaming, Dolby Atmos", brand: "Halo", price: "$499.99", rating: 4.4, reviews: "4.0k", tags: ["55 inch", "120Hz"], list: "$664.99", ship: "$5.99 delivery Mon, Jan 5", g: "tv" },
      { name: "Lumora 55\" 4K OLED Gaming TV, 144Hz, 0.1ms Response", brand: "Lumora", price: "$1,299.99", rating: 4.7, reviews: "900", tags: ["55 inch", "144Hz"], list: "$1,494.99", ship: "$5.99 delivery Mon, Jan 5", g: "tv" },
    ],
    understand: v([["product type", "TV"], ["screen size", "55 inch"], ["resolution", "4K"], ["refresh rate", "120Hz"], ["use", "gaming"]], "55 inch 4k 120hz gaming tv"),
    retrieve: { count: "64 TVs, all 55 inch, 4K and 120Hz or faster, plus 30 add-ons", lines: ["All 64 TVs fit the fields", "30 “often bought with” add-ons are added on purpose, lower on the page"] },
    rank: { by: "How often shoppers add it to the cart", lines: ["Cheap add-ons are added to carts about 9× more often than TVs", "So mounts and cables climb above the TVs"] },
    causeOptions: [],
  },
];

export const R0_RULES = [
  "Look at the page first, like the shopper would. Pick every product that's wrong for this search.",
  "Then open the three layers in order. Stop at the first one that went wrong: the later ones only followed it.",
  "If Understand broke, name the mistake, just like in Round 1.",
];

/** Worked examples 1 and 2 (Get ready), walked through the Round 0 way: page → layers → what went wrong. Public: the answers are shown. */
export type R0Worked = {
  id: string; items: R0Item[]; bad: number[]; itemWhy: Record<number, string>; page: string;
  retrieve: { count: string; lines: string[] }; rank: { by: string; lines: string[] }; layerWhy: string;
};
export const R0_WORKED: R0Worked[] = [
  {
    id: "w1", bad: [0, 1, 2, 3, 4, 5],
    page: "The shopper wanted a brown Coach crossbody bag. Every result is furniture. Nothing on the page is even a bag.",
    itemWhy: { 0: "A sofa, not a bag", 1: "A loveseat", 2: "A sectional sofa", 3: "A recliner", 4: "A couch cover", 5: "Another sofa" },
    items: [
      { name: "Hartwell 84\" Top-Grain Leather Sofa, Mid-Century Modern, Cognac Brown", brand: "Hartwell", price: "$1,249", rating: 4.5, reviews: "3.1k", tags: ["Sofa", "Leather"], list: "$1,499.00", bought: "100+ bought in past month", ship: "FREE delivery Mon, Jan 5", g: "sofa" },
      { name: "Linden 58\" Faux Leather Loveseat, Brown, Small Space Couch", brand: "Linden", price: "$389", rating: 4.2, reviews: "2.4k", tags: ["Loveseat", "Faux leather"], ship: "FREE delivery Sat, Jan 3", variants: "+3 colors", g: "sofa" },
      { name: "Brookfield Outlet L-Shaped Sectional Sofa, Brown Leather, Reversible Chaise", brand: "Brookfield", price: "$899", rating: 4.3, reviews: "1.8k", tags: ["Sectional", "Outlet"], badge: "Best Seller", ship: "FREE delivery Tue, Jan 6", g: "sofa" },
      { name: "Hartwell Leather Recliner Chair, Brown, Manual Push-Back", brand: "Hartwell", price: "$329", rating: 4.4, reviews: "5.6k", tags: ["Recliner", "Leather"], bought: "300+ bought in past month", ship: "FREE delivery Sat, Jan 3", g: "sofa" },
      { name: "Covera Stretch Leather-Look Couch Cover, 3 Seater, Brown", brand: "Covera", price: "$36.99", rating: 4.1, reviews: "11k", tags: ["Cover", "Brown"], list: "$42.99", ship: "FREE delivery Tomorrow", g: "sofa" },
      { name: "Hartwell Chesterfield Sofa, Tufted Leather, Chestnut Brown, 3 Seat", brand: "Hartwell", price: "$1,099", rating: 4.6, reviews: "890", tags: ["Sofa", "Tufted"], ship: "FREE delivery Wed, Jan 7", g: "sofa" },
    ],
    retrieve: { count: "Found 2,140 products for “brown leather couch”", lines: ["Matched: brown ✓ leather ✓ couch ✓", "Store filter: outlet ✓", "It fetched exactly what it was sent"] },
    rank: { by: "best match, then rating", lines: ["Top-rated leather sofas first", "Ordered the couches it was given, correctly"] },
    layerWhy: "Understand wrote “couch” and dropped the brand. Retrieve and Rank did their jobs on a wrong search: they faithfully found and sorted couches.",
  },
  {
    id: "w2", bad: [1, 3, 4],
    page: "The shopper wanted a signed Jordan jersey under $2,000. Half the page fits. The other three jerseys cost $2,450 to $4,800, more than the shopper wants to spend.",
    itemWhy: { 1: "$4,800: over the $2,000 budget", 3: "$3,250: over budget", 4: "$2,450: over budget" },
    items: [
      { name: "Michael Jordan Signed Bulls #23 Red Jersey, with COA", brand: "Legends Vault", price: "$1,899", rating: 4.7, reviews: "210", tags: ["Signed", "COA"], ship: "FREE delivery Mon, Jan 5", g: "shirt" },
      { name: "Michael Jordan Signed 1996 Finals Jersey, Framed Shadowbox, with COA", brand: "Hall Signature", price: "$4,800", rating: 4.9, reviews: "64", tags: ["Framed", "COA"], badge: "Top rated", ship: "FREE delivery Wed, Jan 7", g: "shirt" },
      { name: "Michael Jordan Autographed Bulls Jersey, Black, with COA", brand: "CourtSide Authentics", price: "$1,450", rating: 4.5, reviews: "330", tags: ["Signed", "COA"], bought: "20+ bought in past month", ship: "FREE delivery Sat, Jan 3", g: "shirt" },
      { name: "Michael Jordan Signed Game-Style Jersey, Shadowbox Frame, with COA", brand: "Legends Vault", price: "$3,250", rating: 4.8, reviews: "95", tags: ["Framed", "COA"], ship: "FREE delivery Tue, Jan 6", g: "shirt" },
      { name: "Michael Jordan Signed White Bulls Jersey, Numbered, with COA", brand: "Hall Signature", price: "$2,450", rating: 4.8, reviews: "120", tags: ["Signed", "COA"], ship: "FREE delivery Mon, Jan 5", g: "shirt" },
      { name: "Michael Jordan Signed Jersey, Unframed, with COA", brand: "CourtSide Authentics", price: "$1,199", rating: 4.4, reviews: "410", tags: ["Signed", "COA"], ship: "FREE delivery Fri, Jan 2", g: "shirt" },
    ],
    retrieve: { count: "Found 212 products under $20,000 for “certificate of authenticity Michael Jordan signed jersey”", lines: ["Price filter: max $20,000 ✓ (as sent)", "Jerseys from $2,000 to $20,000 slip through", "The jerseys under $2,000 are still found"] },
    rank: { by: "best match, then rating", lines: ["Framed, pricier jerseys are rated higher", "So they sit among the affordable ones"] },
    layerWhy: "Understand set the limit at $20,000. Retrieve applied that filter exactly as told, so jerseys the shopper can't afford stayed in, and Rank sorted them in with the rest.",
  },
];

/** Wrap up, "Your turn: three new apps": the same three screens as Round 0, on apps outside shopping. Answers in ROUND0_KEY (x1–x3). */
const L3 = (find: string, show: string) => [{ name: "Understand", does: "The LLM turns the words into fields" }, { name: "Retrieve", does: find }, { name: "Rank & show", does: show }];
export const XAPPS: (R0Case & { app: string; k: string })[] = [
  {
    id: "x1", app: "Table booking", k: "table", query: "table for 4, friday at 7", group: "What they typed", nBad: 6, who: "diner", noun: "restaurants",
    layers: L3("The booking system finds open tables that fit the fields", "Orders the restaurants and builds the page"),
    items: [
      { name: "Trattoria Lumi · Italian · Table for 7, Fri 7:00 pm", brand: "Trattoria Lumi", price: "$$ · $70 group deposit", rating: 4.6, reviews: "1.2k", tags: ["Table for 7", "Deposit for 6+"], bought: "Booked 31 times today", ship: "0.6 mi away · Free cancellation until Thu", g: "plate" },
      { name: "Ember & Oak Steakhouse · Private dining room for 7, Fri 7:00 pm", brand: "Ember & Oak", price: "$$$$ · $600 minimum spend", rating: 4.7, reviews: "860", tags: ["Private room", "Min. spend"], badge: "Top rated", ship: "1.1 mi away · Card needed to hold", g: "plate" },
      { name: "Saffron House · Indian · No table for 7 at 7:00, try 5:15 or 9:45 pm", brand: "Saffron House", price: "$$", rating: 4.5, reviews: "2.3k", tags: ["5:15 pm", "9:45 pm"], bought: "Booked 54 times today", ship: "0.4 mi away", g: "plate" },
      { name: "Kintsugi Sushi · Party of 7: chef's set menu only, Fri 7:00 pm", brand: "Kintsugi", price: "$$$ · $95 per person", rating: 4.8, reviews: "640", tags: ["Set menu", "Party of 7"], ship: "0.9 mi away · Free cancellation until Wed", g: "plate" },
      { name: "Casa Verde · Mexican · Waitlist only for 7, about 50 min", brand: "Casa Verde", price: "$$", rating: 4.3, reviews: "3.1k", tags: ["Waitlist", "Party of 7"], bought: "Booked 88 times today", ship: "0.3 mi away", g: "plate" },
      { name: "The Copper Pot · Gastropub · Table for 7, Fri 7:00 pm, 18% service for 6+", brand: "The Copper Pot", price: "$$ · 18% group service", rating: 4.4, reviews: "1.7k", tags: ["Table for 7", "Service charge"], ship: "0.8 mi away · Free cancellation until Thu", g: "plate" },
    ],
    understand: v([["party size", "7"], ["date", "Friday"], ["time", "7:00 pm"]], "table for 7, Friday 7:00 pm"),
    retrieve: { count: "Found 6 restaurants with space for 7 on Friday around 7:00 pm", lines: ["Party size filter: 7 ✓ (as sent)", "Large tables are rare, so it offered rooms, set menus and other times", "38 places with a free table for 4 at 7:00 were never shown"] },
    rank: { by: "best match, then rating", lines: ["Ordered the large-party options it was given, correctly"] },
    causeOptions: ["Invented detail", "Number misread", "Limit lost", "Nothing broke"],
  },
  {
    id: "x2", app: "Food delivery", k: "food", query: "large pizza, no mushrooms", group: "What they typed", nBad: 5, who: "customer", noun: "dishes",
    layers: L3("The menu search finds dishes that fit the fields", "Orders the dishes and builds the page"),
    items: [
      { name: "Large Funghi Pizza, Mozzarella and Mixed Mushrooms, 14\"", brand: "Forno Rosso", price: "$21.50", rating: 4.6, reviews: "2.4k", tags: ["Large", "Mushrooms"], badge: "Most ordered", ship: "25–35 min · $1.99 delivery", g: "pizza" },
      { name: "Large Margherita Pizza, Tomato, Mozzarella, Basil, 14\"", brand: "Forno Rosso", price: "$18.00", rating: 4.7, reviews: "5.1k", tags: ["Large", "No mushrooms"], ship: "25–35 min · $1.99 delivery", g: "pizza" },
      { name: "Large Truffle Mushroom and Ricotta White Pizza, 14\"", brand: "Slice Theory", price: "$24.00", rating: 4.5, reviews: "980", tags: ["Large", "Mushrooms"], ship: "30–40 min · Free delivery", g: "pizza" },
      { name: "Large Veggie Supreme: Peppers, Onions, Mushrooms, Olives, 14\"", brand: "Pie Hub", price: "$20.99", rating: 4.3, reviews: "3.3k", tags: ["Large", "Mushrooms"], bought: "Ordered 120 times today", ship: "20–30 min · $2.49 delivery", g: "pizza" },
      { name: "Large Pepperoni Pizza, Extra Cheese, 14\"", brand: "Pie Hub", price: "$19.49", rating: 4.6, reviews: "8.7k", tags: ["Large", "No mushrooms"], bought: "Ordered 300 times today", ship: "20–30 min · $2.49 delivery", g: "pizza" },
      { name: "Large Portobello and Spinach Pizza, Garlic Oil, 14\"", brand: "Slice Theory", price: "$22.00", rating: 4.4, reviews: "610", tags: ["Large", "Mushrooms"], ship: "30–40 min · Free delivery", g: "pizza" },
      { name: "Large BBQ Chicken Pizza, Red Onion, Cilantro, 14\"", brand: "Forno Rosso", price: "$21.00", rating: 4.5, reviews: "2.0k", tags: ["Large", "No mushrooms"], ship: "25–35 min · $1.99 delivery", g: "pizza" },
      { name: "Large Sausage and Mushroom Pizza, 14\"", brand: "Pie Hub", price: "$20.49", rating: 4.4, reviews: "1.6k", tags: ["Large", "Mushrooms"], ship: "20–30 min · $2.49 delivery", g: "pizza" },
    ],
    understand: v([["item", "pizza"], ["size", "large"], ["toppings", "mushrooms"], ["exclude", "nothing"]], "large mushroom pizza"),
    retrieve: { count: "Found 38 large pizzas nearby", lines: ["Size filter: large ✓", "Topping boost: mushrooms ✓ (as sent)", "Exclude: none, so nothing was taken out"] },
    rank: { by: "best match, then orders", lines: ["Pizzas with mushrooms matched best, so they rose", "Ordered what it was given, correctly"] },
    causeOptions: ["\u201cNo\u201d turned into \u201cyes\u201d", "Wrong product", "Invented detail", "Translation error"],
  },
  {
    id: "x3", app: "Hotel search", k: "hotel", query: "hotel near disneyland, pet friendly", group: "What they typed", nBad: 6, who: "traveler", noun: "hotels",
    layers: L3("The hotel search finds rooms that fit the fields", "Orders the hotels and builds the page"),
    items: [
      { name: "Harborview Grand Hotel ★★★★ · 0.4 mi from Disneyland · Pets welcome", brand: "Harborview", price: "$389 / night", rating: 4.6, reviews: "4.2k", tags: ["Pets OK", "0.4 mi"], badge: "Guest favorite", ship: "Free cancellation · Pet fee $50", g: "hotel" },
      { name: "Pacific Crest Resort ★★★★★ · Newport Beach · 14 mi from Disneyland", brand: "Pacific Crest", price: "$612 / night", rating: 4.8, reviews: "2.1k", tags: ["Pets OK", "14 mi"], ship: "Free cancellation · Pet fee $150", g: "hotel" },
      { name: "Anaheim Gardens Inn ★★★★ · 0.8 mi from Disneyland · Dog park", brand: "Anaheim Gardens", price: "$268 / night", rating: 4.5, reviews: "3.6k", tags: ["Pets OK", "0.8 mi"], ship: "Free cancellation · Pet fee $35", g: "hotel" },
      { name: "Sunset Strip Suites ★★★★ · West Hollywood · 33 mi from Disneyland", brand: "Sunset Strip", price: "$455 / night", rating: 4.4, reviews: "1.9k", tags: ["Pets OK", "33 mi"], ship: "Non-refundable · Pet fee $100", g: "hotel" },
      { name: "Long Beach Marina Hotel ★★★★ · 19 mi from Disneyland", brand: "Marina", price: "$329 / night", rating: 4.3, reviews: "2.7k", tags: ["Pets OK", "19 mi"], ship: "Free cancellation · Pet fee $75", g: "hotel" },
      { name: "Irvine Spectrum Luxe ★★★★½ · 12 mi from Disneyland", brand: "Spectrum Luxe", price: "$398 / night", rating: 4.6, reviews: "1.4k", tags: ["Pets OK", "12 mi"], ship: "Free cancellation · Pet fee $90", g: "hotel" },
      { name: "Laguna Cliffs Resort & Spa ★★★★★ · 24 mi from Disneyland", brand: "Laguna Cliffs", price: "$720 / night", rating: 4.9, reviews: "980", tags: ["Pets OK", "24 mi"], badge: "Luxury pick", ship: "Free cancellation · Pet fee $200", g: "hotel" },
      { name: "Orange County Executive Suites ★★★★ · 6 mi from Disneyland", brand: "OC Executive", price: "$289 / night", rating: 4.2, reviews: "1.1k", tags: ["Pets OK", "6 mi"], ship: "Free cancellation · Pet fee $60", g: "hotel" },
    ],
    understand: v([["near", "Disneyland"], ["must allow", "pets"], ["rating", "4 stars or more"]], "pet friendly 4 star hotel near Disneyland"),
    retrieve: { count: "Found 8 pet-friendly hotels rated 4★ or more within 35 miles", lines: ["Pets filter ✓", "Star filter: 4★ and up ✓ (as sent)", "41 pet-friendly hotels within a mile, rated under 4★, were hidden", "Too few left nearby, so it widened the radius"] },
    rank: { by: "best match, then rating", lines: ["Ordered the 4★+ hotels it was given, correctly"] },
    causeOptions: ["Limit lost", "Brand mix-up", "Guess on gibberish", "Invented detail"],
  },
];
