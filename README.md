<!--
SPDX-FileCopyrightText: 2026 Politechnika Warszawska
SPDX-License-Identifier: CC-BY-SA-4.0
-->

# Terra Mathematica

Edukacyjna gra VR do nauki matematyki. Działa w przeglądarce (WebXR): na pulpicie i na goglach Meta Quest.

**Autor:** dr inż. Anna Sibilska, adiunkt w Instytucie Mikromechaniki i Fotoniki, Wydział Mechatroniki, Politechnika Warszawska. **Prawa majątkowe:** Politechnika Warszawska.

Seria ma pięć rozdziałów. Ekran startowy stawia rozdział 1 na środku. Rozdziały 2–5 są w spisie i czekają na zadania.

## Rozdział 1 — Schody połówkowe

Bajka: **Tajemnica Schodów do Złotej Bramy**. Tytuł rozdziału: *Schody, które dzielą drogę na pół*.

- **Iwo** maluje połowę reszty kafla i wchodzi na schody o długości \(1/2^k\) drogi.
- **Maria** kładzie na osi \(a_n = 1/2^n\) oraz \(b_n = 1/n\).
- **Jan** wyznacza najmniejsze \(N\) dla ostrej nierówności \(1/n < \varepsilon\).
- **Złota Brama** ma trzy bębny. Kod sztafety liczy się z kart rundy. Dla tych kart wychodzi **[4, 10, 101]**.

**Gram sam** prowadzi całość bez drugiej osoby i bez sieci. Dwie osoby (także dwa Quest w różnych sieciach) łączą się kodem pokoju: WebRTC przez publiczny broker PeerJS. Szczegóły matematyki, narracji i dokładania rozdziałów: [src/terra/README.md](src/terra/README.md).

| Rozdział | Tytuł | Stan |
| --- | --- | --- |
| 1 | Schody połówkowe | grywalny |
| 2 | Dwa rodzaje schodów – ciąg arytmetyczny i geometryczny | w przygotowaniu |
| 3 | Liczba e i twierdzenia o granicach | w przygotowaniu |
| 4 | Mgła nad zerem – granica funkcji i pochodna | w przygotowaniu |
| 5 | Klucz de l’Hospitala | w przygotowaniu |

Napisy są po polsku. Sloty audio w `src/terra/narration/narration_lines.json` czekają na nagranie głosu dr inż. Anny Sibilskiej. Innej syntezy mowy w tym module nie ma.

## Baza: MechanicsVR

Terra Mathematica jest osobnym programem na architekturze [MechanicsVR](https://github.com/AnnaSibi/MechanicsVR) (TypeScript, Vite, WebXR): scena, sterowanie, WebXR, ładowanie modułów, narracja, pokój PeerJS oraz build, CI i GitHub Pages. Historia gita tej architektury jest zachowana. Lekcje mechaniki, ich sceny, nagrania i laboratoria nie wchodzą do tego programu. To nie jest oficjalna wersja MechanicsVR. Nazwa MechanicsVR oznacza laboratorium na [github.com/AnnaSibi/MechanicsVR](https://github.com/AnnaSibi/MechanicsVR) i pod adresem [annasibi.github.io/MechanicsVR](https://annasibi.github.io/MechanicsVR/).

## Licencja

Kod jest na licencji [GNU AGPL w wersji 3, wyłącznie tej wersji](LICENSE) (SPDX `AGPL-3.0-only`), jako utwór zależny od MechanicsVR. Dokumentacja i testy są na licencji [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt). Pełny opis, znak MechanicsVR i licencja komercyjna oficjalnej wersji tamtego laboratorium: [LICENCJA.md](LICENCJA.md).

## Uruchomienie

Wymagane: [Node.js](https://nodejs.org/) 22 lub nowszy.

```bash
npm install
npm run dev
```

Dev serwer działa na **HTTPS**, port **43141**. Na komputerze otwórz [https://127.0.0.1:43141](https://127.0.0.1:43141) i zaakceptuj certyfikat. Ekran startowy to Terra Mathematica. **Wejdź do ogrodu** otwiera rozdział 1.

```bash
npm test
npm run lint
npm run build
```

Zwykły `npm run dev` i build bez `VITE_BASE` zostają w korzeniu (`/`). Publikacja ustawia bazę `/TerraMathematica/`.

## GitHub Pages

Opublikowana gra: [https://annasibi.github.io/TerraMathematica/](https://annasibi.github.io/TerraMathematica/).

Wdrożenie jest w [`.github/workflows/pages.yml`](.github/workflows/pages.yml): build przy pushu na `main` oraz ręcznie (`workflow_dispatch`). W ustawieniach repozytorium źródło Pages musi być **GitHub Actions** (Settings → Pages → Build and deployment → Source = GitHub Actions). Bez tego workflow zbuduje paczkę, ale strona się nie opublikuje.

W Meta Browser na Quest 3 wpisz adres powyżej. To zwykły HTTPS, bez lokalnego serwera. Potem **Wejdź do ogrodu** i **Wejdź do VR**.

Adresy LAN z portem `43141` pokazuje tylko `npm run dev`. Na Pages ich nie ma.

## Quest 3 przez Wi-Fi

1. Komputer i gogle w **tej samej sieci Wi-Fi** (albo od razu adres Pages).
2. Przy lokalnym serwerze: `npm run dev`. Na ekranie startowym widać adres LAN, np. `https://192.168.0.12:43141`.
3. W **Meta Browser** wpisz ten adres (https, nie http). Przy serwerze deweloperskim zaakceptuj certyfikat.
4. **Wejdź do ogrodu**, potem **Wejdź do VR**.

Awaryjnie, kablem:

```bash
adb reverse tcp:43141 tcp:43141
```

W Meta Browser: `https://127.0.0.1:43141`.

Na pulpicie kliknięcie zastępuje dotknięcie, przeciąganie zastępuje chwyt. W ogrodzie lasery kontrolerów klikają kafel, stopnie, bębny i tabliczkę zadań.

## Dokumentacja

Spis: [docs/README.md](docs/README.md). Rozdział 1: [src/terra/README.md](src/terra/README.md).

```bash
npm run docs   # odświeża docs/README.md
```
