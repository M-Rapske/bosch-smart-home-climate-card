<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/dark_logo.png">
    <img src="images/logo.png" alt="Bosch Smart Home Climate Card" width="440">
  </picture>
</p>

<p align="center">
  <a href="https://hacs.xyz"><img src="https://img.shields.io/badge/HACS-Default-41BDF5.svg" alt="HACS"></a>
  <a href="https://github.com/M-Rapske/bosch-smart-home-climate-card/releases"><img src="https://img.shields.io/github/v/release/M-Rapske/bosch-smart-home-climate-card" alt="Release"></a>
  <a href="https://github.com/M-Rapske/bosch-smart-home-climate-card/actions/workflows/validate.yml"><img src="https://github.com/M-Rapske/bosch-smart-home-climate-card/actions/workflows/validate.yml/badge.svg" alt="Validate"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT"></a>
</p>

**Deutsch** · [English](https://github.com/M-Rapske/bosch-smart-home-climate-card/blob/main/README.md)

# Bosch Smart Home Climate Card

Heizung, Feuchte und Luftqualität für **Bosch Smart Home** in einer Karte. Gemacht für die Integration **[boschshc-hass](https://github.com/tschamm/boschshc-hass)** von tschamm und mosandlt. Die Karte nutzt nur Werte, die Bosch liefert.

> Inoffizielles Community-Projekt. Nicht mit Bosch verbunden und nicht von Bosch unterstützt.

![Räume](images/de/raeume.png)

![Analyse](images/de/analyse.png)

![Raumdetails](images/de/raum.png)

Alle Bilder zeigen erfundene Beispieldaten.

## Installation über HACS

[![In HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=M-Rapske&repository=bosch-smart-home-climate-card&category=plugin)

1. **HACS** öffnen und nach **Bosch Smart Home Climate Card** suchen.
2. Den Eintrag öffnen und **Herunterladen** wählen.
3. Die Seite neu laden.

Noch nicht in der Suche? Lade die HACS-Daten neu oder füge `https://github.com/M-Rapske/bosch-smart-home-climate-card` unter **HACS → ⋮ → Benutzerdefinierte Repositories** mit Typ **Dashboard** hinzu.

Falls HACS die Ressource nicht selbst einträgt, füge sie unter **Einstellungen → Dashboards → ⋮ → Ressourcen** als **JavaScript-Modul** hinzu:

```text
/hacsfiles/bosch-smart-home-climate-card/bosch-smart-home-climate-card.js
```

### Ohne HACS

`bosch-smart-home-climate-card.js` nach `/config/www/` kopieren und `/local/bosch-smart-home-climate-card.js` als **JavaScript-Modul** eintragen. Wer später zu HACS wechselt, entfernt diesen Eintrag, sonst kann die alte Version aktiv bleiben.

## Voraussetzungen

- Home Assistant 2024.8 oder neuer, Temperatureinheit °C
- Aktuelle Version von [boschshc-hass](https://github.com/tschamm/boschshc-hass). Die eingebaute Bosch-Integration reicht nicht aus.
- Für Verlauf und Analyse muss der Recorder die Bosch-Entitäten aufzeichnen (Standard).

## Funktionen

- **Räume:** Ist- und Solltemperatur, Feuchte, Ventil, Luftqualität, nächste Schaltzeit und 24-Stunden-Verlauf. Solltemperatur direkt änderbar.
- **Das fällt auf:** offenes Fenster bei laufender Heizung, Raum wird nicht warm, dauerhaft zu feucht, verbrauchte Luft, Ventilfehler, schwache Batterie und mehr. Das Dringendste steht oben.
- **Raumdetails:** Betriebsart, schnelles Aufheizen, Verlauf über 24 Stunden oder 7 Tage, Twinguard-Bewertung, Taupunkt und Schimmelgrenze, Lüftungen mit Wirkung, Geräte und Einstellungen.
- **Analyse:** Behaglichkeit, Abweichung vom Soll und Schwankung aller Räume. Bei Heizkörpern auch Heizanteil, Aufheizen und Auskühlen.
- Fußbodenheizung, Heizkreise und Warmwasser, soweit vorhanden
- Bereiche über die Überschrift einklappbar, um Platz zu sparen. Die Karte merkt sich das pro Browser.
- Hell und dunkel, visueller Editor
- Deutsch, Englisch, Niederländisch, Französisch, Italienisch, Spanisch und Polnisch, passend zur Sprache deines Home-Assistant-Profils. Andere Sprachen sehen Englisch.

## Konfiguration

```yaml
type: custom:bosch-smart-home-climate-card
```

| Option | Standard | Bedeutung |
|---|---|---|
| `title` | `Raumklima` | Überschrift |
| `view` | `rooms` | Startansicht: `rooms` oder `analysis` |
| `entity` | – | Nur diesen Raum zeigen, z. B. `climate.wohnzimmer` |
| `exclude` | – | Liste von `climate`-Entitäten, die nicht erscheinen sollen |
| `ignore_contacts` | – | Liste von Kontakten, die nicht als Fenster zählen, z. B. Zimmertüren |
| `collapsed` | – | Liste der Bereiche, die anfangs eingeklappt sind: `notes`, `rooms`, `system`, `comfort`, `compare`, `rank`, `rates`, `airing`, `history`, `air`, `moisture`, `behaviour`, `devices`, `settings` |
| `temp_min`, `temp_max` | `19`, `23` | Zielbereich Temperatur in °C |
| `humidity_min`, `humidity_max` | `40`, `60` | Zielbereich Feuchte in % |

Liefert ein Twinguard einen eigenen Komfortbereich, gilt dieser für die Hinweise und die Feuchtekurve des Raums.

### Verwendete Entitäten

| Bereich | Entitäten der Integration |
|---|---|
| Heizung | Raumklima, Wärmeanforderung, nächste Solltemperatur, Zeitplanüberschreibung, nachhaltiges Lüften, Ventil, Ventilposition, Ventilmotor-Status |
| Klima | Temperatur, Feuchte, Fußbodentemperatur |
| Twinguard | Luftreinheit, Luftqualität, Bewertungen, Beschreibung, Komfortbereich |
| Fenster | Tür- und Fensterkontakte, offene Türen und Fenster |
| Geräte | Batterie, Batteriestand, Signalstärke, Zigbee-Routingqualität |
| Einstellungen | Offset, Temperaturabsenkung, Regelalgorithmus, Kindersicherung, Flüstermodus, Feuchtigkeitswarnung, Anzeige, Heizungs- und Ventiltyp, Eco und Komfort |
| Anlage | Heizkreise, Warmwasser |

Batteriestand und Signalstärke sind in der Integration ab Werk deaktiviert, die Temperaturabsenkung muss in ihren Optionen eingeschaltet werden.

## Gut zu wissen

- **Räume zuordnen:** Weise Fensterkontakten, Thermostaten und Twinguards in Home Assistant Bereiche zu. Sonst ordnet die Karte nur nach dem Raumnamen im Gerätenamen zu.
- **Schimmelgrenze:** Berechnet aus Temperatur und Feuchte. Unter diesem Wert erreicht die Luft an einer Fläche 80 % Feuchte. Die Wandtemperatur misst Bosch nicht.
- **Heizanteil ist kein Verbrauch:** Er zeigt, wie lange ein Raum Wärme angefordert hat, nicht wie viel Energie er brauchte. Er erscheint nur bei Räumen mit Heizkörperventil.
- **Fußbodenheizung:** Bosch meldet dort nicht zuverlässig, ob geheizt wird. Die Karte zeigt stattdessen, wie gut der Raum seine Solltemperatur hält.
- **Auskühlen** hängt auch vom Wetter ab. Vergleiche Räume im selben Zeitraum.
- **Luftreinheit** ist ein Bosch-Wert und kein CO₂-Messwert.
- **Solltemperatur:** Mehrere schnelle Tipps werden zu einem Befehl zusammengefasst. Bei „Aus“ und beim schnellen Aufheizen nimmt Bosch keinen Wert an.

## Vorschau ohne Home Assistant

`index.html` zeigt die Karte mit simulierten Daten (`python3 -m http.server`).

## Übersetzungen

Alle Texte stehen in `TEXT` in `bosch-smart-home-climate-card.js`. Deutsch ist das Original, Englisch wird mitgepflegt. Die übrigen Sprachen wurden mit KI-Hilfe übersetzt. Verbesserungen sind willkommen.

## Lizenz

[MIT](LICENSE)
