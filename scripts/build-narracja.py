# SPDX-FileCopyrightText: 2026 Politechnika Warszawska
# SPDX-License-Identifier: AGPL-3.0-only
"""Buduje narracja.json z tekstu książeczki. Uruchom: python3 scripts/build-narracja.py"""

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = (ROOT / "src/terra/story/ksiazeczka.txt").read_text(encoding="utf-8")

FIXES = [
    ("2110", "{{1/2^10}}"),
    ("21𝑛", "{{1/2^n}}"),
    ("𝑛1", "{{1/n}}"),
    ("𝑥𝑥−2 −4", "{{(x^2 − 4)/(x − 2)}}"),
    ("𝑥𝑥−2", "{{(x^2 − 4)/(x − 2)}}"),
    ("(1 + 𝑛1 )", "{{(1 + 1/n)^n}}"),
    ("3𝑛+1", "{{(3n + 1)/(n + 2)}}"),
    ("𝑛2 + 𝑛 − 𝑛", "{{√(n^2 + n) − n}}"),
    ("1∞", "{{1^∞}}"),
    ("i1 ∞", "{{1^∞}}"),
    ("∞ ∞", "{{∞/∞}}"),
    ("typu 00", "typu {{0/0}}"),
    ("sin𝑥 𝑥", "{{(sin x)/x}}"),
    ("𝑒 𝑥−1", "{{(e^x − 1)/x}}"),
    ("𝑥+sin 𝑥 𝑥", "{{(x + sin x)/x}}"),
    ("𝑎𝑛+1 − 𝑎𝑛 > 0", "{{a_{n+1} − a_n > 0}}"),
    ("𝑞 𝑛", "{{q^n}}"),
]

STARTS = [
    (1, "Poranek w ogrodzie czarodzieja"),
    (2, "Na wzgórzu schody rozdzielały"),
    (3, "Powyżej rozdroża schody"),
    (4, "Ostatni odcinek drogi prowadził"),
    (5, "Na szczycie wzgórza, tuż przed złotą bramą"),
]
VERBS = (
    "powiedział|powiedziała|zawołał|zawołała|wykrzyknął|zapytał|zapytała|"
    "odczytał|odpowiedział|odpowiedziała|poprosił|poprosiła|potwierdził|potwierdziła|"
    "mruknął|dodał|dodała|wskazał|wyjaśnił|zasmucił się"
)
NAMES = {"Euklides": "Euklides", "Iwo": "Iwo", "Maria": "Maria", "Jan": "Jan"}


def prepared() -> str:
    text = RAW.replace("\f", "\n")
    text = re.sub(r"-\n\s*", "", text)
    text = re.sub(r"T E R R A M A T H E M A T I C A\s*⋅\s*dr inż\. Anna Sibilska\s+\d+", "\n", text)
    return text


