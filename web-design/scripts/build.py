#!/usr/bin/env python3
"""Build the offline research atlas. No network requests, no application changes."""
import html
import json
import re
from pathlib import Path
import sys
import markdown
sys.path.insert(0, str(Path(__file__).parent))
from case_data import CASES

ROOT = Path(__file__).resolve().parents[1]
esc = html.escape
manifest = json.loads((ROOT / 'assets/sources.json').read_text())
by_image = {x['file']: x for x in manifest}
TYPES = {'external-screenshot':'Внешний screenshot', 'external-preview':'Внешний preview',
    'catalog-archive':'Архив каталога', 'catalog-screenshot':'Снимок каталога',
    'device-mockup':'Device mockup', 'presentation-board':'Презентационный board',
    'external-archive':'Внешний архив · происхождение неполное', 'own-local-capture':'Собственный локальный захват'}
FIELDS = [('evidence','Основание и версия'),('composition','Композиция и иерархия'),
    ('typography','Типографика'),('palette','Цвет и геометрия'),('responsive','Desktop → mobile'),
    ('motion','Motion и взаимодействие'),('take','Что перенести'),('risk','Что не копировать')]

def render(text):
    return markdown.markdown(text, extensions=['tables','fenced_code','toc'], output_format='html')

def internal_links(text):
    text = re.sub(r'href="cases/([\w-]+)\.md"', r'href="#case-\1"', text)
    for name in ['lookbook','casebook','rubric','motion','font-pairs','methodology','image-sources']:
        text = text.replace(f'href="{name}.md"', f'href="#{name}"')
    return text

def source_links(case):
    return '\n'.join(f'- [{label}]({url})' for label, url in case['sources'])

casebook = ['# 20 разборов · веб-дизайн\n',
    'Срез 15.12.2026. Наблюдения, CSS-декларации, внешние описания и рекомендации разделены. '
    'Снимки: [реестр](image-sources.md), ограничения: [методика](methodology.md).\n']
case_html = []
for n, c in enumerate(CASES, 1):
    lines = [f"# {n:02d}. {c['name']}", f"**{c['direction']}** · [Сайт / источник]({c['url']})", '']
    for img in c['images']:
        s = by_image[img]
        lines += [f"![{c['name']} — {TYPES[s['type']]}](../assets/screenshots/{img})", f"*{TYPES[s['type']]}: {s['note']}*", '']
    for field, label in FIELDS:
        lines += [f'## {label}', c[field], '']
    lines += ['## Источники', source_links(c), '', '[К атласу](../index.html) · [Методика](../methodology.md)', '']
    (ROOT / 'cases' / f"{c['slug']}.md").write_text('\n\n'.join(lines).rstrip()+'\n')
    combined = '\n\n'.join(lines[:-2]).replace('../assets/', 'assets/').replace(f'# {n:02d}. ', f'## {n:02d}. ')
    # Make casebook links relative to the casebook, not the cases folder.
    combined = combined.replace('\n## ', '\n### ')
    combined = re.sub(r'^### ', '## ', combined, count=1)
    casebook += [combined, '\n---\n']
    images = []
    for img in c['images']:
        s=by_image[img]
        images.append(f'''<figure><a class="image-link {"long" if s["pixels"][1] / s["pixels"][0] > 3 else ""}" href="assets/screenshots/{esc(img)}" target="_blank" rel="noopener" aria-label="Открыть изображение: {esc(c['name'])} — {esc(TYPES[s['type']])}"><img src="assets/screenshots/{esc(img)}" width="{s['pixels'][0]}" height="{s['pixels'][1]}" loading="lazy" decoding="async" alt="{esc(c['name'])} — {esc(TYPES[s['type']])}"></a><figcaption><span>{esc(TYPES[s['type']])}</span> · {s['pixels'][0]}×{s['pixels'][1]} px файла<br>{esc(s['note'])}</figcaption></figure>''')
    gallery = '<div class="gallery">'+''.join(images)+'</div>' if images else '<div class="no-image"><span>HTML / CSS study</span><p>Надёжного снимка нет.<br>Макетом или AI-изображением не заменён.</p></div>'
    kind = 'own' if c['slug']=='98js' else 'board' if c['slug'] in ['garcy','maria','colombel'] else 'text' if not images else 'external'
    chunks=''.join(f'<div class="note"><h4>{esc(label)}</h4><p>{esc(c[field])}</p></div>' for field,label in FIELDS[1:])
    case_html.append(f'''<article class="case" id="case-{c['slug']}" data-kind="{kind}">
      <div class="case-top"><div class="case-intro"><span class="eyebrow">CASE {n:02d} / 20</span><h3>{esc(c['name'])}</h3><p class="direction">{esc(c['direction'].split(' · ',1)[-1])}</p><p class="evidence">{esc(c['evidence'])}</p><a class="text-link" href="{esc(c['url'])}" target="_blank" rel="noopener">Сайт / источник ↗</a></div>{gallery}</div>
      <details class="case-detail"><summary>Разбор: композиция, типографика, адаптив, motion <span aria-hidden="true">＋</span></summary><div class="notes">{chunks}<div class="note sources"><h4>Источники</h4>{render(source_links(c))}<p><a href="cases/{c['slug']}.md">Отдельный Markdown ↗</a></p></div></div></details></article>''')
