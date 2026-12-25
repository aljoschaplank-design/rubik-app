# Den Dreh raus

Interaktiver Trainer für den 3x3-Zauberwürfel, auf Deutsch.

- **Lernen:** 45 kleine Lektionen mit Übungen, vom ersten Zug bis zum Lösen ohne Hilfe
- **Lösen:** eigenen Würfel eingeben und Zug für Zug zur Lösung geführt werden
- **Fälle:** Algorithmen für F2L, OLL und PLL nachschlagen und abfragen
- **Timer:** Mischfolgen, Durchschnitte und Verlauf

## Technik

Reines HTML, CSS und JavaScript. Es gibt keinen Build-Schritt und keine Anfragen an fremde Server.
Der Fortschritt liegt nur im Browser (localStorage), getrennt für jedes Gerät.

| Datei | Inhalt |
| --- | --- |
| `index.html` | Seite und Gestaltung |
| `app.js` | Ablauf, Übungen, Timer |
| `lessons.js` | Texte und Aufbau der Lektionen |
| `algs.js` | Algorithmen |
| `cube.js` | Würfel-Logik und Lösungsweg |
| `view3d.js` | 3D-Darstellung |

Lokal starten: im Ordner `python3 -m http.server` ausführen und `http://localhost:8000` öffnen.

## Hinweise

three.js (MIT) und die Schrift Rubik (SIL Open Font License) liegen bei, siehe `LIZENZEN-DRITTER.txt`.
Rubik's Cube ist eine eingetragene Marke. Dieses Projekt steht in keiner Verbindung zum Markeninhaber.
