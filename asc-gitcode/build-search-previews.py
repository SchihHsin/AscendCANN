"""Build the search summaries and lazy article packs from Ascend C's public docs.

Dependencies: markdown-it-py, lxml, latex2mathml.

Usage: python3 build-search-previews.py [api-bundle.json search-identifiers.json [cached-html-directory]]
"""
from html import escape
from functools import lru_cache
from hashlib import sha256
import json
from latex2mathml.converter import convert
from lxml import html, etree
from markdown_it import MarkdownIt
from pathlib import Path
import re
import sys
from urllib.request import urlopen

assets = Path(__file__).resolve().parent / 'assets'
site = 'https://asc.gitcode.com'


def load(index, url):
    if len(sys.argv) > index:
        return json.loads(Path(sys.argv[index]).read_text(encoding='utf-8'))
    with urlopen(site + url, timeout=60) as response:
        return json.load(response)


def clean(text):
    text = re.sub(r'<[^>]+>', '', text)
    text = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', text)
    return ' '.join(text.replace('**', '').replace('`', '').split())


def excerpt(source, fallback):
    sections = {}
    for part in re.split(r'^## +', source, flags=re.M)[1:]:
        head, _, body = part.partition('\n')
        sections[clean(head)] = body.strip()
    summary = fallback
    for line in sections.get('功能说明', '').splitlines():
        text = clean(line)
        if len(text) >= 8 and not text.startswith(('头文件', '!', '$', '|', '#', '<', '- ')):
            summary = text
            break
    summary = re.sub(r'，?计算公式如下[：:]?$', '', summary).strip()
    return summary[:130] + ('…' if len(summary) > 130 else '')


markdown = MarkdownIt('commonmark').enable('table')


@lru_cache(maxsize=1024)
def formula(tex):
    try:
        return convert(tex)
    except Exception:
        return '<code>' + escape(tex) + '</code>'


def article(path, source):
    if source:
        # Isolated math paragraphs are common in the API reference.
        text = re.sub(r'^\$([^$\n]+)\$[ \t]*$', lambda m: formula(m[1]), source, flags=re.M)
        body = html.fragment_fromstring(markdown.render(text), create_parent='article')
        for heading in body.xpath('./h2|./h3|./h4'):
            heading.set('id', heading.text_content().strip())
    else:
        if len(sys.argv) > 3:
            text = (Path(sys.argv[3]) / path.lstrip('/')).read_text(encoding='utf-8')
        else:
            with urlopen(site + path, timeout=30) as response:
                text = response.read().decode()
        body = html.fromstring(text).xpath('//main//h1')[0].getparent()
    for node in body.xpath('.//script|.//style|.//button|.//svg|.//a[@class="header-anchor"]|.//comment()'):
        node.drop_tree()
    for node in body.xpath('.//a[@href]'):
        node.set('href', re.sub(r'\.md(?=#|$)', '.html', node.get('href')))
    etree.strip_tags(body, 'span')
    for node in body.iterdescendants():
        for key in list(node.attrib):
            if key not in ('href', 'id', 'colspan', 'rowspan', 'alt', 'display'):
                del node.attrib[key]
    return ''.join(html.tostring(n, encoding='unicode') for n in body)


def is_directory(content):
    # Keep real list-form articles. A directory contains only links after its title.
    root = html.fragment_fromstring(content, create_parent='article')
    children = [child for child in root if child.tag != 'h1']
    if not children or not all(child.tag in ('ul', 'ol') for child in children):
        return False
    return bool(root.xpath('.//a[@href]')) and not any(
        text.strip() for child in children
        for text in child.xpath('.//text()[not(ancestor::a)]')
    )


sources = load(1, '/api-source/bundle.json')
pages = {p[0]: p[2] for p in load(2, '/search-identifiers.json?v=8')['p']}
catalog = json.loads((assets / 'docs-index.js').read_text(encoding='utf-8').split(' = ', 1)[1].strip().rstrip(';'))
paths = {path for _, path in catalog}
# The featured guides and API landing pages also participate in search.
paths.update(re.findall(r"'(/(?:api|guide)/[^']+?\.html)'", (assets.parent / 'home.js').read_text(encoding='utf-8')))
if not sources or not paths:
    raise ValueError('Missing source documents or catalog')
out = assets / 'search-pages'
out.mkdir(exist_ok=True)
data = {}
pack = {}
size = 0
files = set()


def flush():
    # Script loading also works when the prototype is opened from file://.
    content = json.dumps(pack, ensure_ascii=False, separators=(',\n', ':'))
    digest = sha256(content.encode()).hexdigest()[:12]
    target = out / (digest + '.js')
    files.add(target)
    target.write_text(f'// Generated from {site} by build-search-previews.py\n'
                      f'window.ASC_ARTICLES["{digest}"] = {content};\n', encoding='utf-8')
    for path in pack:
        data[path].insert(1, digest)
    pack.clear()


for path in sorted(paths):
    source = sources.get(path[5:-5] + '.md', '') if path.startswith('/api/') else ''
    data[path] = [excerpt(source, pages.get(path, ''))]
    content = article(path, source)
    if not content:
        raise ValueError('Empty article: ' + path)
    data[path].append(is_directory(content))
    pack[path] = content
    size += len(content.encode())
    if size >= 160000:
        flush()
        size = 0
if pack:
    flush()
(assets / 'search-previews.js').write_text(
    '// Generated by build-search-previews.py from asc.gitcode.com public API and search exports.\n'
    'window.ASC_PREVIEWS = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n',
    encoding='utf-8')
for old in out.glob('*.js'):
    if re.fullmatch('[a-f0-9]{12}', old.stem) and old not in files:
        old.unlink()
print(len(data), 'articles in', len(files), 'packs')
