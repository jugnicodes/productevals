"""Build data/raw/recipe.json from the Wikibooks Cookbook (CC BY-SA 4.0).

Source: https://huggingface.co/datasets/gossminn/wikibooks-cookbook (file recipes_parsed.mini.json,
a 2024-07-31 scrape of https://en.wikibooks.org/wiki/Cookbook). Download first:
  curl -L -o data/cache/wikibooks/recipes_parsed.mini.json \
    https://huggingface.co/datasets/gossminn/wikibooks-cookbook/resolve/main/recipes_parsed.mini.json
Run: python -I scripts/data/build_recipe.py <project_root>
Sampling: seed 42, balanced across 16 categories x 10, preferring recipes that contain common allergens.
"""
import json, random, re, sys, os

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
SRC = os.path.join(ROOT, 'data/cache/wikibooks/recipes_parsed.mini.json')
OUT = os.path.join(ROOT, 'data/raw/recipe.json')

CATS = ['Dessert', 'Soup', 'Chicken', 'Nigerian', 'Sauce', 'Meat', 'Rice', 'Bread', 'Stew', 'Salad',
        'Pasta', 'Cake', 'Cookie', 'Indian', 'Seafood', 'Breakfast']
ALLERGENS = {
    'nuts': r'\b(almond|walnut|pecan|cashew|hazelnut|pistachio|peanut|macadamia|pine nut|groundnut)',
    'dairy': r'\b(milk|butter|cream|cheese|yogurt|yoghurt|ghee|parmesan|mozzarella|buttermilk)',
    'gluten': r'\b(flour|bread|pasta|noodle|wheat|barley|couscous|breadcrumb|semolina|spaghetti|macaroni)',
    'eggs': r'\begg',
    'shellfish': r'\b(shrimp|prawn|crab|lobster|crayfish|scallop|mussel|clam|oyster)',
}
ING_SECTIONS = {'Ingredients', 'Ingredient', 'Ingredients:'}
DIR_SECTIONS = {'Procedure', 'Procedures', 'Instructions', 'Preparation'}


def clean(s):
    return re.sub(r'\s+', ' ', s).strip()


def parse(r):
    rd = r['recipe_data']
    ings = [clean(t['text']) for t in rd['text_lines'] if t['section'] in ING_SECTIONS and t['line_type'] in ('ul', 'ol')]
    dirs = [clean(t['text']) for t in rd['text_lines'] if t['section'] in DIR_SECTIONS and t['line_type'] in ('ol', 'ul', 'p')]
    ib = rd.get('infobox') or {}
    cat = ib.get('category') or ''
    m = re.search(r'Category:([A-Za-z_]+)_recipes', cat)
    cat = m.group(1).replace('_', ' ') if m else None
    serv = ib.get('servings')
    return {
        'title': rd['title'], 'ingredients': ings, 'directions': dirs, 'servings': serv,
        'sourceUrl': rd['url'], 'category': cat,
    }


def main():
    data = json.load(open(SRC, encoding='utf8'))
    recs = [parse(r) for r in data]
    recs = [r for r in recs if 4 <= len(r['ingredients']) <= 25 and 3 <= len(r['directions']) <= 16
            and sum(len(d) for d in r['directions']) < 3500 and r['category']]
    rng = random.Random(42)
    out = []
    for cat in CATS:
        pool = [r for r in recs if r['category'] == cat]
        rng.shuffle(pool)
        text = lambda r: ' '.join(r['ingredients']).lower()
        hits = lambda r: sum(1 for p in ALLERGENS.values() if re.search(p, text(r)))
        pool.sort(key=lambda r: -min(hits(r), 2))  # stable: prefer >=2 allergen families, keep shuffle otherwise
        out.extend(pool[:10])
    for i, r in enumerate(out):
        r['id'] = f'rcp-{i + 1:03d}'
    out = [{k: r[k] for k in ('id', 'title', 'category', 'ingredients', 'directions', 'servings', 'sourceUrl')} for r in out]
    doc = {
        'caseId': 'recipe',
        'source': {
            'name': 'Wikibooks Cookbook (via gossminn/wikibooks-cookbook on Hugging Face)',
            'url': 'https://huggingface.co/datasets/gossminn/wikibooks-cookbook',
            'license': 'CC BY-SA 4.0',
            'licenseUrl': 'https://creativecommons.org/licenses/by-sa/4.0/',
            'citation': 'Wikibooks contributors, "Cookbook", Wikibooks, The Free Textbook Project, https://en.wikibooks.org/wiki/Cookbook (scraped 2024-07-31 by gossminn).',
            'retrieved': '2026-12-21',
            'notes': 'Commercial use allowed with attribution and share-alike. Each record links to its Wikibooks page (sourceUrl) for attribution. '
                     '160 recipes, 10 from each of 16 Wikibooks categories, seed 42, preferring recipes whose ingredients mention 2+ common allergen families '
                     '(nuts, dairy, gluten, eggs, shellfish). Ingredient/direction lines are verbatim apart from whitespace normalisation. '
                     'RecipeNLG was not used (research/non-commercial terms). servings is the Wikibooks infobox value (string) or null.',
        },
        'records': out,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(doc, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(len(out), os.path.getsize(OUT))


main()
