"""
caption_core.py — napisy w stylu viralowych rolek (SRT -> chunkowanie -> ASS z kolorami).

Zasady:
- tekst jest dzielony na krótkie grupy 2-4 słów (czytelne na telefonie),
- każde słowo ma proporcjonalny czas w obrębie cue (brak word-level timingów w SRT),
- słowa-klucze dostają kolor (żółty / czerwony) i delikatny pop skalowania,
- cała grupa ma animację wejścia (fade + lekki overshoot),
- pozycja Y jest wyliczana z uwzględnieniem twarzy (patrz make_roll.py),
- treść zdań nie jest zmieniana: tylko normalizacja typografii i wielkich liter.
"""

from __future__ import annotations

import math
import os
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable

# ---------------------------------------------------------------- kolory ASS
# ASS: &HAABBGGRR
WHITE = "&H00FFFFFF"
YELLOW = "&H0000D4FF"   # #FFD400
RED = "&H002D2DFF"      # #FF2D2D
BLACK = "&H00000000"

# ------------------------------------------------------------- słowa-klucze
# Mocne, emocjonalne i „walkowe” słowa — tylko one dostają kolor.
RED_WORDS = {
    "nigdy", "zawsze", "walka", "walce", "walkę", "walczy", "walczymy", "walczyłem",
    "zwycięstwo", "zwycięstwa", "wygrana", "wygranej", "wygrywa", "mistrz", "mistrza",
    "mistrzostwo", "mistrzostwa", "nokaut", "nokaucie", "ring", "ringu", "krew",
    "ból", "bólu", "śmierć", "koniec", "przegrana", "przegrałem", "porażka",
    "medal", "medalu", "tytuł", "tytułu", "rekord", "rekordzie", "prawda", "siła",
    "siłę", "charakter", "honor", "wolność", "strach", "strachu", "upadek",
    "wstaję", "wstać", "wstaje", "musisz", "trzeba", "wszystko",
    # dobór pod materiał BielonS001 (rzadkie, emocjonalne słowa)
    "boisz", "boi", "obsrał", "obsrałeś", "jaj", "jaja", "wydyganiec", "wydygańcem",
}
YELLOW_WORDS = {
    "trening", "treningu", "treningi", "praca", "pracy", "pracę", "pot", "potu",
    "łzy", "dyscyplina", "dyscypliny", "determinacja", "szacunek", "pokora",
    "drużyna", "drużyny", "drużynie", "rodzina", "rodziny", "klub", "klubu",
    "marzenie", "marzenia", "cel", "celu", "celem", "plan", "planie", "dzień",
    "dzień", "codziennie", "ciężko", "ciężka", "ciężkiej", "wytrwałość",
    "cierpliwość", "wierzę", "wiem", "wiedza", "doświadczenie", "doświadczenia",
    "trener", "trenera", "trenerzy", "zawodnik", "zawodnika", "zawodnicy",
    "początek", "początku", "szansa", "szansę", "zmiana", "zmiany", "zmienić",
    "motywacja", "energia", "serce", "sercu", "głowa", "głowie", "oczy",
    "najważniejsze", "ważne", "ważna", "prawdziwy", "prawdziwa", "prawdziwe",
    # dobór pod materiał BielonS001
    "mma", "dogadane", "dogadane", "kilo", "kilogramami", "dziewięćdziesiąt",
}
# Słowa funkcyjne — nie kończymy na nich grupy („NIGDY SIĘ NIE” | „PODDAWAJ” to błąd)
FUNCTION_WORDS = {
    "nie", "bo", "że", "w", "we", "z", "ze", "do", "na", "i", "a", "o", "po",
    "za", "pod", "nad", "przez", "jak", "gdy", "to", "jest", "są", "ale", "czy", "od",
    "u", "przy", "dla", "który", "która", "które", "aby", "by",
    "będzie", "był", "była", "było",
}

# Dopuszczalne warianty z końcówkami (proste dopasowanie po rdzeniu)
RED_STEMS = ("walcz", "zwycię", "wygry", "mistrz", "nokaut", "przegry", "poraż",
             "boi", "wydyga", "obsra")
YELLOW_STEMS = ("trenow", "dyscyplin", "determinac", "doświadcz", "cierpliw", "motywac", "poddaw", "poddaj")


@dataclass
class Cue:
    start: float
    end: float
    text: str


