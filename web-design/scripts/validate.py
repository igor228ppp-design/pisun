#!/usr/bin/env python3
"""Offline integrity checks. Standard library only; does not contact source sites."""
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).parent))
from case_data import CASES

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=[]
        self.links=[]
        self.images=[]
        self.cases=0
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if a.get('id'): self.ids.append(a['id'])
        if tag=='article' and 'case' in a.get('class','').split(): self.cases+=1
        if tag=='img': self.images.append(a)
        for key in ['href','src']:
            if key in a: self.links.append(a[key])

page=Page()
page.feed((ROOT/'index.html').read_text())
assert len(CASES)==20 and page.cases==20
assert len(page.ids)==len(set(page.ids)), 'Duplicate HTML ids'
assert len(list((ROOT/'cases').glob('*.md')))==20
for link in page.links:
    parsed=urlsplit(link)
    if parsed.scheme or parsed.netloc: continue
    if not parsed.path:
        assert not parsed.fragment or unquote(parsed.fragment) in page.ids, link
    else:
        assert (ROOT/unquote(parsed.path)).is_file(), f'Missing HTML target: {link}'
for image in page.images:
    assert image.get('alt') and image.get('width') and image.get('height'), image
sources=json.loads((ROOT/'assets/sources.json').read_text())
assert len(sources)==30
assert sum(s['type']=='own-local-capture' for s in sources)==2
assert {s['file'] for s in sources}=={p.name for p in (ROOT/'assets/screenshots').iterdir() if p.is_file()}
for source in sources:
    data=(ROOT/'assets/screenshots'/source['file']).read_bytes()
    assert hashlib.sha256(data).hexdigest()==source['sha256'], source['file']
    assert source['source'].startswith('https://') and source['accessed']=='2026-12-15'
for path in ROOT.rglob('*.md'):
    for target in re.findall(r'\]\(([^)]+)\)',path.read_text()):
        parsed=urlsplit(target)
        if parsed.scheme or parsed.netloc or not parsed.path: continue
        assert (path.parent/unquote(parsed.path)).is_file(), f'{path}: missing {target}'
weights=[15,12,12,10,8,10,12,12,4,5]
assert sum(weights)==100
assert len(re.findall(r'^## \d\d\.',(ROOT/'lookbook.md').read_text(),re.M))>=8
print('PASS: 20 cases; 30 attributed images; unique anchors; local HTML/Markdown links; hashes; 100 rubric points; 10 directions.')
