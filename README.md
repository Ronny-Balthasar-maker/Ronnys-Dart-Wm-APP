# DART WM – persönliche Web-App

## Starten
- `index.html` lokal im Browser öffnen, um die Oberfläche und lokale Datenfunktionen zu testen.
- Für PWA-Installation und Offline-Cache muss die App über HTTPS bereitgestellt werden (z. B. GitHub Pages).

## Kostenlos veröffentlichen mit GitHub Pages
1. Ein privates oder öffentliches GitHub-Repository erstellen.
2. Alle Dateien dieses Ordners hochladen.
3. In GitHub unter Settings → Pages die Veröffentlichung aus dem `main`-Branch und `/ (root)` aktivieren.
4. Die erzeugte HTTPS-Adresse auf dem Android-Smartphone öffnen und im Browser-Menü „Zum Startbildschirm hinzufügen“ wählen.

## Datenimport
Unter „Daten“ kann eine JSON-Datei importiert werden. Vorlage über „Beispiel-Datenformat herunterladen“ erzeugen.
Erwartete Struktur:
- `matches`: Liste mit `date` (YYYY-MM-DD), `time`, `round`, `playerA`, `playerB`, `status` (`upcoming`, `live`, `finished`), `scoreA`, `scoreB`, optional `bestOf`.
- `players`: Liste mit `name`, optional `country`, `rank`, `average`, `checkout`, `oneEighty`, `highFinish`, `dartWeight`, `dartModel`, `hand`, `achievements`.

## Ehrliche Daten-Grenzen
Diese Version enthält keine erfundenen Spielstände und bindet keine nicht dokumentierten privaten Schnittstellen an.
Der offizielle PDC-Live-Ticker wird direkt verlinkt. Eine frei nutzbare, offizielle PDC-Live-API wurde für dieses Projekt nicht bestätigt. Spieler- und Matchdaten können lokal importiert werden. Die App fragt keine kostenpflichtigen Dienste ab und überträgt importierte Daten nicht an einen Server.

## Datenschutz
Importierte Daten bleiben im Browser-Speicher des jeweiligen Geräts. Browserdaten löschen kann auch die lokalen App-Daten entfernen. Exportiere regelmäßig ein Backup.