@dataclass
class Chunk:
    start: float
    end: float
    words: list[tuple[str, str]] = field(default_factory=list)  # (słowo, styl)


# ------------------------------------------------------------------ czas/SRT
def parse_srt_time(value: str) -> float:
    h, m, rest = value.strip().replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + float(rest)


def fmt_time(value: float, sep: str = ",") -> str:
    value = max(0.0, value)
    ms = int(round(value * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}{sep}{ms:03d}"


def fmt_ass_time(value: float) -> str:
    value = max(0.0, value)
    cs = int(round(value * 100))
    h, cs = divmod(cs, 360_000)
    m, cs = divmod(cs, 6_000)
    s, cs = divmod(cs, 100)
    return f"{h:d}:{m:02d}:{s:02d}.{cs:02d}"


def parse_srt(raw: str) -> list[Cue]:
    raw = raw.replace("\r\n", "\n").replace("\r", "\n").lstrip("\ufeff")
    blocks = re.split(r"\n{2,}", raw.strip())
    cues: list[Cue] = []
    for block in blocks:
        lines = [ln for ln in block.split("\n") if ln.strip()]
        if not lines:
            continue
        time_idx = next((i for i, ln in enumerate(lines) if "-->" in ln), None)
        if time_idx is None:
            continue
        start_s, end_s = [p.strip() for p in lines[time_idx].split("-->")[:2]]
        text = " ".join(lines[time_idx + 1:])
        try:
            cues.append(Cue(parse_srt_time(start_s), parse_srt_time(end_s), text))
        except ValueError:
            continue
    cues.sort(key=lambda c: c.start)
    return cues


def clean_text(text: str) -> str:
    """Usuwa znaczniki i artefakty transkrypcji. Nie zmienia treści wypowiedzi."""
    text = re.sub(r"<[^>]+>", " ", text)          # tagi HTML/ASS
    text = re.sub(r"\{\\[^}]*\}", " ", text)       # nadpisania ASS
    text = text.replace(">>", " ").replace("♪", " ").replace("♫", " ")
    text = re.sub(r"\s*-\s*(?=\s|$)", " ", text)   # urwane myślniki na końcu linii
    text = re.sub(r"\s+", " ", text)
    return text.strip(" -–—")


def fix_sync(cues: list[Cue], min_dur: float = 0.70, max_gap: float = 0.35) -> tuple[list[Cue], list[str]]:
    """Naprawia oczywiste błędy: ujemne/zerowe czasy, nachodzenie, mikro-przerwy."""
    notes: list[str] = []
    fixed: list[Cue] = []
    for cue in cues:
        start = max(0.0, cue.start)
        end = cue.end
        if end <= start:
            end = start + min_dur
            notes.append(f"cue {fmt_time(start)}: czas końca <= początku — wydłużono do {min_dur:.2f}s")
        if end - start < min_dur:
            end = start + min_dur
            notes.append(f"cue {fmt_time(start)}: skrócony cue wydłużono do {min_dur:.2f}s")
        text = clean_text(cue.text)
        if not text:
            notes.append(f"cue {fmt_time(start)}: pusty tekst — pominięty")
            continue
        fixed.append(Cue(start, end, text))

    for i, cue in enumerate(fixed):
        if i + 1 < len(fixed):
            nxt = fixed[i + 1]
            if cue.end > nxt.start:
                overlap = cue.end - nxt.start
                if overlap < 0.6:
                    notes.append(
                        f"cue {fmt_time(cue.start)}: nachodzenie {overlap:.2f}s — skrócono do początku następnego"
                    )
                    cue.end = max(cue.start + min_dur, nxt.start - 0.02)
                else:
                    notes.append(
                        f"cue {fmt_time(cue.start)}: nachodzenie {overlap:.2f}s — przesunięto następny cue"
                    )
                    nxt.start = cue.end + 0.01
                    nxt.end = max(nxt.end, nxt.start + min_dur)
    return fixed, notes


# ------------------------------------------------------- podział na grupy słów
def split_words(text: str) -> list[str]:
    return [w for w in re.split(r"\s+", text) if w]


def style_for(word: str) -> str:
    core = re.sub(r"[^\wąćęłńóśźżĄĆĘŁŃÓŚŹŻ]", "", word).lower()
    if not core:
        return WHITE
    if core in RED_WORDS or core.startswith(RED_STEMS):
        return RED
    if core in YELLOW_WORDS or core.startswith(YELLOW_STEMS):
        return YELLOW
    return WHITE


def _is_function(word: str) -> bool:
    return re.sub(r"[^\wąćęłńóśźżĄĆĘŁŃÓŚŹŻ]", "", word).lower() in FUNCTION_WORDS


def _limit_highlights(words: list[str]) -> list[tuple[str, str]]:
    """Maksymalnie 1 słowo czerwone i 1 żółte na grupę — bez „choinki”."""
    words = [w.rstrip(",.;:") if w.rstrip(",.;:") else w for w in words]
    words = [w.upper() for w in words]      # styl rolek: wersaliki
    styled = [(w, style_for(w)) for w in words]
    red_idx = [i for i, (_w, st) in enumerate(styled) if st == RED]
    if len(red_idx) > 1:
        keep = max(red_idx, key=lambda i: (len(words[i]), -i))
        for i in red_idx:
            if i != keep:
                styled[i] = (words[i], YELLOW if len(words) > 2 else WHITE)
    yellow_idx = [i for i, (_w, st) in enumerate(styled) if st == YELLOW]
    if len(yellow_idx) > 2:
        keep = set(sorted(yellow_idx, key=lambda i: (-len(words[i]), i))[:2])
        for i in yellow_idx:
            if i not in keep:
                styled[i] = (words[i], WHITE)
    return styled


def _group_words(words: list[str], max_words: int, max_chars: int) -> list[list[str]]:
    """Dzieli wypowiedź na zbalansowane grupy (2-3 słowa), bez „wiszących” spójników."""
    n = len(words)
    if n <= max_words:
        return [list(words)]

    # zbalansowany podział: równe grupy, ostatnia nie krótsza niż 2 słowa
    groups_count = max(1, math.ceil(n / max_words))
    base, extra = divmod(n, groups_count)
    # najpierw krótsze grupy („NIGDY SIĘ” | „NIE PODDAWAJ”), na końcu dłuższa
    sizes = [base] * groups_count
    for i in range(groups_count - extra, groups_count):
        sizes[i] += 1

    groups: list[list[str]] = []
    idx = 0
    for size in sizes:
        groups.append(list(words[idx:idx + size]))
        idx += size

    # nie kończ grupy na słowie funkcyjnym — przesuń je do następnej grupy
    for i in range(len(groups) - 1):
        while len(groups[i]) > 1 and _is_function(groups[i][-1]):
            nxt = groups[i + 1]
            moved_len = sum(len(w) for w in nxt) + len(nxt) + len(groups[i][-1])
            if len(nxt) >= max_words + 1 or moved_len > max_chars + 12:
                break
            nxt.insert(0, groups[i].pop())

    # zbyt szeroka grupa -> rozbij po max_chars
    refined: list[list[str]] = []
    for group in groups:
        current: list[str] = []
        for word in group:
            candidate = current + [word]
            if current and sum(len(w) for w in candidate) + len(candidate) - 1 > max_chars + 8:
                refined.append(current)
                current = [word]
            else:
                current = candidate
        if current:
            refined.append(current)

    # samotne słowo na końcu dołącz do poprzedniej grupy, jeśli się mieści
    if len(refined) > 1 and len(refined[-1]) == 1 and not _is_function(refined[-1][0]):
        merged_len = sum(len(w) for w in refined[-2]) + len(refined[-2]) + len(refined[-1][0])
        if merged_len <= max_chars + 12:
            refined[-2].extend(refined[-1])
            refined.pop()
    return [g for g in refined if g]


def _split_clauses(words: list[str]) -> list[list[str]]:
    """Dzieli wypowiedź na człony po przecinku/średniku/myślniku — naturalne pauzy mowy."""
    clauses: list[list[str]] = []
    current: list[str] = []
    for word in words:
        current.append(word)
        if re.search(r"[,;:—–]$", word) and len(current) < 4:
            clauses.append(current)
            current = []
    if current:
        clauses.append(current)
    return clauses


def chunk_cue(cue: Cue, max_words: int = 3, max_chars: int = 22) -> list[Chunk]:
    """Dzieli cue na grupy 2-3 słów: najpierw człony zdania, potem zbalansowany podział."""
    words = split_words(cue.text)
    if not words:
        return []

    groups: list[list[str]] = []
    for clause in _split_clauses(words):
        groups.extend(_group_words(clause, max_words, max_chars))
    if not groups:
        return []

    total_weight = sum(len(w) + 1 for w in words)
    duration = max(0.4, cue.end - cue.start)
    chunks: list[Chunk] = []
    cursor = cue.start
    for group in groups:
        weight = sum(len(w) + 1 for w in group)
        span = duration * weight / total_weight
        chunks.append(
            Chunk(
                start=round(cursor, 3),
                end=round(min(cue.end, cursor + span), 3),
                words=_limit_highlights(group),
            )
        )
        cursor += span
    if chunks:
        chunks[-1].end = cue.end
    for i in range(len(chunks) - 1):
        if chunks[i].end > chunks[i + 1].start - 0.02:
            chunks[i].end = max(chunks[i].start + 0.25, chunks[i + 1].start - 0.02)
    return chunks


def build_chunks(cues: Iterable[Cue], max_words: int = 3) -> list[Chunk]:
    out: list[Chunk] = []
    for cue in cues:
        out.extend(chunk_cue(cue, max_words=max_words))
    return out


# --------------------------------------------------------------- ASS rendering
ASS_HEADER = """[Script Info]
; Wygenerowane automatycznie przez w10/scripts/caption_core.py
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Roll,Oswald,132,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,1.2,0,1,7.0,2.8,5,54,54,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def _ass_word(word: str, style: str, emphasise: bool) -> str:
    text = word.replace("{", "(").replace("}", ")")
    if style == RED:
        base = f"{{\\c{RED}&}}"
        if emphasise:
            base += "{\\fscx118\\fscy118\\t(0,150,\\fscx100\\fscy100)}"
    elif style == YELLOW:
        base = f"{{\\c{YELLOW}&}}"
        if emphasise:
            base += "{\\fscx112\\fscy112\\t(0,140,\\fscx100\\fscy100)}"
    else:
        base = f"{{\\c{WHITE}&}}"
    return f"{base}{text}{{\\c{WHITE}&}}"


def chunk_ass_text(chunk: Chunk, lines: list[list[tuple[str, str]]] | None = None) -> str:
    """Białe litery + kolorowe słowa-klucze; bez zmiany kolejności i treści.

    `lines` pozwala wymusić jawny podział (\\N) wyliczony z realnych szerokości glifów.
    """
    def render(group):
        return " ".join(_ass_word(w, st, emphasise=st != WHITE) for w, st in group)

    if lines:
        return "\\N".join(render(group) for group in lines)
    return " ".join(_ass_word(w, st, emphasise=st != WHITE) for w, st in chunk.words)


FONT_PATH = os.environ.get(
    "CAPTION_FONT",
    str(Path(__file__).resolve().parent.parent / "fonts" / "Oswald-Bold.ttf"),
)
_SPACING_EM = 0.012          # Spacing w stylu ASS (px na znak przy fs=100 ~ 1.2)
_font_cache: dict[int, object] = {}


def _font(fs: int):
    if fs not in _font_cache:
        try:
            from PIL import ImageFont  # type: ignore

            _font_cache[fs] = ImageFont.truetype(FONT_PATH, fs)
        except Exception:
            _font_cache[fs] = None
    return _font_cache[fs]


def text_width(word: str, fs: int) -> float:
    """Szerokość słowa w px — realne metryki Oswald Bold (fallback: 0.56em/znak)."""
    font = _font(fs)
    if font is None:
        return len(word) * fs * 0.56 + max(0, len(word) - 1) * fs * _SPACING_EM
    try:
        return font.getlength(word) + max(0, len(word) - 1) * fs * _SPACING_EM
    except Exception:
        return len(word) * fs * 0.56


SAFETY = 1.08              # zapas na animację \fscx107 i outline
MAX_TEXT_W = 968           # szerokość bloku w PlayRes (marginesy 56 px z każdej strony)


def _line_width(words: list[str], fs: int) -> float:
    if not words:
        return 0.0
    space = text_width("A A", fs) - text_width("AA", fs)
    return sum(text_width(w, fs) for w in words) + space * (len(words) - 1)


def _two_line_split(words: list[str], fs: int):
    """Najlepszy podział na dwie linie (minimalizuje szerszą linię)."""
    n = len(words)
    if n <= 1:
        return [list(words)]
    best = None
    for cut in range(1, n):
        first, second = words[:cut], words[cut:]
        w1, w2 = _line_width(first, fs), _line_width(second, fs)
        key = (round(max(w1, w2) / 20), round(abs(w1 - w2) / 20))
        if best is None or key < best[0]:
            best = (key, [first, second])
    return best[1]


def fit_layout(chunk: Chunk, base: int = 132, max_lines: int = 2,
               max_w: float = MAX_TEXT_W) -> tuple[int, list[list[tuple[str, str]]]]:
    """Dobiera wielkość fontu i podział na linie, żeby zmieścić się w kadrze."""
    words = chunk.words
    plain = [w for w, _s in words]
    limit = max_w / SAFETY

    fs = base
    split: list[list[str]] = [plain]
    while fs > 70:
        split = [plain] if _line_width(plain, fs) <= limit else _two_line_split(plain, fs)
        if max((_line_width(line, fs) for line in split), default=0) <= limit:
            break
        fs -= 2

    groups: list[list[tuple[str, str]]] = []
    idx = 0
    for line in split:
        groups.append(words[idx:idx + len(line)])
        idx += len(line)
    return fs, [g for g in groups if g]


def estimate_lines(words: list[str], fs: int, max_w: float = MAX_TEXT_W) -> int:
    limit = max_w / SAFETY
    return 1 if _line_width(words, fs) <= limit else len(_two_line_split(words, fs))


def fit_font_size(chunk: Chunk, base: int = 124, max_w: float = MAX_TEXT_W,
                  max_lines: int = 2) -> int:
    return fit_layout(chunk, base=base, max_lines=max_lines, max_w=max_w)[0]


def build_ass(chunks: list[Chunk], positions: list[int], font_size: int = 132) -> str:
    """Buduje ASS: jedna lub dwie linie na grupę, każda linia z własnym pos.

    Ręczne pozycjonowanie linii daje ciasny, kontrolowany odstęp (libass domyślnie
    rozstrzela linie metrykami fontu).
    """
    out = [ASS_HEADER]
    for chunk, y in zip(chunks, positions):
        fs, layout = fit_layout(chunk, base=font_size)
        start = fmt_ass_time(chunk.start)
        end = fmt_ass_time(chunk.end + 0.04)
        step = fs * 0.95
        count = len(layout)
        for i, line in enumerate(layout):
            y_line = int(round(y + (i - (count - 1) / 2) * step))
            text = chunk_ass_text(chunk, [line])
            pos = (
                f"{{\\pos(540,{y_line})\\fs{fs}\\fad(90,70)"
                f"\\fscx107\\fscy107\\t(0,120,\\fscx100\\fscy100)}}"
            )
            out.append(f"Dialogue: 0,{start},{end},Roll,,0,0,0,,{pos}{text}\n")
    return "".join(out)


def write_srt(cues: list[Cue], path: str) -> None:
    blocks = []
    for i, cue in enumerate(cues, 1):
        blocks.append(f"{i}\n{fmt_time(cue.start)} --> {fmt_time(cue.end)}\n{cue.text}\n")
    with open(path, "w", encoding="utf-8") as handle:
        handle.write("\n".join(blocks))


# --------------------------------------------------------------- cięcie przerw
def plan_segments(cues: list[Cue], duration: float, pad: float = 0.18,
                  max_gap: float = 0.70, min_keep: float = 0.45) -> list[tuple[float, float]]:
    """Wycina tylko puste fragmenty (ciszę), zachowując wszystkie wypowiedzi."""
    if not cues:
        return [(0.0, duration)]
    ranges: list[list[float]] = []
    for cue in cues:
        start = max(0.0, cue.start - pad)
        end = min(duration, cue.end + pad)
        if ranges and start - ranges[-1][1] <= max_gap:
            ranges[-1][1] = max(ranges[-1][1], end)
        else:
            ranges.append([start, end])
    return [(s, e) for s, e in ranges if e - s >= min_keep]


def remap_time(t: float, segments: list[tuple[float, float]]) -> float | None:
    offset = 0.0
    for start, end in segments:
        if start <= t <= end:
            return offset + (t - start)
        offset += end - start
    return None


def remap_cues(cues: list[Cue], segments: list[tuple[float, float]]) -> list[Cue]:
    out: list[Cue] = []
    offset = 0.0
    for start, end in segments:
        for cue in cues:
            s = max(cue.start, start)
            e = min(cue.end, end)
            if e - s <= 0.05:
                continue
            out.append(Cue(offset + (s - start), offset + (e - start), cue.text))
        offset += end - start
    out.sort(key=lambda c: c.start)
    return out
