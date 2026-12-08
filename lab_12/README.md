# lab_12. Wydatki wspólne i osobiste

Wydatek należy do konta prywatnego albo do wspólnej grupy (współlokatorzy,
wyjazd). W grupie widać, kto ile wydał i kto komu ile jest winien. Aplikacja
przelicza zestawienie przy każdej zmianie wydatku.

Technologia: Ionic React + Capacitor (laboratoria 5–8), Firebase
(Authentication, Cloud Firestore, Cloud Messaging).

Adres: **https://pwa-lab-12.web.app**

## Funkcje

- rejestracja i logowanie e-mailem i hasłem, wylogowanie;
- wydatki osobiste: dodawanie, edycja, usuwanie, suma miesiąca i suma
  wszystkiego;
- grupy: tworzenie, dołączanie 6-znakowym kodem, wyjście z grupy;
- wydatki grupowe: płatnik i uczestnicy, między których dzielę kwotę;
- rozliczenie: saldo każdej osoby i przelewy „kto komu ile”;
- powiadomienia push z konsoli Firebase;
- instalacja jako PWA, ekran dostępny bez sieci;
- układ na telefon i na komputer.

## Uruchomienie

```bash
npm install
```

Skopiuj `.env.example` do `.env` i wpisz klucze projektu Firebase. Bez `.env`
aplikacja startuje z ostrzeżeniem zamiast logowania.

```bash
ionic serve
```

Adres: http://localhost:8100 (`npm run dev` bez Ionic CLI: port 5173). Widok
telefonu w przeglądarce: F12, potem Ctrl+Shift+M.

Android, po każdej zmianie kodu:

```bash
ionic cap sync
```

```bash
ionic cap open android
```

W Android Studio wybierz telefon albo emulator i kliknij Run. APK: **Build →
Build Bundle(s) / APK(s)**. Capacitor CLI wymaga Node.js 24 lub nowszego.

Nowa wersja na hostingu:

```bash
npm run build
```

```bash
npx firebase-tools deploy --only hosting
```

## Konfiguracja Firebase

1. **Authentication → Sign-in method → Email/Password → Enable.**
2. **Firestore Database → Create database**, tryb produkcyjny.
3. **Firestore → Rules**: wklej [`firestore.rules`](firestore.rules) →
   **Publish** (albo `firebase deploy --only firestore:rules`).
4. **Project settings → Your apps → Web**: przepisz `firebaseConfig` do
   `.env`.
5. **Cloud Messaging → Web Push certificates → Generate key pair**: klucz
   idzie do `VITE_FIREBASE_VAPID_KEY`.
6. **Your apps → Android** (`pl.ztam.wydatki`): `google-services.json` do
   `android/app/`. Bez niego push na Androidzie nie zadziała.

Powiadomienie testowe: **Konto → Włącz powiadomienia**, skopiuj token, potem
w konsoli **Messaging → Send test message**. Wysyłka idzie przez API HTTP v1,
bo starsze „legacy” Google wyłączyło w 2024 r. Cloud Functions nie są
potrzebne.

## Dane w Firestore

| Ścieżka | Pola |
| --- | --- |
| `expenses/{id}` | `ownerId`, `title`, `amount`, `category`, `date` |
| `groups/{id}` | `name`, `code`, `ownerId`, `members[]`, `memberNames{}` |
| `groups/{id}/expenses/{id}` | `title`, `amount`, `category`, `date`, `payerId`, `participants[]` |
| `joinCodes/{KOD}` | `groupId`, `ownerId` |
| `users/{uid}` | `tokens[]`, `platform`, `updatedAt` |

Wydatki osobiste mają własną kolekcję, bo reguła dla nich to jeden warunek:
`resource.data.ownerId == request.auth.uid`. Wydatki grupowe leżą w
podkolekcji grupy, a reguła czyta `members` z dokumentu grupy przez `get()`,
więc kto dołączy później, widzi też starsze wydatki.

