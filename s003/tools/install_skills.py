#!/usr/bin/env python3
"""Instalator skilli wideo (Agent Skills) z GitHuba do .agents/skills + lockfile.

Pobiera wybrane katalogi skilli (SKILL.md + references/assets) z repozytoriów
o sprawdzonym rodowodzie (licencja MIT, aktywne, setki gwiazdek), zapisuje je
w konwencji tego repozytorium:

    .agents/skills/<nazwa>/...      -> treść skilla
    .claude/skills/<nazwa>          -> symlink
    skills-lock.json                -> source / commit / skillPath / hash

Uruchomienie:
    python3 s003/tools/install_skills.py
"""
import base64
import hashlib
import json
import os
import subprocess
import sys

REPO = "adrianmikigo-cloud/01"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TARGET = os.path.join(ROOT, ".agents", "skills")
CLAUDE = os.path.join(ROOT, ".claude", "skills")
LOCK = os.path.join(ROOT, "skills-lock.json")

# (repo, skillPath w repo, nazwa docelowa)
SKILLS = [
    ("vargHQ/skills", "varg-music-video", "varg-music-video"),
    ("vargHQ/skills", "transition-craft", "transition-craft"),
    ("vargHQ/skills", "short-form-ffmpeg-cookbook", "short-form-ffmpeg-cookbook"),
    ("vargHQ/skills", "motion-formats", "motion-formats"),
    ("vargHQ/skills", "video-sound", "video-sound"),
    ("howseen-ai/claude-motion-design", "skill/motion-design", "motion-design"),
]


def gh(path):
    out = subprocess.run(["gh", "api", path], capture_output=True, text=True, check=True)
    return out.stdout


def main():
    lock = {"version": 2, "skills": {}}
    if os.path.exists(LOCK):
        lock = json.load(open(LOCK))
    lock.setdefault("skills", {})

    commit_cache = {}
    for repo, skill_path, name in SKILLS:
        if repo not in commit_cache:
            commit_cache[repo] = json.loads(gh(f"repos/{repo}/commits/HEAD"))["sha"]
        commit = commit_cache[repo]
        tree = json.loads(gh(f"repos/{repo}/git/trees/{commit}?recursive=1"))["tree"]
        files = [t["path"] for t in tree
                 if t["type"] == "blob" and t["path"].startswith(skill_path + "/")]
        if not files:
            print(f"!! brak plików dla {repo}:{skill_path}")
            continue
        dest = os.path.join(TARGET, name)
        total = 0
        for p in files:
            blob = json.loads(gh(f"repos/{repo}/git/blobs/{next(t['sha'] for t in tree if t['path'] == p)}"))
            data = base64.b64decode(blob["content"])
            rel = os.path.relpath(p, skill_path)
            out = os.path.join(dest, rel)
            os.makedirs(os.path.dirname(out), exist_ok=True)
            with open(out, "wb") as fh:
                fh.write(data)
            total += len(data)
        skill_md = os.path.join(dest, "SKILL.md")
        digest = hashlib.sha256(open(skill_md, "rb").read()).hexdigest()
        link = os.path.join(CLAUDE, name)
        if not os.path.islink(link):
            os.symlink(os.path.relpath(dest, CLAUDE), link)
        lock["skills"][name] = {
            "source": repo,
            "commit": commit,
            "sourceType": "github",
            "skillPath": f"{skill_path}/SKILL.md",
            "computedHash": digest,
        }
        print(f"OK {name:32s} {len(files):2d} plików {total/1024:7.1f} kB  {repo}@{commit[:8]}")

    json.dump(lock, open(LOCK, "w"), indent=2, ensure_ascii=False)
    open(LOCK, "a").write("\n")
    print(f"zapisano {LOCK} ({len(lock['skills'])} skilli)")


if __name__ == "__main__":
    sys.exit(main())