(ROOT / 'casebook.md').write_text('\n\n'.join(casebook))

sources_md=['# Реестр визуальных материалов\n',
'30 файлов; собственные local captures отделены от внешних изображений. '
'Все даты обращения — 15.12.2026. Размеры ниже — **физические пиксели файла**, не CSS viewport, кроме двух явно описанных local captures. '
'Машиночитаемая версия: [sources.json](assets/sources.json). Права остаются у владельцев; это не коммерческий asset pack.\n']
for i,s in enumerate(manifest,1):
    sources_md += [f"## {i:02d}. {s['site']} · {s['file']}",
        f"**Тип:** {TYPES[s['type']]} · **Размер:** {s['pixels'][0]}×{s['pixels'][1]}",
        f"[Локальный файл](assets/screenshots/{s['file']}) · [Страница источника]({s['source']})",
        f"[Исходный URL изображения]({s['original']})" if s['original'] else 'Точный исходный URL изображения не зафиксирован; см. страницу источника и оговорку.',
        s['note'], f"SHA-256: `{s['sha256']}`", '']
(ROOT/'image-sources.md').write_text('\n\n'.join(sources_md).rstrip()+'\n')

DOCS=[('lookbook','Направления'),('rubric','Rubric'),('motion','Motion'),('font-pairs','Шрифтовые пары'),('methodology','Методика'),('image-sources','Реестр изображений')]
doc_html=[]
for slug,title in DOCS:
    body=internal_links(render((ROOT/f'{slug}.md').read_text()))
    body=body.replace('<table>', '<div class="table-wrap" tabindex="0" role="region" aria-label="Таблица: '+esc(title)+'"><table>').replace('</table>', '</table></div>')
    body=re.sub(r'<h1[^>]*>(.*?)</h1>',r'<h2>\1</h2>',body,count=1)
    # Prefix generated heading ids to prevent duplicates across documents.
    ids=re.findall(r'\bid="([^"]+)"',body)
    for id_ in ids:
        body=body.replace(f'id="{id_}"',f'id="{slug}-{id_}"').replace(f'href="#{id_}"',f'href="#{slug}-{id_}"')
    doc_html.append(f'<section class="document" id="{slug}"><div class="doc-label">FIELD GUIDE / {esc(title.upper())}</div>{body}<a class="text-link" href="{slug}.md">Исходный Markdown ↗</a></section>')
