# Bosch Smart Home Climate Card

**Deutsch** · [English](#english)

Heizung, Feuchte und Luftqualität für **Bosch Smart Home** in einer Karte. Gemacht für die Integration **[boschshc-hass](https://github.com/tschamm/boschshc-hass)** von tschamm und mosandlt. Die Karte nutzt nur Werte, die Bosch liefert.

> Inoffizielles Community-Projekt. Nicht mit Bosch verbunden und nicht von Bosch unterstützt.

![Räume](images/rooms.png)

![Analyse](images/analysis.png)

## Funktionen

- **Räume:** Ist- und Solltemperatur, Feuchte, Ventil, Luftqualität, nächste Schaltzeit und 24-Stunden-Verlauf. Solltemperatur direkt änderbar.
- **Das fällt auf:** offenes Fenster bei laufender Heizung, Raum wird nicht warm, dauerhaft zu feucht, verbrauchte Luft, Ventilfehler, schwache Batterie und mehr. Das Dringendste steht oben.
- **Raumdetails:** Betriebsart, schnelles Aufheizen, Verlauf über 24 Stunden oder 7 Tage, Twinguard-Bewertung, Taupunkt und Schimmelgrenze, Lüftungen mit Wirkung, Geräte und Einstellungen.
- **Analyse:** Behaglichkeit, Abweichung vom Soll und Schwankung aller Räume. Bei Heizkörpern auch Heizanteil, Aufheizen und Auskühlen.
- Fußbodenheizung, Heizkreise und Warmwasser, soweit vorhanden
- Hell und dunkel, visueller Editor, Deutsch und Englisch

## Voraussetzungen

- Home Assistant 2024.8 oder neuer, Temperatureinheit °C
- Aktuelle Version von [boschshc-hass](https://github.com/tschamm/boschshc-hass). Die eingebaute Bosch-Integration reicht nicht aus.
- Für Verlauf und Analyse muss der Recorder die Bosch-Entitäten aufzeichnen (Standard).

## Installation über HACS

1. **HACS → ⋮ → Benutzerdefinierte Repositories** öffnen.
2. `https://github.com/M-Rapske/bosch-smart-home-climate-card` mit Typ **Dashboard** hinzufügen.
3. Karte herunterladen und die Seite neu laden.

Manuell: `bosch-smart-home-climate-card.js` nach `/config/www/` kopieren und `/local/bosch-smart-home-climate-card.js` als **JavaScript-Modul** unter den Dashboard-Ressourcen eintragen.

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
| `temp_min`, `temp_max` | `19`, `23` | Zielbereich Temperatur in °C |
| `humidity_min`, `humidity_max` | `40`, `60` | Zielbereich Feuchte in % |

Liefert ein Twinguard einen eigenen Komfortbereich, gilt dieser für die Hinweise und die Feuchtekurve des Raums.

## Verwendete Entitäten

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

`index.html` zeigt die Karte mit simulierten Daten (`python3 -m http.server`).

---

## English

Heating, humidity and air quality for **Bosch Smart Home** in one card, made for the **[boschshc-hass](https://github.com/tschamm/boschshc-hass)** integration. It only uses values provided by Bosch.

> Unofficial community project, not affiliated with or endorsed by Bosch.

**Requirements:** Home Assistant 2024.8 or later set to °C, and a current boschshc-hass. The built-in Bosch integration is not sufficient.

**Installation:** In HACS open **⋮ → Custom repositories**, add `https://github.com/M-Rapske/bosch-smart-home-climate-card` with type **Dashboard**, download the card and reload the page.

```yaml
type: custom:bosch-smart-home-climate-card
```

Options: `title`, `view` (`rooms` or `analysis`), `entity` (show one room), `exclude` (list of climate entities), `ignore_contacts` (contacts that are not windows, e.g. interior doors), `temp_min`/`temp_max` (19/23), `humidity_min`/`humidity_max` (40/60).

**Good to know**

- Assign areas to window contacts, thermostats and Twinguards in Home Assistant so they land in the right room.
- The mould limit is calculated from temperature and humidity: on surfaces below it, the air reaches 80 % relative humidity. Bosch does not measure wall temperature.
- For floor heating Bosch does not reliably report whether it is heating. The card shows how well the room holds its target instead.
- Heating share is time, not energy use. Cooling down also depends on the weather.
- Air purity is a Bosch value, not a CO₂ reading.

## Lizenz / License

[MIT](LICENSE)
