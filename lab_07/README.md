# lab_07. Galeria zdjęć — kamera, pamięć urządzenia, geolokalizacja i REST API (Ionic React + Capacitor)

Aplikacja z trzema zakładkami; druga z nich (**Galeria**) robi zdjęcia aparatem,
zapisuje je w pamięci urządzenia, dopisuje współrzędne miejsca wykonania i
temperaturę pobraną z Open-Meteo. Zadania 1–5 plus oba dla chętnych
(usuwanie zdjęcia i link do mapy).

## Uruchomienie

```
npm install
```

```
ionic serve
```

`ionic serve` startuje na http://localhost:8100, a `npm run dev` (bez Ionic CLI)
na http://localhost:5173. Widok telefonu: F12, potem Toggle device toolbar (Ctrl+Shift+M).

Na Androidzie:

```
ionic cap sync
```

```
ionic cap open android
```

W Android Studio wybieramy emulator i klikamy Run. `ionic cap sync` buduje
aplikację webową i kopiuje ją do `android/` — wykonujemy je po każdej zmianie kodu.

## Pliki

| Plik | Co robi | Zadanie |
| --- | --- | --- |
| `src/hooks/usePhotoGallery.ts` | cała logika galerii: `takePhoto`, `savePicture`, `getPlace`, `deletePhoto`, wczytanie listy w `useEffect` | 1–4, chętni |
| `src/pages/Tab2.tsx` | zakładka Galeria: siatka zdjęć, `IonFab` z aparatem, podpis ze współrzędnymi i temperaturą, `IonActionSheet` z usuwaniem | 1, 3, 4, chętni |
| `src/pages/Tab2.css` | styl podpisu `.opis` | 3 |
| `src/App.tsx` | ikona `images` i podpis „Galeria” na drugiej zakładce | — |
| `src/main.tsx` | `defineCustomElements(window)` — okno aparatu (pwa-elements) w przeglądarce | — |
| `android/app/src/main/AndroidManifest.xml` | uprawnienia `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` i `uses-feature` GPS | 5 |

## Jak to działa

- **Camera** — `Camera.getPhoto({ resultType: CameraResultType.Uri, source: CameraSource.Camera })`
  otwiera aparat (w przeglądarce okno pwa-elements, na telefonie systemowy aparat).
- **Filesystem + Preferences** — zdjęcie ląduje jako plik w `Directory.Data`
  (w przeglądarce w IndexedDB), a lista zdjęć w Preferences pod kluczem
  `photos` (JSON). Po starcie `useEffect` czyta listę, a w przeglądarce
  dodatkowo wczytuje każdy plik i wstawia go do `<img>` jako `data:image/jpeg;base64,…`,
  bo adres `photo.webPath` po przeładowaniu strony już nie działa.
- **Geolocation** — `getCurrentPosition({ enableHighAccuracy: true, timeout: 20000 })`
  w `try/catch`: gdy użytkownik odmówi albo lokalizacji nie ma, zdjęcie zapisuje się
  bez współrzędnych.
- **REST API** — dla odczytanych współrzędnych `fetch` pobiera
  `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m`
  i bierze `current.temperature_2m`. Błąd zapytania też jest złapany — zostają same współrzędne.

Współrzędne pod zdjęciem są linkiem do OpenStreetMap, a kliknięcie zdjęcia
otwiera `IonActionSheet` z opcjami **Usuń** / **Anuluj**; `deletePhoto` usuwa
wpis z listy, zapisuje nową listę w Preferences i kasuje plik
(`Filesystem.deleteFile`).

W pracowni położenie ustawiamy w DevTools → Sensors → Location (np. Berlin)
i przeładowujemy stronę — bez tego przeglądarka nie zapyta o lokalizację.

## Zrzuty ekranu

| Zrzut | Co pokazuje |
| --- | --- |
| `screenshots/aparat.jpg` | okno aparatu pwa-elements bez kamery („No camera found” + Choose image) |
| `screenshots/galeria.jpg` | galeria w widoku telefonu (iPhone 16, 393×852): trzy zdjęcia z aparatu, pod najnowszym `52.1762, 22.2659 · -4.1 °C`; dwa starsze powstały, zanim przeglądarka dostała zgodę na lokalizację, więc nie mają podpisu |
| `screenshots/open-meteo.jpg` | odpowiedź Open-Meteo dla tych samych współrzędnych: `temperature_2m: -4.1`, ta sama wartość co pod zdjęciem |
| `screenshots/usun-zdjecie.jpg` | `IonActionSheet` po kliknięciu zdjęcia, na obrazkach testowych (dla chętnych) |
| `screenshots/po-usunieciu.jpg` | galeria po usunięciu zdjęcia i przeładowaniu strony, zmiana została zapisana |

Zamiast panelu Network w `open-meteo.jpg` jest sama odpowiedź serwera otwarta pod
tym samym adresem, który buduje `getPlace`.

Brakuje zrzutu z emulatora Androida: komputer, na którym powstał ten kod, nie ma
Android Studio ani Android SDK. Projekt `android/` jest wygenerowany
(`cap add android`), ma dopisane uprawnienia do lokalizacji i jest zsynchronizowany
(`cap sync`), ale aplikacji nikt jeszcze nie uruchomił na emulatorze.

## Oddanie

`node_modules/`, `dist/` i testy z szablonu są w `.gitignore` (ten szablon Ionica
ma testy Playwrighta zamiast Cypressa, więc w `.gitignore` dopisane są `/e2e`
i `/playwright.config.ts`). Folder `android/` ma własny `.gitignore` z
`build/`, `.gradle/`, `local.properties`, `app/src/main/assets/public`
i `capacitor-cordova-android-plugins`.
