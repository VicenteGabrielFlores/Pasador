#!/usr/bin/env python3
"""Artwork pages must not show when a work was added or created."""

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATE_KEYS = ("dateCreated", "datePublished", "dateModified", "uploadDate", "copyrightYear")
ADDED = re.compile(
    r"Added <time|Añadid[oa] el <time|Agregad[oa] el <time|掲載日"
)
CREDIT_DATE = re.compile(
    r"(?:Credit line|Crédito): Vicente Gabriel Flores, (?:11 December 2026|11 de diciembre de 2026)"
)
ARTWORK_TYPES = {"VisualArtwork", "ImageObject"}


def art_pages():
    pages = [ROOT / "art.html", ROOT / "es-ES" / "art.html", ROOT / "es-MX" / "art.html", ROOT / "ja" / "art.html"]
    for folder in (ROOT / "art", ROOT / "es-ES" / "art", ROOT / "es-MX" / "art", ROOT / "ja" / "art"):
        pages.extend(sorted(folder.glob("*.html")))
    return pages


def walk(node, acc):
    if isinstance(node, dict):
        acc.append(node)
        for value in node.values():
            walk(value, acc)
    elif isinstance(node, list):
        for value in node:
            walk(value, acc)


def nodes(path):
    text = path.read_text(encoding="utf-8")
    acc = []
    for raw in re.findall(r'<script type="application/ld\+json">\s*(.*?)\s*</script>', text, re.S):
        walk(json.loads(raw), acc)
    return acc


def types(node):
    value = node.get("@type")
    return value if isinstance(value, list) else [value]


class ArtNoCreationDates(unittest.TestCase):
    def test_art_pages_hide_added_and_credit_dates(self):
        for path in art_pages():
            text = path.read_text(encoding="utf-8")
            self.assertIsNone(ADDED.search(text), path)
            self.assertIsNone(CREDIT_DATE.search(text), path)
            self.assertNotIn("dated 11 December 2026", text, path)
            self.assertNotIn("con fecha del 11 de diciembre de 2026", text, path)
            self.assertNotIn("ART · VICENTE GABRIEL FLORES · 2026", text, path)
            self.assertNotIn(">ART · 2026<", text, path)

    def test_artwork_jsonld_has_no_creation_dates(self):
        for path in art_pages():
            for node in nodes(path):
                if ARTWORK_TYPES.intersection(types(node)):
                    for key in DATE_KEYS:
                        self.assertNotIn(key, node, f"{path} {node.get('name')} {key}")

    def test_content_years_and_publication_dates_remain(self):
        course = (ROOT / "art" / "course-map-i-the-islanders-road.html").read_text(encoding="utf-8")
        self.assertIn("1730-1731", course)
        mars = (ROOT / "art" / "course-map-ii-earth-to-mars.html").read_text(encoding="utf-8")
        self.assertIn("departure windows from 2026 to 2035", mars)
        lawrence = (ROOT / "art" / "lawrence.html").read_text(encoding="utf-8")
        self.assertIn("2026/12/21/el-hambre-mas-antigua", lawrence)
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('"datePublished": "2026-12-25"', index)
        artifacts = (ROOT / "artifacts.html").read_text(encoding="utf-8")
        self.assertIn('"dateCreated": "1730-10-15"', artifacts)
        self.assertIsNone(CREDIT_DATE.search(artifacts), "artifacts.html")


if __name__ == "__main__":
    unittest.main()
