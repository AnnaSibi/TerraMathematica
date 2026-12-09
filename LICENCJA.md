<!--
SPDX-FileCopyrightText: 2026 Politechnika Warszawska
SPDX-License-Identifier: CC-BY-SA-4.0
-->

# Licencja Terra Mathematica

To repozytorium jest **Terra Mathematica**, edukacyjną grą VR do nauki matematyki. Program jest utworem zależnym od [MechanicsVR](https://github.com/AnnaSibi/MechanicsVR). Kod zostaje na licencji **AGPL-3.0-only**. To nie jest oficjalna wersja MechanicsVR.

Poniższy tekst licencji jest przejęty z MechanicsVR i obowiązuje dalej, razem z tym wstępem.

# Licencja przejęta z MechanicsVR

Prawa majątkowe do programu i do dokumentacji ma **Politechnika Warszawska**.

Program jest utworem pracowniczym **dr inż. Anny Sibilskiej**, adiunkta w Instytucie Mikromechaniki i Fotoniki na Wydziale Mechatroniki Politechniki Warszawskiej. Autor programu i treści jest jeden: dr inż. Anna Sibilska.

Żaden podmiot spoza Politechniki Warszawskiej nie ma praw do tego repozytorium.

## Dokumentacja i testy

Dokumentacja (lekcje, opisy modułów, pliki w `docs/`, ten plik, `README.md`, `AUTHORS.md`, `CONTRIBUTORS.md`, `NOTICE`) oraz testy (`*.test.ts`) są udostępnione na licencji **Creative Commons Attribution-ShareAlike 4.0 International** (CC BY-SA 4.0).

Pełny tekst: [LICENSES/CC-BY-SA-4.0.txt](LICENSES/CC-BY-SA-4.0.txt) oraz [https://creativecommons.org/licenses/by-sa/4.0/legalcode](https://creativecommons.org/licenses/by-sa/4.0/legalcode).

Przy wykorzystaniu podaj autora (dr inż. Anna Sibilska), podmiot praw majątkowych (Politechnika Warszawska) i licencję. Utwór zależny udostępnij na tej samej licencji.

Studenci mogą zmieniać dokumentację i testy. Nie zmieniają kodu programu. Osobę dopisuje się do [AUTHORS.md](AUTHORS.md) dopiero wtedy, gdy jej wkład jest w historii git albo w dokumentacji. Nie dopisuj osoby z góry.

## Kod

Publiczna licencja kodu to **GNU Affero General Public License, wersja 3, wyłącznie ta wersja** (SPDX `AGPL-3.0-only`). Pełny tekst: [LICENSE](LICENSE) i [LICENSES/AGPL-3.0-only.txt](LICENSES/AGPL-3.0-only.txt).

Nie wybrano wariantu „albo dowolna późniejsza wersja”. Przyszła licencja GNU nie zmienia sama warunków, na których Politechnika Warszawska udostępnia kod i na których udziela licencji komercyjnej.

Każdy może używać, studiować i zmieniać program na warunkach AGPL-3.0-only. Kto udostępnia zmienioną wersję przez sieć, udostępnia jej kod.

## Licencja podwójna

Obok AGPL Politechnika Warszawska udziela **odpłatnej licencji komercyjnej** na oficjalną, zweryfikowaną wersję MechanicsVR. Ta licencja jest dla podmiotu, który chce używać programu poza obowiązkami AGPL, w szczególności bez udostępniania kodu zmienionej wersji działającej w sieci.

Student Politechniki Warszawskiej korzysta z oficjalnej wersji bezpłatnie na potrzeby studiów na Politechnice Warszawskiej.

## Znak towarowy

Nazwa **MechanicsVR** nie wchodzi w AGPL ani w CC BY-SA. Oznacza oficjalną wersję laboratorium po weryfikacji treści. Fork może zawierać kod i dokumentację w granicach ich licencji, ale nie może przedstawiać się jako oficjalna wersja MechanicsVR.

## Pochodzenie

- Pomysł wizualizacji momentu bezwładności pochodzi z grantu dydaktycznego PW **AR-LAB** (prototyp „Inertia”).
- Nagrania głosu autora, gdy są dołączone do wydania, powstały w projekcie **OMNIS2**.
- Dokumentacja powstaje w **ENHANCE Testbed** (Erasmus+ European Universities).
- Konsultacje studenckie modułów 1–5: **Maria Bogusz**. Przy każdym pozostałym module slot „Konsultacje studenckie” jest pusty.

## Zasoby osób trzecich

Czcionka `public/fonts/NotoSans.ttf` zostaje na SIL Open Font License 1.1. Nie wchodzi w CC BY-SA ani w AGPL. Pozostałe atrybucje: [NOTICE](NOTICE).

## Układ REUSE

- `LICENSES/` — teksty licencji, w tym pełne CC BY-SA 4.0 i OFL 1.1.
- `REUSE.toml` — przypisanie katalogów do licencji.
- Nagłówki SPDX są w plikach, przy których da się je przeczytać (ten plik, `README.md`, `AUTHORS.md`, `CONTRIBUTORS.md`, `src/content/credits.ts`). Resztę drzewa pokrywa `REUSE.toml`.
