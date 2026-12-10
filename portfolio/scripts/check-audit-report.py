#!/usr/bin/env python3
"""Validate the generated static audit report's shape and safety guarantees."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[2]
report = json.loads((root / "portfolio/data/audit-report.json").read_text(encoding="utf-8"))
projects_data = json.loads((root / "portfolio/data/projects.json").read_text(encoding="utf-8"))
projects = report.get("projects")
assert isinstance(projects, list), "projects must be a list"
assert report.get("summary", {}).get("projectsAudited") == len(projects), "summary count mismatch"
assert len(projects) == len(projects_data.get("projects", [])), "not all portfolio projects were audited"
assert len({item.get("folder") for item in projects}) == len(projects), "duplicate project report"
assert report.get("generatedAt"), "missing report timestamp"

allowed_statuses = {"ok", "attention", "risk"}
for project in projects:
    assert project.get("status") in allowed_statuses, f"invalid audit status: {project.get('folder')}"
    assert isinstance(project.get("score"), int) and 0 <= project["score"] <= 100, f"invalid score: {project.get('folder')}"
    assert project.get("auditType") == "static-source", f"missing audit scope: {project.get('folder')}"
    assert project.get("reportUrl", "").startswith("./portfolio/audit-report.html?project="), "invalid report URL"
    for finding in project.get("findings", []):
        assert finding.get("severity") in {"high", "medium", "low", "review"}, "invalid finding severity"
        assert finding.get("file") and finding.get("summary"), "incomplete finding"

# The audit must never serialize the matched credential material itself.
raw = json.dumps(report, ensure_ascii=False)
assert "-----BEGIN PRIVATE KEY-----" not in raw
assert "AKIA" not in raw
print(f"Audit report OK: {len(projects)} projects, {report['summary']['openFindings']} findings; no secret values serialized.")
