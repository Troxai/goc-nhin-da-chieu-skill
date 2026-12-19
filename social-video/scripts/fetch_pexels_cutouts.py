#!/usr/bin/env python3
"""Fetch unique vertical stock photos from Pexels API for isolated cutout subjects.
Reads PEXELS_API_KEY from environment. Downloads into out_dir/<id>.jpg and writes manifest.json.
Usage: python3 fetch_pexels_cutouts.py queries.json out_dir"""
import json, os, sys, urllib.parse, urllib.request

API_KEY = os.environ.get('PEXELS_API_KEY', '').strip()
if not API_KEY:
    raise SystemExit('PEXELS_API_KEY is missing')

queries_path, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
items = json.load(open(queries_path, encoding='utf-8'))
manifest = []
used_ids = set()

for item in items:
    cid = item['id']
    queries = item['queries'] if isinstance(item.get('queries'), list) else [item['query']]
    pick_idx = int(item.get('pick', 0))
    chosen = None
    for q in queries:
        url = 'https://api.pexels.com/v1/search?' + urllib.parse.urlencode({
            'query': q,
            'orientation': item.get('orientation', 'portrait'),
            'per_page': 10,
            'size': 'medium',
        })
        req = urllib.request.Request(url, headers={
            'Authorization': API_KEY,
            'User-Agent': 'gndc-producer/1.0',
        })
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode('utf-8'))
        photos = [p for p in data.get('photos', []) if p.get('id') not in used_ids]
        if photos:
            chosen = photos[min(pick_idx, len(photos) - 1)]
            chosen['_query'] = q
            break
    if not chosen:
        raise SystemExit(f'No Pexels photo found for {cid}')
    used_ids.add(chosen['id'])
    img_url = chosen['src'].get('large2x') or chosen['src'].get('large') or chosen['src'].get('original')
    out_path = os.path.join(out_dir, f'{cid}.jpg')
    req_img = urllib.request.Request(img_url, headers={'User-Agent': 'gndc-producer/1.0'})
    with urllib.request.urlopen(req_img, timeout=60) as r:
        with open(out_path, 'wb') as f:
            f.write(r.read())
    size_kb = os.path.getsize(out_path) // 1024
    print(f"{cid}: pexels_id={chosen['id']} ({chosen['width']}x{chosen['height']}) -> {out_path} ({size_kb} KB) alt={chosen.get('alt', '')[:60]}")
    manifest.append({
        'id': cid,
        'pexels_id': chosen['id'],
        'query': chosen['_query'],
        'url': chosen.get('url'),
        'photographer': chosen.get('photographer'),
        'alt': chosen.get('alt'),
        'width': chosen.get('width'),
        'height': chosen.get('height'),
    })

with open(os.path.join(out_dir, 'pexels_manifest.json'), 'w', encoding='utf-8') as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
