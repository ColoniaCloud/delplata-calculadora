import urllib.request
import json
import re
import html
import os
import sys

FULL_REBUILD = "--full" in sys.argv
print(f"=== Sincronizando catálogo de Del Plata Seeds (modo: {'COMPLETO' if FULL_REBUILD else 'INCREMENTAL'}) ===")

page = 1
raw_products = []

while True:
    url = f"https://delplataseeds.com/wp-json/wp/v2/product?product_cat=17&per_page=100&page={page}&_embed=true"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (DelPlataTools/1.0)'})
    try:
        res = urllib.request.urlopen(req, timeout=20)
        batch = json.loads(res.read().decode())
        if not batch:
            break
        raw_products.extend(batch)
        print(f"Página {page}: descargados {len(batch)} productos (Total acumulado: {len(raw_products)})")
        if len(batch) < 100:
            break
        page += 1
    except Exception as e:
        print(f"Finalizado o corte en página {page}: {e}")
        break

print(f"Total de productos descargados: {len(raw_products)}")

strains = []

for p in raw_products:
    raw_title = html.unescape(p.get('title', {}).get('rendered', '')).strip()
    title = re.sub(r'\s+x\d+$', '', raw_title, flags=re.IGNORECASE).strip()
    slug = p.get('slug', '')
    link = p.get('link', f"https://delplataseeds.com/producto/{slug}/")
    
    # Embedded terms
    embedded = p.get('_embedded', {})
    terms_grouped = embedded.get('wp:term', [])
    all_terms = [t.get('name') for sub in terms_grouped for t in sub if t.get('name')]
    all_term_slugs = [t.get('slug') for sub in terms_grouped for t in sub if t.get('slug')]
    
    # Banco de semillas
    brand = "Del Plata Seeds"
    for sub in terms_grouped:
        for t in sub:
            taxonomy = t.get('taxonomy', '')
            if taxonomy == 'banco_semillas' or taxonomy == 'product_brand':
                brand = t.get('name')
                break
    if brand == "Del Plata Seeds":
        # Deduce from title/terms
        for known in ["BSF", "R-Kiem", "Barney's Farm", "Green House", "Dutch Passion", "Sweet Seeds", 
                      "Delicious Seeds", "Silver River", "Royal Queen", "Humboldt", "Kannabia", "Kush Brothers", "Sensi Seeds"]:
            if known.lower() in raw_title.lower() or any(known.lower() in t.lower() for t in all_terms):
                brand = known
                break
                
    # Featured Media Image
    image_url = "https://delplataseeds.com/wp-content/uploads/2024/03/pack-patagonia.webp"
    media_list = embedded.get('wp:featuredmedia', [])
    if media_list and media_list[0].get('source_url'):
        image_url = media_list[0].get('source_url')
        
    # Text content
    content_raw = p.get('content', {}).get('rendered', '')
    excerpt_raw = p.get('excerpt', {}).get('rendered', '')
    clean_content = re.sub(r'<[^<]+?>', '', html.unescape(content_raw)).strip()
    clean_excerpt = re.sub(r'<[^<]+?>', '', html.unescape(excerpt_raw)).strip()
    full_text = f"{raw_title} {clean_excerpt} {clean_content}"
    
    # Tagline
    tagline = clean_excerpt if clean_excerpt else (clean_content[:180] + "...")
    if len(tagline) > 220:
        tagline = tagline[:217] + "..."
    tagline = tagline.replace("\n", " ").strip()
    
    # Seed Type (priorizar categorías WooCommerce y título/slug; evitar falsos positivos en descripciones/FAQ)
    has_auto_term = any(s in ('autoflorecientes', 'autofloreciente', 'semillas-autoflorecientes', 'auto') for s in all_term_slugs)
    has_photo_term = any(s in ('fotoperiodicas', 'feminizadas-fotoperiodicas', 'fotodependientes') for s in all_term_slugs)
    title_or_slug_auto = bool(re.search(r'(?:^|[\s\-_/])auto(?:floreciente)?(?:$|[\s\-_/])', f"{raw_title} {slug}", re.IGNORECASE))
    excerpt_explicit_photo = bool(re.search(r'\bfotoperi[oó]dic|\bfotodependient|\bno\s+es\s+autofloreciente', clean_excerpt, re.IGNORECASE))
    excerpt_explicit_auto = bool(re.search(r'\bautofloreciente\b|\bauto\s+feminizada\b', clean_excerpt, re.IGNORECASE)) and not excerpt_explicit_photo
    is_auto = (
        has_auto_term or
        title_or_slug_auto or
        (excerpt_explicit_auto and not has_photo_term)
    )
    is_regular = 'regulares' in all_term_slugs or bool(re.search(r'(?:^|[\s\-_/])regular(?:es)?(?:$|[\s\-_/])', f"{raw_title} {slug}", re.IGNORECASE))
    seed_type = 'autofloreciente' if is_auto else ('regular' if is_regular else 'feminizada')
    
    # Dominant Species
    sativa_pct = 50
    indica_pct = 50
    species_match = re.search(r'(\d+)\s*%\s*sativa', full_text, re.IGNORECASE)
    if species_match:
        sativa_pct = int(species_match.group(1))
        indica_pct = 100 - sativa_pct
    else:
        indica_match = re.search(r'(\d+)\s*%\s*indica', full_text, re.IGNORECASE)
        if indica_match:
            indica_pct = int(indica_match.group(1))
            sativa_pct = 100 - indica_pct
            
    if sativa_pct >= 60:
        dominant_species = 'sativa'
    elif indica_pct >= 60:
        dominant_species = 'indica'
    else:
        dominant_species = 'hibrida'
        
    # THC and CBD
    is_cbd = 'cbd' in all_term_slugs or 'cbd' in slug.lower() or 'cbd' in raw_title.lower() or 'cbg' in slug.lower() or 'charlotte' in slug.lower()
    thc_percentage = 21.0
    cbd_percentage = 0.5
    
    thc_matches = re.findall(r'(\d+[\.,]?\d*|\d+)\s*%\s*(?:de\s*)?THC|THC\s*(?:del?)?\s*(\d+[\.,]?\d*|\d+)\s*%', full_text, re.IGNORECASE)
    if thc_matches:
        for m in thc_matches:
            val_str = (m[0] or m[1]).replace(',', '.')
            try:
                v = float(val_str)
                if 0.1 <= v <= 35:
                    thc_percentage = v
                    break
            except:
                pass

    if is_cbd:
        cbd_percentage = 15.0
        cbd_matches = re.findall(r'(\d+[\.,]?\d*|\d+)\s*%\s*(?:de\s*)?CBD|CBD\s*(?:del?)?\s*(\d+[\.,]?\d*|\d+)\s*%', full_text, re.IGNORECASE)
        if cbd_matches:
            for m in cbd_matches:
                val_str = (m[0] or m[1]).replace(',', '.')
                try:
                    v = float(val_str)
                    if 0.1 <= v <= 30:
                        cbd_percentage = v
                        break
                except:
                    pass
        # Si es CBD puro y el texto no especificó THC bajo, asegurar THC terapéutico bajo
        if 'charlotte' in slug.lower() or 'calm-kryptonite' in slug.lower() or 'harlequin' in slug.lower() or 'swiss-dream' in slug.lower() or 'gala' in slug.lower():
            thc_percentage = 0.8
    else:
        cbd_percentage = 0.5
            
    # Flowering Weeks
    flowering_weeks = 8.0 if is_auto else 9.0
    weeks_match = re.search(r'(\d+(?:-\d+)?)\s*semanas', full_text, re.IGNORECASE)
    if weeks_match:
        val = weeks_match.group(1)
        if '-' in val:
            parts = [float(x) for x in val.split('-')]
            flowering_weeks = sum(parts) / len(parts)
        else:
            try:
                flowering_weeks = float(val)
            except:
                pass
    else:
        days_match = re.search(r'(\d+(?:-\d+)?)\s*d[íi]as', full_text, re.IGNORECASE)
        if days_match:
            val = days_match.group(1)
            if '-' in val:
                parts = [float(x) for x in val.split('-')]
                flowering_weeks = round((sum(parts) / len(parts)) / 7.0, 1)
            else:
                try:
                    flowering_weeks = round(float(val) / 7.0, 1)
                except:
                    pass
                    
    flowering_weeks = max(6.0, min(14.0, flowering_weeks))
    
    # Total cycle weeks
    if is_auto:
        total_cycle_weeks = max(8, min(12, int(round(flowering_weeks + 2))))
    else:
        total_cycle_weeks = int(round(flowering_weeks + 4))
        
    # Yield g/m2
    base_yield = 500
    yield_match = re.search(r'(\d{3})\s*g(?:/m2|/m²)', full_text, re.IGNORECASE)
    if yield_match:
        try:
            base_yield = int(yield_match.group(1))
        except:
            pass
            
    # Height
    height_indoor = 85 if is_auto else 115
    height_outdoor = 130 if is_auto else 190
    if dominant_species == 'sativa':
        height_indoor += 25
        height_outdoor += 50
    elif dominant_species == 'indica':
        height_indoor -= 10
        height_outdoor -= 20
        
    # Difficulty
    difficulty = 'facil' if is_auto else ('media' if flowering_weeks <= 9 else 'dificil')
    
    # Effects matching
    effects = []
    text_l = full_text.lower()
    if any(k in text_l for k in ['relajant', 'sedant', 'corporal', 'calma', 'relax', 'descanso']):
        effects.append('relajante')
    if any(k in text_l for k in ['sueño', 'dormir', 'insomnio', 'nocturn']):
        effects.append('somnifero')
    if any(k in text_l for k in ['dolor', 'analgésic', 'analgesic', 'inflamac']):
        effects.append('analgesico')
    if any(k in text_l for k in ['ansiedad', 'estrés', 'estres', 'ansiolític', 'ansiolitic']):
        effects.append('ansiolitico')
    if any(k in text_l for k in ['energí', 'energi', 'estimulant', 'vigor', 'despiert']):
        effects.append('energizante')
    if any(k in text_l for k in ['creativ', 'ment', 'inspirac', 'foco', 'artístic']):
        effects.append('creativo')
    if any(k in text_l for k in ['eufori', 'alegr', 'felicidad', 'risa']):
        effects.append('euforico')
    if any(k in text_l for k in ['social', 'amigos', 'fiesta', 'charlas']):
        effects.append('social')
    if not effects:
        effects = ['relajante', 'euforico'] if dominant_species == 'hibrida' else (['energizante', 'creativo'] if dominant_species == 'sativa' else ['relajante', 'somnifero'])
    # Evitar contradicción clínica: una genética no puede etiquetarse como somnífera y energizante a la vez
    if 'somnifero' in effects and 'energizante' in effects:
        if dominant_species == 'sativa':
            effects = [e for e in effects if e != 'somnifero']
        else:
            effects = [e for e in effects if e != 'energizante']
        
    # Aromas & Terpenes
    aromas = []
    terpenes = []
    if any(k in text_l for k in ['cítric', 'citric', 'limón', 'limon', 'naranja', 'mandarina', 'pomelo']):
        aromas.append('citrico')
        terpenes.append('limoneno')
    if any(k in text_l for k in ['dulce', 'caramelo', 'pastelería', 'vainilla', 'azúcar', 'azucar']):
        aromas.append('dulce')
        if 'mirceno' not in terpenes: terpenes.append('mirceno')
    if any(k in text_l for k in ['fruta', 'frutal', 'tropical', 'mango', 'baya', 'arándano', 'frutilla', 'fresa']):
        aromas.append('frutal')
        if 'mirceno' not in terpenes: terpenes.append('mirceno')
    if any(k in text_l for k in ['diesel', 'combustible', 'gas', 'químic', 'quimic']):
        aromas.append('diesel')
        terpenes.append('cariofileno')
    if any(k in text_l for k in ['tierra', 'terroso', 'kush', 'musgo']):
        aromas.append('terroso')
        if 'mirceno' not in terpenes: terpenes.append('mirceno')
    if any(k in text_l for k in ['pino', 'bosque', 'madera']):
        aromas.append('pino')
        terpenes.append('pineno')
    if any(k in text_l for k in ['floral', 'lavanda', 'rosas']):
        aromas.append('floral')
        terpenes.append('linalool')
        
    if not aromas: aromas = ['frutal', 'dulce']
    if not terpenes: terpenes = ['limoneno', 'cariofileno']
    
    # Resistances
    resistances = ['plagas']
    if is_auto or 'frio' in text_l or 'invierno' in text_l:
        resistances.append('frio')
    if 'calor' in text_l or 'verano' in text_l:
        resistances.append('calor')
    if 'hongo' in text_l or 'moho' in text_l or 'botrytis' in text_l or 'humedad' in text_l:
        resistances.append('hongos')
    if 'sequía' in text_l or 'sequia' in text_l or is_auto:
        resistances.append('sequia')
        
    # Feeding Sensitivity
    feeding_sensitivity = 'standard'
    if is_auto or is_cbd:
        feeding_sensitivity = 'low'
    elif 'kush' in text_l or 'gorilla' in text_l or base_yield >= 600:
        feeding_sensitivity = 'heavy'
        
    # Excluir productos que no son semillas individuales
    if slug in ['libro-autocultivo', 'distribuidora-semas-por-mayor', 'combo-mix-cbd', 'combo-mix-auto', 'combo-mix-foto']:
        continue

    # ID canonical
    strain_id = slug.replace('-', '_')

    # Ajustes de precisión para variedades específicas
    if slug == 'river-haze':
        title = 'River Haze'
        brand = 'SILVER RIVER SEEDS'
    elif slug == 'gala-cbd':
        title = 'Gala CBD'
        brand = 'R KIEM'
    elif slug == 'patagonia-kush':
        title = 'Patagonia Kush Auto'
        brand = 'R KIEM'

    strains.append({
        'id': strain_id,
        'name': title,
        'slug': slug,
        'brand': brand,
        'tagline': tagline,
        'seedType': seed_type,
        'dominantSpecies': dominant_species,
        'indicaPercent': indica_pct,
        'sativaPercent': sativa_pct,
        'thcPercentage': round(thc_percentage, 1),
        'cbdPercentage': round(cbd_percentage, 1),
        'floweringWeeks': round(flowering_weeks, 1),
        'totalCycleWeeks': total_cycle_weeks,
        'heightCmIndoor': height_indoor,
        'heightCmOutdoor': height_outdoor,
        'difficulty': difficulty,
        'baseYieldGramsM2': base_yield,
        'environment': 'both',
        'effects': list(dict.fromkeys(effects)),
        'terpenes': list(dict.fromkeys(terpenes)),
        'aromas': list(dict.fromkeys(aromas)),
        'resistances': list(dict.fromkeys(resistances)),
        'feedingSensitivity': feeding_sensitivity,
        'wooCommerceUrl': link,
        'description': clean_content[:300] if clean_content else tagline,
        'imageUrl': image_url,
        'inStock': True
    })

