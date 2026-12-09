<!--
SPDX-FileCopyrightText: 2026 Politechnika Warszawska
SPDX-License-Identifier: CC-BY-SA-4.0
-->

# Terra Mathematica — Tajemnica Schodów do Złotej Bramy

Rozdział 1 gry Terra Mathematica, zbudowanej na MechanicsVR. Autor: dr inż. Anna Sibilska. Seria Terra Mathematica. Na razie jest **rozdział 1** z pięciu (Schody połówkowe): połowienie drogi, ciągi \(a_n = 1/2^n\) i \(b_n = 1/n\), granica z \(\varepsilon\) i \(N\).

Rozdziały 2–5 są w spisie, ale bez zadań. Brama rozdziału 1 otwiera tylko tablicę „w przygotowaniu”.

## Uruchomienie

Z katalogu repozytorium. Ekran startowy to spis Terra Mathematica.

```bash
npm install
npm run dev
```

Serwer jest na HTTPS, port **43141**. Na pulpicie: [https://127.0.0.1:43141](https://127.0.0.1:43141), zaakceptuj certyfikat, na stronie głównej **Wejdź do ogrodu**.

Opublikowana gra: [https://annasibi.github.io/TerraMathematica/](https://annasibi.github.io/TerraMathematica/). Build Pages ustawia bazę Vite `/TerraMathematica/` (`VITE_BASE` w `.github/workflows/pages.yml`).

```bash
npm test
npm run lint
npm run build
```

### Quest 3

Komputer i gogle w jednej sieci. W Meta Browser otwórz adres HTTPS z karty Quest na stronie głównej (albo `https://127.0.0.1:43141` po `adb reverse tcp:43141 tcp:43141`). Wejdź do ogrodu i naciśnij **Wejdź do VR**. Lasery kontrolerów klikają kafel, stopnie, bębny i tabliczkę zadań. Na pulpicie to samo robi dolny panel.

### Solo

**Gram sam** prowadzi po kolei: Iwo, Maria, Jan, bębny bramy. Nie trzeba drugiej osoby ani sieci.

### Dwie osoby (także z dwóch miejsc)

1. Jedno urządzenie: **Jestem dzieckiem** albo **Jestem rodzicem**. Na ekranie pojawia się czteroznakowy kod.
2. Drugie urządzenie, inna sieć też: **Dołącz** i ten kod.

Dziecko maluje kafel i wchodzi na schody (K1). Rodzic liczy ułamek i kładzie punkty na osi (K2). Jana (K3) potwierdzają oboje. Oboje widzą postęp: Iwo stoi na stopniu wyliczonym z wzoru, na osi widać punkty drugiej osoby.

Połączenie to WebRTC. Sygnalizacja idzie przez publiczny broker PeerJS (`0.peerjs.com`, ze STUN/TURN z tej biblioteki), żeby dwie lokalizacje nie potrzebowały własnego serwera. Dwa okna na tym samym komputerze dogadują się dodatkowo kanałem przeglądarki, gdy broker nie odpowie. Docelowy serwer PW podstawia się w `src/terra/room.ts` — wiadomości `NetMessage` zostają.

Za bardzo twardym NAT sam STUN czasem nie wystarczy. Wtedy TURN brokera PeerJS albo później TURN politechniki.

## Co jest matematycznie dokładne

Położenia nie są dobierane „na oko”. Ułamki liczy `src/terra/math/rational.ts` (bigint). Z nich biorą się:

- prostokąty kredy: każdy jest połową pozostałego prostokąta, po pięciu krokach pole zamalowane to 31/32, zostaje 1/32;
- stopnie: długość stopnia \(k\) wzdłuż drogi to \(1/2^k\) razy 8 m;
- punkty osi: wartość razy 4 m;
- kod sztafety z kart rundy I, liczony, nie wpisany jako tabela: K1 = złożenia do 16 równych części, \(\varepsilon = 1/(250 K_1)\), K2 = najmniejsze \(n\) z \(1/2^n < \varepsilon\), \(\varepsilon = 1/(10 K_2)\), K3 = najmniejsze \(N\) takie, że dla każdego \(n \ge N\) jest \(1/n < \varepsilon\) (nierówność ostra). Dla tych kart wychodzi **[4, 10, 101]**.

Testy: `src/terra/math/*.test.ts` i `src/terra/game.test.ts`.

## Narracja

Tekst kwestii: `src/terra/narration/narration_lines.json`. Każda linia ma `audioSlot` (ścieżka pod `public/`) i `recorded: false`. Gdy nagranie głosu dr inż. Anny Sibilskiej (klon ElevenLabs) będzie gotowe, plik trafia do `public/` + `audioSlot`, a w JSON `recorded` zmienia się na `true`. Do tego czasu są tylko napisy. Moduł nie woła syntezy mowy.

## Jak dołożyć rozdziały 2–5

Ten sam szkielet, nowa matematyka:

1. W `src/terra/chapters.ts` jest już tytuł. Zostaw `available: false`, dopóki rozdział nie jest grywalny.
2. Dopisz wzory w `src/terra/math/` i test, który liczy kod sztafety z kart, a nie z gotowej trójki.
3. W `relayCodeForChapter` zwróć ten kod. Bębny bramy porównują się z nim.
4. Dopisz kwestie do `narration_lines.json` (`chapter`, `beat`, `audioSlot`, `recorded: false`).
5. Podepnij fazy zadań tak jak rozdział 1: czysty `reduce` w `src/terra/game.ts` (albo osobny reducer wołany stamtąd), przyciski w `taskList`, scena w `src/terra/scene/`. Wspólne zostają ogród, brama, pokój i napisy.
6. Ustaw `available: true`. Otwarta brama czyta tytuł następnego rozdziału z `chapters.ts` i pokazuje tablicę „w przygotowaniu”, dopóki ten rozdział nie ma własnych zadań.

Rozdział 2 to dwa rodzaje schodów, 3 liczba e, 4 granica funkcji i pochodna, 5 klucz de l’Hospitala.