Grupy pobieram przez `where('members', 'array-contains', uid)`. Zapytanie o
wszystkie grupy Firestore odrzuciłby w całości: reguły nie filtrują wyników,
tylko przepuszczają albo blokują całe zapytanie.

Kolekcji `groups` nie da się przeszukać, póki nie ma mnie w `members`, więc
kod dołączenia to osobny dokument `joinCodes/{KOD}`. Reguła pozwala odczytać
pojedynczy kod (`get`), ale nie listować (`list`), a w dokumencie grupy
dopuszcza wyłącznie dopisanie siebie:

```
request.resource.data.members == resource.data.members.concat([request.auth.uid])
&& request.resource.data.diff(resource.data).affectedKeys().hasOnly(['members', 'memberNames'])
```

## Rozliczenie grupy

[`src/lib/balance.ts`](src/lib/balance.ts). `computeBalances` liczy dla każdej
osoby, ile wyłożyła (`paid`) i ile wynosi jej część wydatków (`share`, kwota
dzielona po równo między `participants`). Saldo `net = paid - share`:
dodatnie znaczy, że tej osobie należy się zwrot. `computeTransfers` zamienia
salda na przelewy, w których największy dłużnik płaci największemu
wierzycielowi, więc przelewów wychodzi mniej niż osób. Liczę to na telefonie,
bez Cloud Functions i bez planu Blaze.

## Push i PWA

Na Androidzie urządzenie rejestruje wtyczka `@capacitor/push-notifications`,
w przeglądarce SDK webowe z kluczem VAPID i workerem
`public/firebase-messaging-sw.js`. Worker nie widzi zmiennych z `.env`, więc
konfigurację dostaje w adresie rejestracji. Token trafia do `users/{uid}`.

`public/sw.js` trzyma powłokę aplikacji w cache i obsługuje nawigację przez
network-first, więc po utracie sieci ekran nadal się otwiera. Worker
powiadomień ma osobny scope `/firebase-cloud-messaging-push-scope/`: dwa
workery w tym samym zasięgu wypychają się nawzajem.

## Responsywny wygląd

Na telefonie listy zajmują całą szerokość. Od 768 px treść jest wyśrodkowana
i ścięta do 760 px (`.tresc`), a kafelki podsumowania idą w siatkę CSS Grid:
jedna kolumna na telefonie, dwie na tablecie, trzy od 1200 px (`.kafelki`).

## Testy

```bash
npm run test:unit
```

```bash
npm run lint
```

Testy sprawdzają salda i przelewy ([`src/lib/balance.test.ts`](src/lib/balance.test.ts))
oraz to, że niezalogowany użytkownik widzi ekran logowania.

## Zrzuty ekranu

| | |
| --- | --- |
| ![Wydatki osobiste](screenshots/osobiste.png) | ![Rozliczenie grupy](screenshots/grupa.png) |
| Osobiste: sumy i lista wydatków | Grupa: salda, „kto komu ile”, wydatki |
| ![Konto](screenshots/konto.png) | ![Logowanie](screenshots/logowanie.png) |
| Konto: powiadomienia i wylogowanie | Rejestracja i logowanie |

Powiadomienie z konsoli Firebase na telefonie, przy aplikacji zainstalowanej
z adresu HTTPS:

![Powiadomienie push na telefonie](screenshots/powiadomienie.png)

Ten sam ekran na komputerze, kafelki w trzech kolumnach:

| | |
| --- | --- |
| ![Osobiste na komputerze](screenshots/osobiste-desktop.png) | ![Grupa na komputerze](screenshots/grupa-desktop.png) |

## Aplikacja na telefon

Android: otwórz **https://pwa-lab-12.web.app** w Chrome, potem menu →
**Zainstaluj aplikację**.

iPhone (iOS 16.4 lub nowszy): Safari → **Udostępnij** → **Do ekranu
początkowego**. Push na iOS działa wyłącznie po takiej instalacji.

APK buduję w Android Studio i dołączam do **Releases** tego repozytorium.