def squash(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def math_plain(char: str) -> str:
    name = unicodedata.name(char, "")
    if not name.startswith("MATHEMATICAL"):
        return char
    token = name.split()[-1]
    digits = {
        "ZERO": "0", "ONE": "1", "TWO": "2", "THREE": "3", "FOUR": "4",
        "FIVE": "5", "SIX": "6", "SEVEN": "7", "EIGHT": "8", "NINE": "9",
    }
    if token in digits:
        return digits[token]
    if len(token) == 1 and token.isalpha():
        return token.lower() if "SMALL" in name else token
    return ""


def display_of(source: str) -> str:
    shown = "".join(math_plain(char) for char in source)
    for old, new in sorted(FIXES, key=lambda item: len(item[0]), reverse=True):
        shown = shown.replace("".join(math_plain(char) for char in old), new)
        shown = shown.replace(old, new)
    shown = re.sub(r"^\d+\s+", "", shown)
    for prefix in ("Pytanie do dzieci:", "A dla starszych:"):
        if shown.startswith(prefix):
            shown = shown.split(":", 1)[1].strip()
    return shown[:1].upper() + shown[1:] if shown else shown


def sentences(body: str) -> list[str]:
    shielded = re.sub(r"(\d),(\d)", r"\1〈\2", body)
    parts = re.split(r"(?<=[.!?])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ„–])", shielded)
    return [part.replace("〈", ",").strip() for part in parts if part.strip()]


def named_speaker(sentence: str) -> str | None:
    match = re.search(rf"\b({VERBS})\s+(Euklides|Iwo|Maria|Jan)\b", sentence)
    if match:
        return match.group(2)
    match = re.search(rf"\b(Euklides|Iwo|Maria|Jan)\b.{{0,24}}\b({VERBS})\b", sentence)
    if match:
        return match.group(1)
    return None


def subject_name(paragraph: str) -> str | None:
    match = re.match(r"\s*(Euklides|Iwo|Maria|Jan)\b", paragraph)
    return match.group(1) if match else None


def spoken(paragraph: str) -> bool:
    return paragraph.lstrip().startswith("–") or paragraph.lstrip().startswith("—")


def paragraphs_of(body: str) -> list[str]:
    groups: list[list[str]] = []
    buf: list[str] = []

    def flush() -> None:
        if buf:
            groups.append(buf[:])
            buf.clear()

    for line in body.splitlines():
        if not line.strip():
            flush()
            continue
        if line.startswith("    –") or line.startswith("   –"):
            if buf and not buf[-1].startswith(" "):
                flush()
            buf.append(line)
            continue
        if line.startswith(" ") and buf and buf[-1].startswith(" "):
            buf.append(line)
            continue
        if line[:1].isupper():
            flush()
            buf.append(line)
            continue
        buf.append(line)
    flush()
    return ["\n".join(group) for group in groups]


def attribute_body(body: str) -> list[tuple[str, str]]:
    """Akapit dialogu należy do osoby z czasownika albo do ostatniego podmiotu."""
    speaker = "Narrator"
    actor = "Iwo"
    beats: list[tuple[str, str]] = []
    for paragraph in paragraphs_of(body):
        if not paragraph.strip():
            continue
        found = named_speaker(paragraph)
        talking = spoken(paragraph)
        if found and talking:
            speaker = found
            actor = found
        elif talking:
            speaker = actor
        else:
            speaker = "Narrator"
            named = subject_name(paragraph)
            if named:
                actor = named
        for sentence in sentences(squash(paragraph)):
            turn = named_speaker(sentence)
            if talking and turn:
                speaker = turn
                actor = turn
            beats.append((speaker, sentence))
    return beats


def spot(index: int, kind: str) -> dict[str, float]:
    import math
    stations = [(-3.6, 3.1), (-1.4, 4.6), (1.6, 4.6), (3.8, 3.1), (-2.4, 6.4), (2.6, 6.4)]
    angle = index * 0.77 + (0.35 if kind == "find" else 0)
    radius = 4.7
    x = math.cos(angle) * radius
    z = 2.2 + math.sin(angle) * radius
    for sx, sz in stations:
        if math.hypot(x - sx, z - sz) < 1.8:
            angle += 0.45
            x = math.cos(angle) * radius
            z = 2.2 + math.sin(angle) * radius
            break
    return {"x": round(x, 2), "z": round(z, 2)}


def distractors(sentence: str) -> list[str]:
    if re.search(r"\d|granic|ciąg|ułam|krok|wyraz", sentence, re.I):
        return [
            "W tej chwili wynik jest dwa razy za duży wobec książeczki.",
            "Tu granica miałaby równać się samemu wyrazowi, wbrew definicji.",
        ]
    return [
        "W tej chwili nikt tego zdania nie wypowiada.",
        "To zdarzenie należy do innego rozdziału.",
    ]


def interactive(index: int) -> str | None:
    # P P I P I  → 40% interakcji, najwyżej dwie kwestie z rzędu bez działania
    if index % 5 in (2, 4):
        return ("quiz", "walk", "find")[(index // 5 + (0 if index % 5 == 2 else 1)) % 3]
    return None


def levels_for(source: str) -> list[str]:
    cleaned = re.sub(r"^\d+\s+", "", source)
    if cleaned.startswith("Pytanie do dzieci"):
        return ["iwo"]
    if cleaned.startswith("A dla starszych"):
        return ["maria", "jan"]
    return []


def chapter_body(text: str, start: int, end: int) -> str:
    chunk = text[start:end]
    quiz = re.search(r"\n\s*Quiz\b", chunk)
    return chunk[: quiz.start()].strip() if quiz else chunk.strip()


def main() -> None:
    text = prepared()
    positions = [text.find(marker) for _, marker in STARTS]
    chapters = []
    for index, (number, _marker) in enumerate(STARTS):
        end = positions[index + 1] if index + 1 < len(positions) else len(text)
        body = chapter_body(text, positions[index], end)
        rows = attribute_body(body)
        flat = squash(body)
        opening = []
        for beat_index, (speaker, source) in enumerate(rows):
            kind = interactive(beat_index)
            beat = {
                "speaker": speaker,
                "text": source,
                "display": display_of(source),
                "levels": levels_for(source),
            }
            if kind == "quiz":
                beat["distractors"] = distractors(source)
                beat["gate"] = "quiz"
            elif kind:
                beat["gate"] = kind
                beat["spot"] = spot(beat_index, kind)
            opening.append(beat)
        chapters.append({
            "id": number,
            "opening": opening,
            "bridge": [{
                "speaker": "Narrator",
                "text": "Sztafeta. Do każdego rozdziału jest jedna runda: Iwo → Maria → Jan.",
                "display": "Sztafeta. Do każdego rozdziału jest jedna runda: Iwo → Maria → Jan.",
                "levels": [],
            }],
        })
        joined = " ".join(beat["text"] for beat in opening)
        print(number, "beats", len(opening), "cover", joined == flat, "interactive", sum(1 for b in opening if b.get("gate")))
    out = ROOT / "src/terra/story/narracja.json"
    payload = {
        "license": "CC-BY-SA-4.0",
        "copyright": "2026 Politechnika Warszawska",
        "source": "Tajemnica Schodów do Złotej Bramy, rozdziały 1–5, zdania książeczki po kolei.",
        "chapters": chapters,
    }
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
