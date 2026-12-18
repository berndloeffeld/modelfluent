"""Keeps the docs true: ADRs and their index, links between files, and the architecture overview."""

import re
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
ADR_DIR = REPO / "docs" / "adr"
ADRS = sorted(ADR_DIR.glob("[0-9]*.md"))
ARCHITECTURE = REPO / "docs" / "ARCHITECTURE.md"
# The template's links are placeholders.
DOCS = [p for p in sorted([*REPO.glob("*.md"), *REPO.glob("docs/**/*.md")]) if p.name != "template.md"]

LINK = re.compile(r"\]\(([^)\s]+)\)")
STATUS = re.compile(r"^Status: ((?:Proposed|Accepted|Superseded by \[ADR-|Deprecated).*)$", re.MULTILINE)


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def name(path: Path) -> str:
    return str(path.relative_to(REPO))


def status(adr: Path) -> str:
    match = STATUS.search(read(adr))
    assert match, f"{adr.name}: no valid 'Status:' line, see docs/adr/template.md"
    return match.group(1)


def anchors(path: Path) -> set[str]:
    """GitHub's anchors for the headings of a file."""
    headings = re.findall(r"^#+ (.+)$", read(path), flags=re.MULTILINE)
    return {re.sub(r"[^\w\- ]", "", heading.lower()).replace(" ", "-") for heading in headings}


def is_broken(doc: Path, target: str) -> bool:
    if target.startswith(("https://", "http://", "mailto:")):
        return False
    file, _, anchor = target.partition("#")
    path = doc.parent / file if file else doc
    return not path.exists() or (bool(anchor) and anchor not in anchors(path))


def test_adrs_are_numbered_without_gaps_or_duplicates() -> None:
    assert [adr.name[:5] for adr in ADRS] == [f"{number:04}-" for number in range(1, len(ADRS) + 1)]


@pytest.mark.parametrize("adr", ADRS, ids=name)
def test_adr_follows_the_template(adr: Path) -> None:
    assert read(adr).startswith(f"# {adr.name[:4]}. ")
    assert status(adr)
    assert re.findall(r"^## (.+)$", read(adr), flags=re.MULTILINE) == ["Context", "Decision", "Consequences"]


def test_adr_index_matches_the_files() -> None:
    rows = re.findall(
        r"^\| \[(\d{4})\]\(([^)]+)\) \| (.+?) \| (.+) \|$", read(ADR_DIR / "README.md"), re.MULTILINE
    )
    expected = [
        (adr.name[:4], adr.name, read(adr).splitlines()[0].removeprefix(f"# {adr.name[:4]}. "), status(adr))
        for adr in ADRS
    ]
    assert rows == expected


@pytest.mark.parametrize("adr", ADRS, ids=name)
def test_adrs_that_change_each_other_link_both_ways(adr: Path) -> None:
    one_way = [other for other in LINK.findall(status(adr)) if adr.name not in status(ADR_DIR / other)]
    assert not one_way, f"their 'Status:' line does not link back to {adr.name}: {one_way}"


@pytest.mark.parametrize("doc", DOCS, ids=name)
def test_links_lead_somewhere(doc: Path) -> None:
    broken = [target for target in LINK.findall(read(doc)) if is_broken(doc, target)]
    assert not broken, f"{name(doc)}: broken links {broken}"


def test_architecture_covers_every_backend_package() -> None:
    folders = [p for p in (REPO / "backend" / "app").iterdir() if p.is_dir() and p.name != "__pycache__"]
    missing = [f"{name(p)}/" for p in folders if f"`{name(p)}/`" not in read(ARCHITECTURE)]
    assert not missing, f"docs/ARCHITECTURE.md does not describe {missing}"


def test_architecture_names_only_paths_that_exist() -> None:
    paths = re.findall(r"`((?:backend|frontend|docs|scripts|\.github)/[^`]*)`", read(ARCHITECTURE))
    assert paths
    gone = [path for path in paths if not (REPO / path).exists()]
    assert not gone, f"docs/ARCHITECTURE.md names paths that do not exist: {gone}"