nav=''.join(f'<a href="#{slug}">{esc(title)}</a>' for slug,title in DOCS)
case_nav=''.join(f'<a href="#case-{c["slug"]}"><span>{i:02d}</span>{esc(c["name"])}</a>' for i,c in enumerate(CASES,1))
page=f'''<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Исследовательский атлас веб-дизайна: 20 разборов, 10 направлений, motion, шрифты и CSS-токены. С источниками и оговорками."><title>Web Design Atlas · 2026</title><link rel="stylesheet" href="assets/atlas.css"></head>
<body><a class="skip" href="#main">К содержанию</a><header class="masthead"><a class="brand" href="#top">W<span>↗</span>D <small>FIELD NOTES</small></a><span class="edition">DESIGN RESEARCH / VOL. 01</span><a class="download" href="web-design-atlas.zip" download>Скачать ZIP ↓</a></header>
<div class="shell"><aside class="sidebar"><nav aria-label="Разделы атласа"><a class="nav-title" href="#top">Обзор исследования</a><a href="#casebook">20 разборов <span>↓</span></a>{nav}<a href="assets/tokens.css">CSS-токены ↗</a><details class="case-nav"><summary>Индекс сайтов <span>20</span></summary>{case_nav}</details></nav><div class="sidebar-footer">Срез / 15.12.2026<br>Наблюдать. Разбирать.<br>Переносить принципы.</div></aside>
<main id="main"><section class="hero" id="top"><div class="hero-kicker"><span class="dot"></span> НЕ КОПИРОВАТЬ ЭКРАН. ПОНЯТЬ СИСТЕМУ.</div><h1>Веб-дизайн.<br><em>Разобранный</em><br>на решения.</h1><div class="hero-bottom"><p>От продуктовой ясности до пространственных портфолио. Рабочий атлас приёмов, которые можно объяснить, проверить и применить.</p><a href="#lookbook" class="hero-cta">Выбрать направление <span>↗</span></a></div><div class="metrics"><div><strong>20</strong><span>подробных разборов</span></div><div><strong>10</strong><span>дизайн-направлений</span></div><div><strong>30</strong><span>изображений с атрибуцией</span></div></div></section>
<section class="intro"><div><span class="eyebrow">RESEARCH, NOT A RANKING</span><h2>Хороший дизайн —<br>это система решений.</h2></div><div><p>Композиция, типографика, контент, адаптив и движение работают вместе. Этот набор помогает отделить переносимый принцип от узнаваемой оболочки бренда.</p><div class="disclosure"><strong>Что проверено — указано явно.</strong><p>Внешние screenshots, архивы и презентации не названы собственными снимками. Только 98.js снят локально с зафиксированного исходника. Полного live-аудита 20 доменов нет.</p><a href="#methodology">Методика и ограничения →</a></div></div></section>
<section id="casebook" class="casebook"><div class="section-heading"><div><span class="eyebrow">01 / CASE STUDIES</span><h2>20 способов<br><em>выстроить характер.</em></h2></div><p>Не рейтинг. Не набор готовых макетов.<br>Откройте разбор под каждым примером.</p></div><div class="filters"><label>Найти в разборах<input id="search" type="search" placeholder="Например: сетка, mobile, Raycast…" autocomplete="off"></label><label>Тип материала<select id="kind"><option value="all">Все материалы</option><option value="external">Внешние снимки / архивы</option><option value="board">Презентации / mockups</option><option value="text">Без надёжного снимка</option><option value="own">Собственный local capture</option></select></label><button type="button" id="reset">Сбросить</button><p id="result-count" role="status" aria-live="polite">Показано 20 из 20</p></div><noscript><p>Поиск и фильтры требуют JavaScript. Все разборы и руководства ниже доступны без него.</p></noscript><p id="no-results" hidden>Совпадений нет. Измените запрос или сбросьте фильтры.</p>{''.join(case_html)}<p class="casebook-end"><a href="casebook.md">Все разборы одним Markdown-файлом ↗</a></p></section>
{''.join(doc_html)}<footer class="footer"><p>WEB DESIGN ATLAS / 15.12.2026</p><h2>Брать принципы.<br><em>Не чужую идентичность.</em></h2><p>Фотографии, логотипы и внешний дизайн принадлежат их владельцам. Исследовательские иллюстрации — не лицензированный asset pack.</p><a href="#top">Наверх ↑</a></footer></main></div><script src="assets/atlas.js" defer></script></body></html>'''
(ROOT/'index.html').write_text(page)
print(f'Built {len(CASES)} cases, {len(manifest)} images, {len(DOCS)} guides → {ROOT / "index.html"}')
