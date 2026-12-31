# Changelog

## 0.6.2

- Zwei Bosch-Räume im selben Bereich, zum Beispiel Fußbodenheizung und Heizkörper im Bad: Das Ventil erscheint jetzt im richtigen Raum
- Geräte in einem gemeinsamen Bereich gehen nicht mehr verloren, wenn ihr Name zu keinem Raum passt

**English**

- Two Bosch rooms in one area, such as floor heating and a radiator in the same bathroom: the valve now shows in the right room
- Devices in a shared area are no longer dropped if their name matches no room

## 0.6.1

- Raumkacheln zeigen jetzt auch „Fenster geschlossen“ oder „Tür geschlossen“
- Offene Fenster bleiben sichtbar, wenn das Thermostat nicht erreichbar ist
- Türkontakte heißen in der Kachel „Tür“ statt „Fenster“, bei mehreren offenen Kontakten steht die Anzahl dabei

**English**

- Room tiles now also show “Window closed” or “Door closed”
- Open windows stay visible when the thermostat is unreachable
- Door contacts are called “Door” in the tile, with a count if several are open

## 0.6.0

- Alle Bereiche lassen sich über ihre Überschrift ein- und ausklappen. Der Zustand bleibt im jeweiligen Browser gespeichert
- Eingeklappte Bereiche zeigen ihre Anzahl, bei Hinweisen farbig nach Dringlichkeit
- Neue Option `collapsed` für Bereiche, die anfangs eingeklappt sind

**English**

- Every section can be folded by tapping its title. The state is remembered in each browser
- Folded sections show their count, coloured by urgency for hints
- New option `collapsed` for sections that start folded

## 0.5.2

- Raumansicht stürzt nicht mehr ab, wenn im gewählten Zeitraum keine Messwerte liegen. Diagramme ohne Daten werden ausgeblendet
- Unerwartete Attribute in Home Assistant, zum Beispiel ein Text statt einer Liste, legen die Karte nicht mehr lahm
- Geprüft: Namen, Zustände, Attribute und Einheiten aus Home Assistant werden überall nur als Text angezeigt

**English**

- The room view no longer crashes when the selected period holds no readings. Charts without data are hidden
- Unexpected attributes in Home Assistant, such as text instead of a list, no longer break the card
- Verified: names, states, attributes and units from Home Assistant are only ever shown as text

## 0.5.1

- Anleitung mit gleichem Aufbau bei allen drei Karten, auf Deutsch und Englisch, HACS-Suche zuerst
- Eigenes Logo

Guide with the same structure for all three cards, HACS search first. New logo.

## 0.5.0

- Neue Sprachen: Niederländisch, Französisch, Italienisch, Spanisch und Polnisch
- Vollständige Anleitung auf Englisch und Deutsch

New languages: Dutch, French, Italian, Spanish and Polish. Full documentation in English and German.

## 0.4.0

- Behaglichkeitsdiagramm: kleine Punkte sitzen genau auf dem Messwert, die Nummer steht daneben. Antippen zeigt Temperatur und Feuchte an den Achsen
- Feinere Skala und Hilfslinien
- Abweichung vom Soll: Zeiten mit offenem Fenster zählen nicht mehr mit, weil Bosch das Soll dann automatisch absenkt
- Ignorierte Kontakte erscheinen auch nicht mehr unter „Türen und Fenster“

## 0.3.0

- Fußbodenheizung: Statt „Heizt gerade“ und Heizanteil zeigt die Karte, wie gut Räume ihre Solltemperatur halten
- Neuer Vergleich: Mittel, Abweichung vom Soll und Schwankung
- Neuer Hinweis, wenn ein Raum mit Fußbodenheizung dauerhaft zu warm ist

## 0.2.0

- Verlaufskurven und Hinweise aus dem Verlauf erscheinen jetzt sofort nach dem Öffnen
- Behaglichkeitsdiagramm mit Nummern und Liste, damit ähnliche Räume lesbar bleiben
- Auskühlen wird auch berechnet, wenn oft gelüftet und selten geheizt wird
- Heizanteil: kleine Werte mit Nachkommastelle, Räume ohne Anforderung zusammengefasst
- Kontakte in Bereichen ohne Thermostat werden nicht mehr als „nicht zugeordnet“ gemeldet
- Neue Option `ignore_contacts`, zum Beispiel für Zimmertüren
- „Kein Zeitplan aktiv“ steht nur noch in den Raumdetails

## 0.1.0

Erste Version: Raumübersicht mit Steuerung, Hinweise, Raumdetails mit Verlauf, Analyse über alle Räume. Deutsch und Englisch.
