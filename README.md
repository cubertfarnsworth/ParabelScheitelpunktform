# Parabel-Labor

Eine browserbasierte, interaktive Lernumgebung für quadratische Funktionen. Schülerinnen und Schüler können Parameter verändern, zwischen Scheitelpunktform und Normalform wechseln und im Übungsmodus Funktionsgleichungen aus Graphen bestimmen.

## Funktionen

- Interaktiver Graph mit sofortiger Aktualisierung.
- Umschalten zwischen `f(x) = a(x - d)² + e` und `f(x) = ax² + bx + c` bei unverändertem Funktionsgraphen.
- Schieberegler für `a`, `d`, `e` beziehungsweise `a`, `b`, `c`.
- Anzeige von Scheitelpunkt, Öffnungsrichtung, Breite und y-Achsenabschnitt.
- Optionale gestrichelte Normalparabel als Referenz.
- Beispiel-Funktionen und Zurücksetzen auf `f(x) = x²`.
- Übungsmodus: Parameter der Scheitelpunktform oder Normalform aus einem Graphen bestimmen.
- Behandlung des Sonderfalls `a = 0`: lineare und konstante Funktionen werden erkannt; Division durch null wird vermieden.
- Ganzzahliges Koordinatensystem: Jedes Kästchen entspricht genau einer Einheit, die Achsen sind ausschließlich mit ganzen Zahlen beschriftet.
- Responsives Layout für Desktop, Tablet und Smartphone.

## Projektstruktur

```text
parabel-labor/
├── index.html
├── style.css
├── math-core.js
├── app.js
├── README.md
└── tests/
    └── math.test.cjs
```

## Lokal öffnen

1. Lade den gesamten Projektordner herunter und entpacke ihn.
2. Öffne `index.html` in einem aktuellen Browser (Chrome, Firefox, Edge oder Safari).
3. Es ist kein Server, keine Installation und kein Build-Prozess erforderlich.

Die Anwendung benötigt keine externen Bibliotheken, keine Schriftart-Downloads und keine Internetverbindung. Sie kann vollständig offline verwendet werden.

## Tests ausführen

Für die mathematischen Kernfunktionen gibt es Node.js-Tests. Mit einer aktuellen Node.js-Version im Projektordner ausführen:

```bash
node --test tests/math.test.cjs
```

## Auf GitHub hochladen

1. Melde dich auf [GitHub](https://github.com/) an.
2. Erstelle über **New repository** ein neues Repository, zum Beispiel `parabel-labor`.
3. Wähle **Public** (oder bei einem passenden GitHub-Tarif Private) und erstelle das Repository.
4. Wähle **Add file → Upload files**.
5. Lade `index.html`, `style.css`, `math-core.js`, `app.js`, `README.md` sowie den Ordner `tests` hoch.
6. Bestätige den Upload mit **Commit changes**.

Alternativ kannst du Git lokal verwenden:

```bash
git init
git add .
git commit -m "Parabel-Labor erstellen"
git branch -M main
git remote add origin https://github.com/DEIN-BENUTZERNAME/parabel-labor.git
git push -u origin main
```

Ersetze `DEIN-BENUTZERNAME` durch deinen GitHub-Benutzernamen und passe die Repository-URL an.

## Mit GitHub Pages veröffentlichen

1. Öffne das Repository auf GitHub.
2. Gehe zu **Settings → Pages**.
3. Wähle unter **Build and deployment** die Option **Deploy from a branch**.
4. Wähle als Branch `main` und als Ordner `/ (root)`.
5. Klicke auf **Save**.
6. Nach der Veröffentlichung findest du die Seite unter `https://DEIN-BENUTZERNAME.github.io/parabel-labor/`.

Die Adresse kann je nach GitHub-Benutzernamen und Repository-Namen abweichen. Die Veröffentlichung kann einen kurzen Moment benötigen.

## Mathematische Hinweise

Die Umrechnung erfolgt mit:

- Scheitelpunktform → Normalform: `b = -2ad`, `c = ad² + e`
- Normalform → Scheitelpunktform (`a ≠ 0`): `d = -b/(2a)`, `e = c - b²/(4a)`

Für `a = 0` ist die Funktion nicht quadratisch. Bei `a = 0` und `b ≠ 0` ist sie linear und besitzt keinen Scheitelpunkt. Bei `a = 0` und `b = 0` ist sie konstant; auch dann existiert kein eindeutig bestimmter Scheitelpunkt.

## Lizenz

Dieses Projekt kann als schulisches Lernmaterial frei angepasst werden. Eine formale Lizenz kann beim Veröffentlichen im GitHub-Repository ergänzt werden.
