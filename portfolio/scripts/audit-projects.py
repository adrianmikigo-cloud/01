#!/usr/bin/env python3
"""Read-only static audit for the projects listed in portfolio/data/projects.json.

This intentionally does not claim that a site is live, visually correct, or fully
accessible: it reports source-level checks only and never prints matched secrets.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]
PORTFOLIO = ROOT / "portfolio"
PROJECTS_JSON = PORTFOLIO / "data" / "projects.json"
OUTPUT_JSON = PORTFOLIO / "data" / "audit-report.json"
SKIP_DIRS = {
    ".git", ".next", ".cache", ".turbo", ".vite", "node_modules", "dist",
    "build", "coverage", "target", "vendor", "__pycache__", ".agents",
    ".claude", ".output", ".svelte-kit",
}
# Known source/dev bootstrap documents; the published applications use app/ builds.
DEV_ONLY_HTML_PATHS = {
    "IMAGE-STUDIO/app.html",
    "www16/app.html",
    "LLGames/llg01/index.html",
    "LLGames/llg04/vite-entry.html",
}
TEXT_EXTS = {".html", ".htm", ".css", ".js", ".mjs", ".cjs", ".json", ".ts", ".tsx", ".jsx", ".yml", ".yaml", ".py", ".txt", ".md", ".env"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}


def rel(path: Path) -> str:
    return path.resolve().relative_to(ROOT).as_posix()


def walk_files(project_dir: Path):
    for current, dirs, names in os.walk(project_dir):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not d.startswith("."))
        for name in names:
            p = Path(current) / name
            if p.is_file():
                yield p


def read_text(path: Path, limit: int = 600_000) -> str:
    try:
        with path.open("rb") as f:
            data = f.read(limit)
        return data.decode("utf-8", errors="replace")
    except OSError:
        return ""


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = ""
        self.title = ""
        self._in_title = False
        self.description = False
        self.viewport = False
        self.canonical = False
        self.og_title = False
        self.og_image = False
        self.h1_count = 0
        self.images = 0
        self.images_missing_alt = 0
        self.controls = []
        self.labels_for = set()
        self._label_depth = 0
        self._button_depth = 0
        self._button_text = ""
        self._button_labelled = False
        self._wrapped_control = False
        self.refs = []
        self.ids = set()
        self.has_main = False
        self.has_nav = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang", "")
        if tag == "title":
            self._in_title = True
        if tag == "meta":
            name = (a.get("name") or "").lower()
            prop = (a.get("property") or "").lower()
            self.description |= name == "description" and bool(a.get("content", "").strip())
            self.viewport |= name == "viewport" and bool(a.get("content", "").strip())
            self.og_title |= prop == "og:title" and bool(a.get("content", "").strip())
            self.og_image |= prop == "og:image" and bool(a.get("content", "").strip())
        if tag == "link" and "canonical" in (a.get("rel", "").lower().split()):
            self.canonical = bool(a.get("href"))
        if tag == "h1":
            self.h1_count += 1
        if tag == "main":
            self.has_main = True
        if tag == "nav":
            self.has_nav = True
        if a.get("id"):
            self.ids.add(a["id"])
        if tag == "label":
            self._label_depth += 1
            if a.get("for"):
                self.labels_for.add(a["for"])
        if tag == "img":
            self.images += 1
            if "alt" not in a:
                self.images_missing_alt += 1
        if tag in {"input", "select", "textarea"} and a.get("type", "").lower() != "hidden":
            labelled = bool(a.get("aria-label") or a.get("aria-labelledby") or a.get("title"))
            if self._label_depth:
                self._wrapped_control = True
            self.controls.append((a.get("id", ""), labelled, self._label_depth > 0))
        if tag == "button":
            self._button_depth += 1
            self._button_text = ""
            self._button_labelled = bool(a.get("aria-label") or a.get("title"))
        if tag in {"a", "area"} and a.get("href"):
            self.refs.append((a["href"], "link"))
        for attr in ("src", "poster"):
            if a.get(attr) and tag in {"script", "img", "source", "video", "audio", "iframe", "track", "input"}:
                self.refs.append((a[attr], tag))
        if tag == "link" and a.get("href"):
            self.refs.append((a["href"], "link"))

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag == "label" and self._label_depth:
            self._label_depth -= 1
        if tag == "button" and self._button_depth:
            self._button_depth -= 1
            if not self._button_labelled and self._button_text.strip():
                self.controls.append(("button", True, False))

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if self._button_depth:
            self._button_text += data

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)


def css_balance(text: str) -> bool:
    """Simple delimiter check that ignores quoted strings and comments."""
    stack = []
    i = 0
    pairs = {")": "(", "}": "{", "]": "["}
    while i < len(text):
        if text.startswith("/*", i):
            end = text.find("*/", i + 2)
            if end < 0:
                return False
            i = end + 2
            continue
        c = text[i]
        if c in "\"'":
            quote = c
            i += 1
            while i < len(text):
                if text[i] == "\\":
                    i += 2
                    continue
                if text[i] == quote:
                    i += 1
                    break
                i += 1
            else:
                return False
            continue
        if c in "({[":
            stack.append(c)
        elif c in ")}]":
            if not stack or stack.pop() != pairs[c]:
                return False
        i += 1
    return not stack


def resolve_local_ref(ref: str, source: Path, project_dir: Path):
    ref = ref.strip()
    if not ref or ref.startswith(("#", "//", "data:", "javascript:", "mailto:", "tel:", "blob:", "about:")):
        return None
    parsed = urlsplit(ref)
    if parsed.scheme:
        return None
    path = unquote(parsed.path)
    if not path:
        return None
    # Ignore client-side routes; browser routing is verified separately.
    suffix = Path(path).suffix.lower()
    if not suffix and not path.endswith("/"):
        return None
    if path.startswith("/01/"):
        target = (ROOT / path[len("/01/"):]).resolve()
    elif path.startswith("/"):
        target = (ROOT / path.lstrip("/")).resolve()
    else:
        target = (source.parent / path).resolve()
    try:
        target.relative_to(ROOT)
    except ValueError:
        return (None, "path escapes repository")
    if target.is_dir():
        index = target / "index.html"
        return (index, "") if index.is_file() else (target, "directory has no index.html")
    if target.is_file():
        return (target, "")
    if not suffix and target.with_suffix(".html").is_file():
        return (target.with_suffix(".html"), "")
    return (target, "file not found")


def issue(code, severity, file, summary):
    return {"code": code, "severity": severity, "file": file, "summary": summary, "status": "open"}


def project_audit(project):
    folder = project.get("folder", "")
    project_dir = (ROOT / folder).resolve()
    if not project_dir.is_dir() or ROOT not in project_dir.parents:
        return None

    files = list(walk_files(project_dir))
    all_html_files = [p for p in files if p.suffix.lower() in {".html", ".htm"}]
    excluded_dev_html = [p for p in all_html_files if rel(p) in DEV_ONLY_HTML_PATHS]
    html_files = [p for p in all_html_files if rel(p) not in DEV_ONLY_HTML_PATHS]
    css_files = [p for p in files if p.suffix.lower() == ".css" and p.stat().st_size <= 3_000_000]
    js_files = [p for p in files if p.suffix.lower() in {".js", ".mjs", ".cjs"} and p.stat().st_size <= 3_000_000]
    json_files = [p for p in files if p.suffix.lower() == ".json" and p.stat().st_size <= 10_000_000]

    findings = []
    parsed_pages = []
    broken_refs = []
    seen_broken_refs = set()

    def record_broken(source, target, reason):
        key = (source.resolve(), target, reason)
        if key not in seen_broken_refs:
            seen_broken_refs.add(key)
            broken_refs.append((source, target, reason))

    for page in html_files:
        parser = PageParser()
        parser.feed(read_text(page))
        parsed_pages.append((page, parser))
        for target, kind in parser.refs:
            result = resolve_local_ref(target, page, project_dir)
            if result and result[1]:
                record_broken(page, target, result[1])

    primary_rel = project.get("entryFile") or "index.html"
    primary = (project_dir / primary_rel).resolve()
    primary_pair = next(((p, a) for p, a in parsed_pages if p.resolve() == primary), None)
    if primary_pair is None and parsed_pages:
        primary_pair = parsed_pages[0]
    primary_page, head = primary_pair if primary_pair else (project_dir / primary_rel, PageParser())
    primary_text = read_text(primary_page) if primary_page.exists() else ""

    # Collect CSS and script references to check responsiveness and runtime syntax.
    css_texts = [read_text(p, 2_000_000) for p in css_files]
    css_corpus = "\n".join(css_texts)
    all_html = "\n".join(read_text(p, 250_000) for p in html_files)
    for stylesheet, text in zip(css_files, css_texts):
        for match in re.finditer(r"url\(\s*(['\"]?)(.*?)\1\s*\)", text, re.I | re.S):
            target = match.group(2).strip()
            result = resolve_local_ref(target, stylesheet, project_dir)
            if result and result[1]:
                record_broken(stylesheet, target, result[1])
    css_bad = [p for p, text in zip(css_files, css_texts) if not css_balance(text)]
    json_bad = []
    for path in json_files:
        try:
            json.loads(read_text(path, 10_000_000))
        except (json.JSONDecodeError, OSError):
            json_bad.append(path)

    js_checked = 0
    js_bad = []
    node = "node"
    for path in js_files:
        # Bundle files may be vendor output; avoid spending CI time parsing them.
        if path.name.endswith((".min.js", ".bundle.js")) or "/vendor/" in path.as_posix():
            continue
        try:
            result = subprocess.run([node, "--check", str(path)], cwd=ROOT, capture_output=True, text=True, timeout=12)
            js_checked += 1
            if result.returncode:
                js_bad.append(path)
        except (OSError, subprocess.TimeoutExpired):
            js_bad.append(path)

    # Secrets are never copied to the report; only the file path and rule identifier are emitted.
    secret_rules = [
        ("private-key", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
        ("aws-key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
        ("credential-assignment", re.compile(r"(?i)(?:api[_-]?key|client[_-]?secret|password|access[_-]?token)\s*[:=]\s*[\"'][^\"']{12,}[\"']")),
    ]
    secret_candidates = []
    for path in files:
        if path.suffix.lower() not in TEXT_EXTS or path.stat().st_size > 600_000:
            continue
        text = read_text(path)
        for rule, pattern in secret_rules:
            if pattern.search(text):
                secret_candidates.append((path, rule))

    if not head.title.strip():
        findings.append(issue("seo-title", "medium", rel(primary_page), "Brak niepustego elementu title na stronie wejściowej."))
    if not head.description:
        findings.append(issue("seo-description", "low", rel(primary_page), "Brak meta description na stronie wejściowej."))
    if not head.viewport:
        findings.append(issue("responsive-viewport", "medium", rel(primary_page), "Brak meta viewport na stronie wejściowej."))
    if not head.lang:
        findings.append(issue("a11y-language", "medium", rel(primary_page), "Brak atrybutu lang w elemencie html."))
    if not head.canonical:
        findings.append(issue("seo-canonical", "low", rel(primary_page), "Brak link rel=canonical na stronie wejściowej."))
    if not head.og_title:
        findings.append(issue("seo-og-title", "low", rel(primary_page), "Brak meta og:title na stronie wejściowej."))
    if not head.og_image:
        findings.append(issue("seo-og-image", "low", rel(primary_page), "Brak meta og:image na stronie wejściowej."))
    if head.h1_count != 1:
        findings.append(issue("heading-h1", "low", rel(primary_page), f"Strona wejściowa ma {head.h1_count} nagłówków h1; oczekiwano jednego."))

    total_images = sum(p.images for _, p in parsed_pages)
    missing_alt = sum(p.images_missing_alt for _, p in parsed_pages)
    total_controls = sum(len(p.controls) for _, p in parsed_pages)
    labelled_controls = sum(sum(1 for c in p.controls if c[1] or (c[0] and c[0] in p.labels_for) or c[2]) for _, p in parsed_pages)
    if missing_alt:
        findings.append(issue("a11y-img-alt", "medium", rel(primary_page), f"Brak alt przy {missing_alt} z {total_images} obrazów."))
    if total_controls and labelled_controls < total_controls:
        findings.append(issue("a11y-control-label", "medium", rel(primary_page), f"Etykiety wykryto przy {labelled_controls} z {total_controls} kontrolek."))
    if ":focus-visible" not in css_corpus:
        findings.append(issue("a11y-focus", "medium", "CSS", "Nie wykryto jawnego stylu :focus-visible w arkuszach projektu."))
    if "prefers-reduced-motion" not in css_corpus:
        findings.append(issue("a11y-motion", "low", "CSS", "Nie wykryto reguły prefers-reduced-motion."))
    if not any(p.has_main for _, p in parsed_pages):
        findings.append(issue("a11y-landmark", "low", rel(primary_page), "Nie wykryto elementu main w stronach HTML projektu."))

    for page, target, why in broken_refs[:100]:
        # Do not serialize query strings/fragments that could contain user data or tokens.
        safe_target = urlsplit(target).path or "(pusta ścieżka)"
        findings.append(issue("broken-local-reference", "high", rel(page), f"Nie znaleziono lokalnego celu ({why}): {safe_target}"))
    for path in json_bad[:30]:
        findings.append(issue("invalid-json", "high", rel(path), "Niepoprawny JSON."))
    for path in css_bad[:30]:
        findings.append(issue("css-delimiter", "high", rel(path), "Niepoprawne lub niedomknięte nawiasy w CSS."))
    for path in js_bad[:30]:
        findings.append(issue("javascript-syntax", "high", rel(path), "node --check zgłosił błąd składni albo timeout."))
    for path, rule in secret_candidates[:30]:
        findings.append(issue("secret-pattern-review", "review", rel(path), f"Dopasowanie reguły {rule}; treść została pominięta i wymaga ręcznej weryfikacji."))

    # Transparent weighted heuristic. This is a source scan, not Lighthouse or runtime QA.
    score = 0
    score += 3 if head.title.strip() else 0
    score += 3 if head.description else 0
    score += 2 if head.viewport else 0
    score += 2 if head.lang else 0
    score += 2 if head.canonical else 0
    score += 2 if head.og_title else 0
    score += 1 if head.og_image else 0
    score += 3 if head.h1_count == 1 else 0
    score += 2 if any(re.search(r"<meta[^>]+name=[\"']robots[\"']", primary_text, re.I) for _ in [0]) or (ROOT / folder / "robots.txt").exists() else 0
    score += 1 if (ROOT / folder / "sitemap.xml").exists() else 0

    score += round(8 * (1 - missing_alt / total_images)) if total_images else 8
    score += round(4 * (labelled_controls / total_controls)) if total_controls else 4
    score += 3 if ":focus-visible" in css_corpus else 0
    score += 3 if "prefers-reduced-motion" in css_corpus else 0
    score += 2 if any(p.has_main for _, p in parsed_pages) else 0

    ref_penalty = min(15, 3 * len(broken_refs))
    score += max(0, 15 - ref_penalty)
    score += max(0, 5 - 3 * len(json_bad))
    score += max(0, 4 - 2 * len(css_bad))
    score += max(0, 6 - 3 * len(js_bad))

    media_query = bool(re.search(r"@media\s*\([^)]*(?:max-width|min-width|orientation)", css_corpus, re.I))
    fluid_layout = bool(re.search(r"clamp\(|minmax\(|auto-fit|auto-fill", css_corpus, re.I))
    score += 7 if media_query else 0
    score += 4 if fluid_layout else 0
    score += 2 if head.viewport else 0
    score += 2 if css_files else 0

    images_with_dimensions = len(re.findall(r"<img\b[^>]*(?:width\s*=|height\s*=)[^>]*>", all_html, re.I))
    score += 3 if total_images == 0 or images_with_dimensions >= max(1, total_images * 0.5) else 1
    lazy_count = len(re.findall(r"<img\b[^>]*loading\s*=\s*[\"']lazy[\"']", all_html, re.I))
    score += 3 if total_images == 0 or lazy_count >= max(1, total_images * 0.3) else 1
    score += 2 if re.search(r"<script\b[^>]*(?:defer|type\s*=\s*[\"']module[\"'])", all_html, re.I) else 0
    font_hosts = len(set(re.findall(r"fonts\.googleapis\.com/css2\?family=([^\"'&]+)", all_html, re.I)))
    score += 2 if font_hosts <= 2 else 1

    insecure_urls = len(re.findall(r"(?:src|href)\s*=\s*[\"']http://", all_html, re.I))
    unsafe_js_links = len(re.findall(r"href\s*=\s*[\"']\s*javascript:", all_html, re.I))
    score += 3 if not secret_candidates else 1
    score += 2 if not insecure_urls and not unsafe_js_links else 0
    score = max(0, min(100, score))

    hard_fail = bool(broken_refs or json_bad or css_bad or js_bad)
    if score < 60 or hard_fail:
        status = "risk"
        status_label = "Wymaga naprawy"
    elif score < 82 or secret_candidates:
        status = "attention"
        status_label = "Wymaga uwagi"
    else:
        status = "ok"
        status_label = "Kontrola statyczna OK"

    return {
        "folder": folder,
        "title": project.get("title", folder),
        "url": project.get("url", ""),
        "score": score,
        "status": status,
        "statusLabel": status_label,
        "auditType": "static-source",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "entryFile": rel(primary_page) if primary_page.exists() else f"{folder}/{primary_rel}",
        "excludedDevelopmentFiles": [rel(p) for p in excluded_dev_html],
        "metrics": {
            "htmlPages": len(html_files),
            "excludedDevelopmentTemplates": len(excluded_dev_html),
            "cssFiles": len(css_files),
            "javascriptFilesChecked": js_checked,
            "jsonFilesChecked": len(json_files),
            "images": total_images,
            "imagesMissingAlt": missing_alt,
            "controls": total_controls,
            "controlsWithLabels": labelled_controls,
            "brokenLocalReferences": len(broken_refs),
            "invalidJsonFiles": len(json_bad),
            "cssDelimiterErrors": len(css_bad),
            "javascriptSyntaxErrors": len(js_bad),
            "secretPatternCandidates": len(secret_candidates),
        },
        "findings": findings,
        "reportUrl": f"./portfolio/audit-report.html?project={folder}",
    }


def main():
    portfolio_data = json.loads(PROJECTS_JSON.read_text(encoding="utf-8"))
    projects = []
    for project in portfolio_data.get("projects", []):
        report = project_audit(project)
        if report:
            projects.append(report)
    projects.sort(key=lambda p: p["folder"].lower())
    scores = [p["score"] for p in projects]
    summary = {
        "projectsAudited": len(projects),
        "averageScore": round(sum(scores) / len(scores)) if scores else 0,
        "passed": sum(p["status"] == "ok" for p in projects),
        "needsAttention": sum(p["status"] == "attention" for p in projects),
        "needsRepair": sum(p["status"] == "risk" for p in projects),
        "openFindings": sum(len(p["findings"]) for p in projects),
    }
    result = {
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "scope": "Static source audit only. Known development bootstrap pages (app.html, vite-entry.html, and the LLGames/llg01 source root) are excluded from public-page checks. No browser rendering, live URL checks, Lighthouse, or production Pages verification.",
        "scoring": "100-point heuristic: SEO 20, accessibility 20, integrity 30, responsiveness 15, performance 10, security indicators 5. A low score is a triage aid, not a certification.",
        "repository": "adrianmikigo-cloud/01",
        "summary": summary,
        "projects": projects,
    }
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_JSON.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False))


if __name__ == "__main__":
    main()