print(f"Total de variedades descargadas y estructuradas desde la web: {len(strains)}")

if len(strains) == 0:
    raise SystemExit("ERROR: No se descargaron variedades. Se conserva el catálogo existente sin sobrescribir.")

# Rutas relativas al directorio raíz del proyecto (funciona en Mac, Linux y VPS Hostinger)
# El script vive en scripts/tools/, así que la raíz está tres niveles arriba.
project_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
config_dir = os.path.join(project_root, "src", "features", "tools", "config")
out_json_path = os.path.join(config_dir, "delplata-seeds-catalog.json")

# Modo incremental (por defecto): preserva las fichas ya curadas y agrega solo productos nuevos de la web
final_strains = strains
added_strains = []
if not FULL_REBUILD and os.path.exists(out_json_path):
    with open(out_json_path, "r", encoding="utf-8") as f:
        existing_strains = json.load(f)
    existing_slugs = {s.get("slug") for s in existing_strains if s.get("slug")}
    existing_ids = {s.get("id") for s in existing_strains if s.get("id")}
    added_strains = [
        s for s in strains
        if s.get("slug") not in existing_slugs and s.get("id") not in existing_ids
    ]
    final_strains = existing_strains + added_strains
    print(f"Catálogo existente preservado: {len(existing_strains)} variedades")
    print(f"Nuevas variedades agregadas: {len(added_strains)}")
    for s in added_strains:
        print(f"  + {s['name']} ({s['brand']} · {s['seedType']} · THC {s['thcPercentage']}%)")

