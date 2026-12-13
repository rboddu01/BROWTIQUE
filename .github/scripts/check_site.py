"""Check a built website folder before it is published.

Usage:  python3 .github/scripts/check_site.py <folder>            (built site)
        python3 .github/scripts/check_site.py --source new-website (before pushing)

Fails (exit 1) on: broken HTML tags, missing <title> or doctype, duplicate ids,
images without alt text, links/scripts/styles pointing at files that don't
exist, and private owner files that must never be published.
Optional product photos (data-photo) that aren't uploaded yet are only warnings:
the site shows a drawing in their place.
"""
import os
import re
import sys
from html.parser import HTMLParser
from urllib.parse import urlparse, unquote

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
        'meta', 'param', 'source', 'track', 'wbr'}
OPTIONAL_CLOSE = {'p', 'li', 'td', 'tr', 'th', 'option', 'html', 'head', 'body'}
PRIVATE = ['sales-log.html', 'google-sheet-database', 'serve.py', '_template.html', 'README.md']

errors, warnings = [], []


class Page(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.name, self.stack, self.refs, self.ids, self.has_title = name, [], [], [], False

    def where(self):
        return f"{self.name}:{self.getpos()[0]}"

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'title':
            self.has_title = True
        if a.get('id'):
            self.ids.append(a['id'])
        for key in ('href', 'src', 'data-photo'):
            if a.get(key):
                self.refs.append((key, a[key], self.where()))
        if tag == 'img' and 'alt' not in a:
            errors.append(f"{self.where()} <img> has no alt text")
        if tag not in VOID:
            self.stack.append((tag, self.where()))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        open_tags = [t for t, _ in self.stack]
        if tag not in open_tags:
            errors.append(f"{self.where()} stray </{tag}>")
            return
        while self.stack[-1][0] != tag:
            t, w = self.stack.pop()
            if t not in OPTIONAL_CLOSE:
                errors.append(f"{w} <{t}> is never closed")
        self.stack.pop()


def is_external(v):
    return bool(urlparse(v).scheme) or v.startswith(('#', '//'))


def main(root, source=False):
    pages = []
    for d, _, files in os.walk(root):
        for f in files:
            path = os.path.join(d, f)
            rel = os.path.relpath(path, root)
            if any(rel == p or rel.startswith(p + os.sep) for p in PRIVATE):
                if source:
                    continue  # private files live in the source folder; the build leaves them out
                errors.append(f"{rel} is a private file and must not be published")
            if f.endswith('.html'):
                pages.append(path)
            elif f.endswith('.css'):
                for m in re.finditer(r'url\(["\']?([^"\')]+)', open(path, encoding='utf-8').read()):
                    v = m.group(1)
                    if not v.startswith('data:') and not is_external(v) and \
                            not os.path.exists(os.path.normpath(os.path.join(d, unquote(v)))):
                        errors.append(f"{rel} points to missing file url({v})")

    if not pages:
        errors.append(f"no .html pages found in {root}")
    if not os.path.exists(os.path.join(root, 'index.html')):
        errors.append("index.html (the home page) is missing")

    for path in sorted(pages):
        rel = os.path.relpath(path, root)
        src = open(path, encoding='utf-8').read()
        if not src.lstrip().lower().startswith('<!doctype html'):
            errors.append(f"{rel} is missing <!DOCTYPE html>")
        page = Page(rel)
        page.feed(src)
        page.close()
        for t, w in page.stack:
            if t not in OPTIONAL_CLOSE:
                errors.append(f"{w} <{t}> is never closed")
        if not page.has_title:
            errors.append(f"{rel} has no <title>")
        dups = sorted({i for i in page.ids if page.ids.count(i) > 1})
        if dups:
            errors.append(f"{rel} repeats id(s): {', '.join(dups)}")
        for key, value, where in page.refs:
            if is_external(value) or value.startswith(('mailto:', 'tel:', 'javascript:')):
                continue
            target = unquote(urlparse(value).path)
            if target and not os.path.exists(os.path.normpath(os.path.join(os.path.dirname(path), target))):
                if key == 'data-photo':
                    warnings.append(f"{where} photo not uploaded yet: {value} (drawing shown instead)")
                else:
                    errors.append(f"{where} {key}=\"{value}\" points to a missing file")

    print(f"Checked {len(pages)} pages in {root}")
    for w in warnings:
        print(f"::warning::{w}")
    for e in errors:
        print(f"::error::{e}")
    if errors:
        print(f"FAILED: {len(errors)} problem(s)")
        return 1
    print("PASSED")
    return 0


if __name__ == '__main__':
    args = sys.argv[1:]
    source = '--source' in args
    folders = [a for a in args if a != '--source']
    sys.exit(main(folders[0] if folders else 'new-website', source))
