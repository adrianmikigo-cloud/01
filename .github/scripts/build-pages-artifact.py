#!/usr/bin/env python3
"""Assemble the static Pages dependency closure without publishing repo-only media dumps.

All HTML entry points and web source/data files are retained. Local resources referenced by
HTML, CSS, JS, JSON and manifests are copied recursively. Unreferenced repository materials
remain untouched in Git, but do not inflate the Pages artifact past GitHub's 1 GiB limit.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import quote, unquote, urlsplit

TEXT_EXTENSIONS = {
    ".html", ".htm", ".css", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx",
    ".json", ".xml", ".webmanifest", ".txt", ".md", ".csv", ".yaml", ".yml",
    ".svg", ".xhtml", ".php", ".vue", ".svelte",
}
ENTRY_EXTENSIONS = {
    ".html", ".htm", ".css", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx",
    ".json", ".xml", ".webmanifest", ".xhtml", ".php", ".vue", ".svelte",
}
SKIP_PREFIXES = (".git/", ".agents/", ".claude/", "node_modules/", "www17/.next/")
SKIP_ENTRY_NAMES = {"skills-lock.json", "package.json", "package-lock.json", "tsconfig.json", "jsconfig.json"}
REFERENCE_ATTRS = {
    "href", "src", "poster", "srcset", "imagesrcset", "data-src", "data-poster",
    "data-srcset", "xlink:href", "manifest", "content",
}
KNOWN_ASSET_EXTENSIONS = {
    ".html", ".htm", ".css", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx",
    ".json", ".xml", ".webmanifest", ".txt", ".md", ".csv", ".yaml", ".yml",
    ".svg", ".xhtml", ".php", ".vue", ".svelte", ".png", ".jpg", ".jpeg",
    ".webp", ".gif", ".avif", ".ico", ".woff", ".woff2", ".ttf", ".otf",
    ".eot", ".mp4", ".webm", ".mov", ".mp3", ".wav", ".ogg", ".m4a",
    ".aac", ".flac", ".pdf", ".zip", ".wasm", ".bin", ".glb", ".gltf",
    ".mpd", ".m3u8", ".vtt", ".srt", ".ass",
}
URL_RE = re.compile(r"url\(\s*(['\"]?)(.*?)\1\s*\)", re.IGNORECASE | re.DOTALL)
IMPORT_RE = re.compile(r"@import\s+(?:url\(\s*)?(['\"])(.*?)\1\s*\)?", re.IGNORECASE)
LITERAL_RE = re.compile(r"(['\"`])([^'\"`\r\n]{1,500})\1")


class ResourceParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.values: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for name, value in attrs:
            if value and name.lower() in REFERENCE_ATTRS:
                if name.lower() in {"srcset", "imagesrcset", "data-srcset"}:
                    self.values.extend(item.strip().split()[0] for item in value.split(",") if item.strip())
                else:
                    self.values.append(value)
            if value and name.lower() == "style":
                self.values.extend(m.group(2) for m in URL_RE.finditer(value))

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.handle_starttag(tag, attrs)


def skipped(path: str) -> bool:
    return path.startswith(SKIP_PREFIXES)


def tracked_paths(source: Path) -> set[str]:
    raw = subprocess.check_output(["git", "-C", str(source), "ls-files", "-z"])
    return {item.decode("utf-8", "surrogateescape") for item in raw.split(b"\0") if item}


def is_text_path(path: str) -> bool:
    return PurePosixPath(path).suffix.lower() in TEXT_EXTENSIONS


def candidates_for(path: str, content: str) -> list[str]:
    candidates: list[str] = []
    suffix = PurePosixPath(path).suffix.lower()

    if suffix in {".html", ".htm", ".xhtml", ".php", ".vue", ".svelte"}:
        parser = ResourceParser()
        try:
            parser.feed(content)
            candidates.extend(parser.values)
        except Exception:
            pass

    if suffix == ".css" or "<style" in content.lower():
        candidates.extend(match.group(2) for match in URL_RE.finditer(content))
        candidates.extend(match.group(2) for match in IMPORT_RE.finditer(content))

    # JS/JSON strings cover imports, dynamic asset maps, fetch() paths and embedded manifests.
    # The filter below discards ordinary prose and external URLs.
    if suffix in {".html", ".htm", ".xhtml", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".json", ".webmanifest", ".xml"}:
        for match in LITERAL_RE.finditer(content):
            value = match.group(2).strip()
            if re.search(r"\.[A-Za-z0-9]{1,8}(?:[?#][^\s]*)?$", value):
                candidates.append(value)

    return candidates


def normalize_site_path(base_dir: str, pathname: str) -> str | None:
    candidate = PurePosixPath(pathname.lstrip("/")) if pathname.startswith("/") else PurePosixPath(base_dir.lstrip("/")) / pathname
    parts: list[str] = []
    for part in candidate.parts:
        if part in ("", "."):
            continue
        if part == "..":
            if not parts:
                return None
            parts.pop()
        else:
            parts.append(part)
    return "/".join(parts)


def resolve_references(owner: str, raw: str, available: set[str], document_base: str | None = None) -> list[str]:
    value = unquote(raw.strip().strip("\"'"))
    if not value or value.startswith(("#", "//", "data:", "mailto:", "tel:", "javascript:", "blob:")):
        return []
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc:
        return []
    pathname = parsed.path
    if not pathname or "${" in pathname or "{" in pathname or "}" in pathname:
        return []

    bases = ["/"] if pathname.startswith("/") else [str(PurePosixPath(owner).parent)]
    # JavaScript strings often hold URLs assigned to DOM nodes at runtime; those paths
    # can resolve against the HTML document URL rather than the module file's directory.
    document_relative_extensions = {
        ".json", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif", ".ico", ".svg",
    }
    if (
        document_base
        and not pathname.startswith("/")
        and document_base not in bases
        and PurePosixPath(pathname).suffix.lower() in document_relative_extensions
    ):
        bases.append(document_base)

    resolved: list[str] = []
    for base in bases:
        normalized = normalize_site_path(base, pathname)
        if normalized is None:
            continue
        candidates = [normalized]
        if not PurePosixPath(normalized).suffix:
            candidates.extend(normalized.rstrip("/") + suffix for suffix in ("/index.html", "/index.htm"))
        for candidate in candidates:
            if candidate in available and candidate not in resolved:
                resolved.append(candidate)
    return resolved


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", default=".", help="Repository checkout root")
    parser.add_argument("--destination", required=True, help="Artifact output directory")
    parser.add_argument("--max-mib", type=int, default=950, help="Fail if output exceeds this size")
    args = parser.parse_args()

    source = Path(args.source).resolve()
    destination = Path(args.destination).resolve()
    if destination == source or source in destination.parents:
        parser.error("destination must be outside the source checkout")

    all_paths = tracked_paths(source)
    available = {path for path in all_paths if not skipped(path) and (source / path).is_file()}
    entries = {
        path for path in available
        if PurePosixPath(path).suffix.lower() in ENTRY_EXTENSIONS
        and PurePosixPath(path).name.lower() not in SKIP_ENTRY_NAMES
    }
    # GitHub Pages special files and common root metadata are kept even if no page links them.
    entries.update(path for path in (".nojekyll", "404.html", "robots.txt", "sitemap.xml") if path in available)

    included = set(entries)
    # Keep the legacy /www13/ tree complete and byte-for-byte as tracked in Git.
    included.update(path for path in available if path.startswith("www13/"))
    # www32 renders event imagery from JSON at runtime, where paths are relative to its
    # page rather than the JSON file. Include its image directories as a complete set.
    # The generated responsive variants live under thumbs/, large/ and panorama/; their
    # paths are assembled in js/components/cards.js at runtime, so string scanning cannot
    # discover them and they must be carried over explicitly. The icons and covers
    # directories are added as a whole because favicon-16/32/48.png are referenced only
    # from favicon.ico and covers are addressed from category data at runtime.
    if "www32/index.html" in entries:
        for prefix in (
            "www32/assets/images/",
            "www32/assets/posters/",
            "www32/assets/thumbs/",
            "www32/assets/large/",
            "www32/assets/panorama/",
            "www32/assets/covers/",
            "www32/assets/generated/",
            "www32/assets/icons/",
            "www32/assets/vendor/leaflet/images/",
        ):
            included.update(path for path in available if path.startswith(prefix))
    # The designer portfolio resolves project images from JSON at runtime, so reference
    # scanning cannot discover them; keep its asset directory complete.
    if "designer/index.html" in entries:
        included.update(path for path in available if path.startswith("designer/assets/"))

    queue = [(path, str(PurePosixPath(path).parent)) for path in entries]
    processed: set[tuple[str, str]] = set()
    missing: set[tuple[str, str]] = set()

    # The multimedia manifest stores URLs relative to multimedia/index.html. Its generated
    # original-media links are rewritten to raw GitHub below; retain its local thumbnails here.
    multimedia_index = source / "multimedia/data/media-index.json"
    if "multimedia/index.html" in entries and multimedia_index.is_file():
        try:
            media_data = json.loads(multimedia_index.read_text(encoding="utf-8"))
            for item in media_data.get("items", []):
                thumb_path = item.get("thumbnailRepoPath")
                if thumb_path in available:
                    included.add(thumb_path)
        except (OSError, json.JSONDecodeError):
            pass

    # Portfolio thumbnail strings in projects.json are repo-root paths consumed at runtime
    # by the root landing page. Include both preferred and fallback images when present.
    portfolio_data = source / "portfolio/data/projects.json"
    if portfolio_data.is_file():
        try:
            project_data = json.loads(portfolio_data.read_text(encoding="utf-8"))
            for project in project_data.get("projects", []):
                for key in ("thumbnail", "thumbnailFallback"):
                    thumb_path = project.get(key)
                    if isinstance(thumb_path, str):
                        normalized = normalize_site_path("/", thumb_path)
                        if normalized in available:
                            included.add(normalized)
        except (OSError, json.JSONDecodeError):
            pass

    while queue:
        owner, document_base = queue.pop()
        context = (owner, document_base)
        if context in processed:
            continue
        processed.add(context)
        source_file = source / owner
        try:
            content = source_file.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue

        # Original media URLs from this generated index are externalized after copying;
        # scanning them as local dependencies would pull nearly a gigabyte into Pages.
        if owner == "multimedia/data/media-index.json":
            continue

        suffix = PurePosixPath(owner).suffix.lower()
        runtime_base = document_base if suffix in {".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx"} else None
        for raw in candidates_for(owner, content):
            resolved_paths = resolve_references(owner, raw, available, runtime_base)
            if resolved_paths:
                for resolved in resolved_paths:
                    included.add(resolved)
                    if is_text_path(resolved):
                        next_base = str(PurePosixPath(resolved).parent) if PurePosixPath(resolved).suffix.lower() in {".html", ".htm", ".xhtml"} else document_base
                        queue.append((resolved, next_base))
            elif not raw.startswith(("#", "//", "http:", "https:", "data:", "mailto:", "tel:", "javascript:")):
                parsed = urlsplit(raw)
                if PurePosixPath(unquote(parsed.path)).suffix.lower() in KNOWN_ASSET_EXTENSIONS:
                    missing.add((owner, raw))

    total_bytes = sum((source / path).stat().st_size for path in included)
    max_bytes = args.max_mib * 1024 * 1024
    if total_bytes > max_bytes:
        print(
            f"Pages artifact would be {total_bytes:,} bytes ({total_bytes / 1024 / 1024:.1f} MiB), "
            f"over the configured {args.max_mib} MiB safety limit.",
            file=sys.stderr,
        )
        return 2

    if destination.exists():
        shutil.rmtree(destination)
    destination.mkdir(parents=True)
    for relative in sorted(included):
        target = destination / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source / relative, target)

    # The multimedia index is fetched by multimedia/js/app.js, but its file URLs are
    # intentionally relative to multimedia/index.html rather than the JSON location.
    # Keep its generated thumbnails local and point original repository media at raw GitHub
    # so the Pages artifact does not need to duplicate the entire media archive.
    index_path = destination / "multimedia/data/media-index.json"
    if index_path.is_file():
        try:
            index = json.loads(index_path.read_text(encoding="utf-8"))
            for item in index.get("items", []):
                rel_path = item.get("relPath")
                if rel_path:
                    raw_url = "https://raw.githubusercontent.com/adrianmikigo-cloud/01/main/" + "/".join(
                        quote(part, safe="") for part in PurePosixPath(rel_path).parts
                    )
                    item["url"] = raw_url
                    item["pagesUrl"] = raw_url
            index_path.write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        except (OSError, json.JSONDecodeError) as error:
            print(f"Could not adjust multimedia source URLs: {error}", file=sys.stderr)
            return 2

    mib = total_bytes / 1024 / 1024
    print(f"Pages artifact: {len(included):,} files, {total_bytes:,} bytes ({mib:.1f} MiB)")
    print(f"HTML entry points retained: {sum(PurePosixPath(p).suffix.lower() in {'.html', '.htm', '.xhtml'} for p in included):,}")
    if missing:
        print(
            f"Unresolved file-like strings: {len(missing)} "
            "(heuristic only; dynamic and data-file values may be false positives; source remains untouched)"
        )
        for owner, raw in sorted(missing)[:20]:
            print(f"  - {owner}: {raw}")
        if len(missing) > 20:
            print(f"  ... and {len(missing) - 20} more")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