# Save JSON
with open(out_json_path, "w", encoding="utf-8") as f:
    json.dump(final_strains, f, ensure_ascii=False, indent=2)
print(f"✓ Guardado JSON ({len(final_strains)} variedades) en: {out_json_path}")

# Generate TypeScript file (preservando INDEXED_DEL_PLATA_STRAINS requerido por /api/calculate y /api/genetics)
ts_content = f"""// Catálogo Oficial de Genéticas de Del Plata Seeds v1.0
// Sincronizado automáticamente desde https://delplataseeds.com/product-sitemap.xml y WooCommerce API
// Total de genéticas online: {len(final_strains)}
import {{ Strain }} from '../types/genetics';
import catalogJson from './delplata-seeds-catalog.json';

export const DEL_PLATA_STRAINS: Strain[] = catalogJson as Strain[];

export interface IndexedStrainEntry {{
  strain: Strain;
  searchBlob: string;
  normalizedBrand: string;
}}

// Índice precalculado en memoria (O(1) inicialización al cargar el módulo)
export const INDEXED_DEL_PLATA_STRAINS: IndexedStrainEntry[] = DEL_PLATA_STRAINS.map((s) => ({{
  strain: s,
  searchBlob: `${{s.name}} ${{s.tagline || ''}} ${{s.brand || ''}} ${{(s.aromas || []).join(' ')}}`.toLowerCase(),
  normalizedBrand: (s.brand || '').toLowerCase().replace(/[-']/g, ' '),
}}));
"""

out_ts_path = os.path.join(config_dir, "genetics-catalog.ts")
with open(out_ts_path, "w", encoding="utf-8") as f:
    f.write(ts_content)
print(f"✓ Actualizado TypeScript en: {out_ts_path}")
