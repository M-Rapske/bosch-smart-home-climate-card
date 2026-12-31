/*! Bosch Smart Home Climate Card | MIT | for https://github.com/tschamm/boschshc-hass */
const VERSION = "0.6.2";
const CARD_TYPE = "bosch-smart-home-climate-card";
const DOMAIN = "bosch_shc";
const HOUR = 3600e3, MIN = 60e3;
const LOW_BATTERY = new Set(["low_battery", "critical_low", "critically_low_battery"]);
const VALVE_ERRORS = new Set(["range_too_big", "range_too_small", "no_valve_body_error", "no_motor_error", "valve_too_tight", "error"]);
/** Room thermostats wired to 230 V or 24 V, which drive floor heating. */
const MAINS = new Set(["BWTH", "BWTH24", "RTH2_230"]);
const SETTINGS = new Set(["offset", "temperature_drop_enabled", "temperature_drop_value", "thermostat_regulation_algorithm", "child_lock", "silent_mode", "humidity_warning_enabled",
  "displayed_temperature", "display_direction", "display_brightness", "display_on_time", "terminal_type", "valve_type", "heater_type", "setpointeco", "setpointcomfort", "nightly_promise_enabled"]);
/** Sections that can be folded, with the text key of their title. Rooms keep their own state for notes and airing. */
const SECTIONS = { notes: "notes", rooms: "rooms", system: "system", comfort: "comfortTitle", compare: "compare", rank: "rank", rates: "rates", airing: "airing", history: "history", air: "air", moisture: "moisture", behaviour: "behaviour", devices: "devices", settings: "settings" };
const FOLD_KEY = `${CARD_TYPE}:folded`;
/** Above this relative humidity directly at a surface, mould can start to grow. */
const MOULD_RH = 0.8;

const ICON = {
  back: "M20 11H7.83l5.59-5.59L12 4l-8 8l8 8l1.41-1.41L7.83 13H20z",
  minus: "M19 13H5v-2h14z", plus: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z",
  window: "M21 20V2H3v18H1v3h22v-3M19 4v7h-6V4M5 4h6v7H5m0 9v-7h6v7m2 0v-7h6v7Z",
  flame: "M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73c-2.07 0-3.63-1.67-3.63-3.73l.03-.36A13.93 13.93 0 0 0 4 14a8 8 0 0 0 16 0c0-5.39-2.59-10.2-6.5-13.33M11.71 19c-1.78 0-3.22-1.4-3.22-3.14c0-1.62 1.05-2.76 2.81-3.12s3.6-1.21 4.62-2.58c.39 1.29.59 2.65.59 4.04c0 2.65-2.15 4.8-4.8 4.8",
  drop: "M12 20a6 6 0 0 1-6-6c0-4 6-10.75 6-10.75S18 10 18 14a6 6 0 0 1-6 6",
  air: "M4 10a1 1 0 0 1 0-2h8a2 2 0 1 0-1.41-3.41a1 1 0 0 1-1.42-1.42A4 4 0 1 1 12 10zm15 2a1 1 0 0 0 .71-1.71a1 1 0 0 0-1.42 0a1 1 0 0 1-1.41-1.41A3 3 0 1 1 19 14H5a1 1 0 0 1 0-2zm-1 6H4a1 1 0 0 1 0-2h14a3 3 0 1 1-2.12 5.12a1 1 0 0 1 1.41-1.41A1 1 0 1 0 18 18",
  valve: "M4 22V12h2v2h5v-3.1A5 5 0 0 1 7.1 7H4V5h3.1a5 5 0 0 1 9.8 0H20v2h-3.1a5 5 0 0 1-3.9 3.9V14h5v-2h2v10h-2v-2H6v2z",
  battery: "M13 14h-2V8h2m0 10h-2v-2h2m3.67-12H15V2H9v2H7.33A1.33 1.33 0 0 0 6 5.33v15.34C6 21.4 6.6 22 7.33 22h9.34A1.33 1.33 0 0 0 18 20.67V5.33C18 4.6 17.4 4 16.67 4",
  offline: "M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20m0 2c1.85 0 3.55.63 4.9 1.69L5.69 16.9A8 8 0 0 1 12 4m0 16a7.9 7.9 0 0 1-4.9-1.69L18.31 7.1A8 8 0 0 1 12 20",
  thermo: "M15 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0m-3-9a1 1 0 0 1 1 1v3h-2V5a1 1 0 0 1 1-1",
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19L21 7l-1.41-1.41z",
  clock: "M12 20a8 8 0 1 0 0-16a8 8 0 0 0 0 16m0-18a10 10 0 1 1 0 20a10 10 0 0 1 0-20m.5 5v5.25l4.5 2.67l-.75 1.23L11 13V7z",
  chevron: "M8.59 16.58L13.17 12L8.59 7.41L10 6l6 6l-6 6z",
};

const TEXT = {
  de: {
    title: "Raumklima", rooms: "Räume", analysis: "Analyse", view: "Ansicht", loading: "Räume werden geladen …",
    none: "Keine Klimageräte gefunden", noneText: "Diese Karte braucht die Integration boschshc-hass mit mindestens einem Thermostat oder Twinguard.",
    heatingNow: "Heizt gerade", of: (a, b) => `${a} von ${b}`, roomsWord: (n) => (n === 1 ? "1 Raum" : `${n} Räumen`), openWindows: "Türen und Fenster", allClosed: "Alle zu", open: (n) => `${n} offen`,
    mostHumid: "Feuchtester Raum", worstAir: "Luft laut Twinguard", good: "Gut", medium: "Mäßig", bad: "Schlecht", unknown: "Unbekannt",
    notes: "Das fällt auf", moreNotes: (n) => `${n} weitere anzeigen`, fewer: "Weniger anzeigen", allFine: "Gerade fällt nichts auf",
    target: "Soll", warmer: "Wärmer", colder: "Kälter", humidity: "Feuchte", valve: "Ventil", airQ: "Luft", actual: "Ist", purity: "Luftreinheit", temperature: "Temperatur",
    above: "Wärmer als eingestellt", below: "Kälter als eingestellt", onTarget: "Temperatur erreicht", dev: "Zum Soll", swing: "Schwankung", rates: "Aufheizen und Auskühlen",
    floorInfo: (r) => `Räume ohne Heizkörperventil, zum Beispiel mit Fußbodenheizung, zeigen keinen Heizanteil. Bosch meldet dort nicht zuverlässig, ob geheizt wird: ${r}`,
    noHeat: (r) => `In diesem Zeitraum hat kein Raum mit Heizkörperventil Wärme angefordert: ${r}`,
    compareInfo: "Mittlere Abweichung vom Soll und übliche Schwankung ohne kurze Ausreißer",
    st: { offline: "Nicht erreichbar", off: "Heizung aus", window: "Fenster offen", windowShut: "Fenster geschlossen", door: "Tür offen", doorShut: "Tür geschlossen", boost: "Schnelles Aufheizen", heating: "Heizt", cooling: "Kühlt", reached: "Temperatur erreicht", idle: "Heizung ruht", eco: "Abgesenkt", sensor: "Nur Messwerte" },
    eta: (t, time) => `Heizt, ${t} etwa um ${time}`,
    next: (time, t) => `Ab ${time}: ${t}`, manual: "Kein Zeitplan aktiv", override: "Weicht vom Zeitplan ab", vent: "Nachhaltiges Lüften aktiv",
    modes: { auto: "Automatik", heat: "Manuell", cool: "Kühlen", off: "Aus" }, mode: "Betriebsart", boost: "Schnell aufheizen", eco: "Absenken",
    lockedOff: "Bei ausgeschalteter Heizung nimmt Bosch keine Solltemperatur an.", lockedBoost: "Beim schnellen Aufheizen nimmt Bosch keine Solltemperatur an.",
    back: "Alle Räume", day: "24 Std.", week: "7 Tage", range: "Zeitraum", history: "Verlauf", noHistory: "Noch kein Verlauf aufgezeichnet.", loadingHistory: "Verlauf wird geladen …", historyError: "Der Verlauf konnte nicht geladen werden.",
    legendHeat: "Heizung aktiv", legendWindow: "Fenster offen", comfort: "Zielbereich",
    air: "Luft im Raum", airHint: "Bewertung von Bosch Twinguard", says: "Meldung",
    moisture: "Feuchte und Schimmel", abs: "Wasser in der Luft", dew: "Taupunkt", wall: "Schimmelgrenze an der Wand",
    wallText: (t) => `Ist eine Wand oder Ecke dauerhaft kälter als ${t}, kann dort Schimmel wachsen. Die Wandtemperatur selbst misst Bosch nicht.`, floor: "Fußboden",
    behaviour: "Heizverhalten", heatShare: "Heizung aktiv", valveAvg: "Ventil im Mittel", warmUp: "Aufheizen", coolDown: "Auskühlen", reached: "Soll erreicht", perHour: "°C/Std.", noRate: "zu wenig Daten",
    airing: "Gelüftet", airingNone: "In diesem Zeitraum wurde nicht gelüftet.", airGood: "Hat viel Feuchte entfernt", airOk: "Hat etwas Feuchte entfernt", airBad: "Kaum Wirkung auf die Feuchte",
    devices: "Geräte", settings: "Einstellungen", signal: "Signal", batteryLow: "Batterie schwach",
    comfortTitle: "Behaglichkeit auf einen Blick", comfortSub: "Jeder Punkt ist ein Raum. Im grünen Bereich ist es angenehm und das Schimmelrisiko geringer. Tippe auf eine Nummer, um die Werte abzulesen.", comfortNone: "Dafür braucht mindestens ein Raum einen Feuchtesensor (Raumthermostat oder Twinguard).",
    comfortMissing: (r) => `Ohne Feuchtewert: ${r}`,
    rank: "Wo die Heizung arbeitet", rankSub: "Anteil der Zeit, in der der Raum Wärme angefordert hat",
    compare: "Räume im Vergleich", compareSub: "Kühlt ein Raum deutlich schneller aus als die anderen, verliert er mehr Wärme.", room: "Raum", avg: "Mittel",
    system: "Anlage", circuit: "Heizkreis", dhw: "Warmwasser", ecoT: "Eco", comfortT: "Komfort",
    dur: (m) => (m < 60 ? `${m} Min.` : m < 2880 ? `${Math.floor(m / 60)} Std.${m % 60 && m < 600 ? ` ${m % 60} Min.` : ""}` : `${Math.round(m / 1440)} Tagen`),
    unassigned: (n) => (n === 1 ? "1 Fensterkontakt ist keinem Raum zugeordnet." : `${n} Fensterkontakte sind keinem Raum zugeordnet.`), unassignedHint: "Ein Bereich in Home Assistant ordnet Kontakte dem richtigen Raum zu.",
    failed: "Bosch hat die Änderung nicht angenommen.",
    n: {
      windowHeat: ["Fenster offen, Heizung läuft", (d, v) => `Seit ${d} offen${v == null ? "" : `, Ventil bei ${v}`}. Schließe das Fenster oder schalte die Heizung aus.`],
      windowLong: ["Fenster lange offen", (d, t) => `Seit ${d}. Der Raum hat noch ${t}. Kurz und weit öffnen spart Wärme.`],
      notWarm: ["Wird trotz Heizen nicht warm", (a, b) => `${a} statt ${b}, seit 2 Stunden kaum Veränderung. Fühlt sich der Heizkörper kalt an, prüfe Vorlauf, Entlüftung und hydraulischen Abgleich.`],
      motor: ["Ventil meldet einen Fehler", (name, s) => `${name}: ${s}. Prüfe den Sitz des Thermostats und starte die Anpassung neu.`],
      humidNow: ["Sehr feucht", (h, w) => `${h}. Jetzt lüften hilft. An Flächen unter ${w} kann Schimmel wachsen.`],
      humidLong: ["Dauerhaft zu feucht", (h, w) => `Im Mittel ${h} in 24 Stunden. An Flächen unter ${w} kann Schimmel wachsen. Öfter kurz lüften.`],
      dry: ["Trockene Luft", (h) => `${h}. Das kann Augen und Atemwege reizen.`],
      floor: ["Fußboden kälter als die Schimmelgrenze", (f, w) => `Der Boden hat ${f}, kritisch wird es unter ${w}.`],
      airMedium: ["Luft ist verbraucht", (p) => `Twinguard meldet ${p}. Lüfte in der nächsten Zeit.`],
      airBad: ["Schlechte Luft", (p) => `Twinguard meldet ${p}. Lüfte jetzt.`],
      hotOpen: ["Zu warm, Ventil trotzdem offen", (a, b, v) => `${a} statt ${b}, Ventil bei ${v}. Vielleicht schließt das Ventil nicht richtig.`],
      floorWarm: ["Dauerhaft wärmer als eingestellt", (d) => `Im Mittel ${d} über dem Soll in 24 Stunden. Kommt die Wärme nicht von Sonne oder Nachbarräumen, prüfe den Heizkreis dieses Raums. Sind viele Räume zu warm, kann eine niedrigere Vorlauftemperatur Energie sparen.`],
      freeHeat: ["Wärmer als eingestellt", (a, b) => `${a} statt ${b}, die Heizung ruht. Die Wärme kommt von Sonne, Geräten oder Nachbarräumen.`],
      gap: ["Zwei Messwerte passen nicht zusammen", (a, b) => `Heizungsregler ${a}, Twinguard ${b}. Das Thermostat sitzt nah am Heizkörper, der Twinguard oben. Der „Offset“ kann das ausgleichen.`],
      battery: ["Batterie schwach", (name) => name],
      offline: ["Nicht erreichbar", (name) => name],
    },
    form: { title: "Titel", view: "Startansicht", entity: "Nur diesen Raum zeigen", exclude: "Räume ausblenden", ignore_contacts: "Kontakte ignorieren (z. B. Zimmertüren)", collapsed: "Anfangs eingeklappt", temp_min: "Zielbereich Temperatur ab", temp_max: "Zielbereich Temperatur bis", humidity_min: "Zielbereich Feuchte ab", humidity_max: "Zielbereich Feuchte bis" },
  },
  en: {
    title: "Room climate", rooms: "Rooms", analysis: "Analysis", view: "View", loading: "Loading rooms …",
    none: "No climate devices found", noneText: "This card needs the boschshc-hass integration with at least one thermostat or Twinguard.",
    heatingNow: "Heating now", of: (a, b) => `${a} of ${b}`, roomsWord: (n) => (n === 1 ? "1 room" : `${n} rooms`), openWindows: "Doors and windows", allClosed: "All closed", open: (n) => `${n} open`,
    mostHumid: "Most humid room", worstAir: "Air, per Twinguard", good: "Good", medium: "Fair", bad: "Poor", unknown: "Unknown",
    notes: "Worth a look", moreNotes: (n) => `Show ${n} more`, fewer: "Show fewer", allFine: "Nothing stands out right now",
    target: "Target", warmer: "Warmer", colder: "Colder", humidity: "Humidity", valve: "Valve", airQ: "Air", actual: "Actual", purity: "Air purity", temperature: "Temperature",
    above: "Warmer than set", below: "Colder than set", onTarget: "Target reached", dev: "vs. target", swing: "Variation", rates: "Warming up and cooling down",
    floorInfo: (r) => `Rooms without a radiator valve, such as those with floor heating, show no heating share. Bosch does not reliably report heating there: ${r}`,
    noHeat: (r) => `No room with a radiator valve called for heat in this period: ${r}`,
    compareInfo: "Average difference from target and usual variation without short outliers",
    st: { offline: "Unreachable", off: "Heating off", window: "Window open", windowShut: "Window closed", door: "Door open", doorShut: "Door closed", boost: "Boost heating", heating: "Heating", cooling: "Cooling", reached: "Target reached", idle: "Heating idle", eco: "Set back", sensor: "Readings only" },
    eta: (t, time) => `Heating, ${t} at about ${time}`,
    next: (time, t) => `From ${time}: ${t}`, manual: "No schedule active", override: "Differs from schedule", vent: "Sustained ventilation active",
    modes: { auto: "Automatic", heat: "Manual", cool: "Cooling", off: "Off" }, mode: "Mode", boost: "Boost", eco: "Set back",
    lockedOff: "Bosch does not accept a target temperature while heating is off.", lockedBoost: "Bosch does not accept a target temperature during boost.",
    back: "All rooms", day: "24 h", week: "7 days", range: "Time range", history: "History", noHistory: "No history recorded yet.", loadingHistory: "Loading history …", historyError: "Could not load the history.",
    legendHeat: "Heating active", legendWindow: "Window open", comfort: "Target range",
    air: "Air in the room", airHint: "Rated by Bosch Twinguard", says: "Message",
    moisture: "Moisture and mould", abs: "Water in the air", dew: "Dew point", wall: "Mould limit at the wall",
    wallText: (t) => `If a wall or corner stays colder than ${t}, mould can grow there. Bosch does not measure the wall temperature itself.`, floor: "Floor",
    behaviour: "Heating behaviour", heatShare: "Heating active", valveAvg: "Average valve", warmUp: "Warming up", coolDown: "Cooling down", reached: "Target reached", perHour: "°C/h", noRate: "not enough data",
    airing: "Aired", airingNone: "No airing in this period.", airGood: "Removed a lot of moisture", airOk: "Removed some moisture", airBad: "Hardly any effect on moisture",
    devices: "Devices", settings: "Settings", signal: "Signal", batteryLow: "Battery low",
    comfortTitle: "Comfort at a glance", comfortSub: "Each dot is a room. The green area is comfortable and less prone to mould. Tap a number to read its values.", comfortNone: "At least one room needs a humidity sensor for this (room thermostat or Twinguard).",
    comfortMissing: (r) => `No humidity reading: ${r}`,
    rank: "Where the heating works", rankSub: "Share of time the room called for heat",
    compare: "Rooms compared", compareSub: "A room that cools down much faster than the others loses more heat.", room: "Room", avg: "Average",
    system: "System", circuit: "Heating circuit", dhw: "Hot water", ecoT: "Eco", comfortT: "Comfort",
    dur: (m) => (m < 60 ? `${m} min` : m < 2880 ? `${Math.floor(m / 60)} h${m % 60 && m < 600 ? ` ${m % 60} min` : ""}` : `${Math.round(m / 1440)} days`),
    unassigned: (n) => (n === 1 ? "1 window contact has no room." : `${n} window contacts have no room.`), unassignedHint: "Assigning an area in Home Assistant puts contacts into the right room.",
    failed: "Bosch did not accept the change.",
    n: {
      windowHeat: ["Window open, heating on", (d, v) => `Open for ${d}${v == null ? "" : `, valve at ${v}`}. Close the window or turn the heating off.`],
      windowLong: ["Window open for a long time", (d, t) => `For ${d}. The room is at ${t}. Opening wide but briefly saves heat.`],
      notWarm: ["Not warming up", (a, b) => `${a} instead of ${b}, hardly any change in 2 hours. If the radiator feels cold, check supply temperature, trapped air and balancing.`],
      motor: ["Valve reports a fault", (name, s) => `${name}: ${s}. Check that the thermostat is seated properly and run the adaption again.`],
      humidNow: ["Very humid", (h, w) => `${h}. Airing now helps. Mould can grow on surfaces below ${w}.`],
      humidLong: ["Too humid for a while", (h, w) => `${h} on average over 24 hours. Mould can grow on surfaces below ${w}. Air briefly and more often.`],
      dry: ["Dry air", (h) => `${h}. This can irritate eyes and airways.`],
      floor: ["Floor colder than the mould limit", (f, w) => `The floor is at ${f}; below ${w} is critical.`],
      airMedium: ["Stale air", (p) => `Twinguard reports ${p}. Air the room soon.`],
      airBad: ["Poor air", (p) => `Twinguard reports ${p}. Air the room now.`],
      hotOpen: ["Too warm, valve still open", (a, b, v) => `${a} instead of ${b}, valve at ${v}. The valve may not close properly.`],
      floorWarm: ["Constantly warmer than set", (d) => `${d} above target on average over 24 hours. If the warmth is not from sun or neighbouring rooms, check this room's heating circuit. If many rooms are too warm, a lower supply temperature can save energy.`],
      freeHeat: ["Warmer than set", (a, b) => `${a} instead of ${b}, heating is idle. The warmth comes from sun, appliances or neighbouring rooms.`],
      gap: ["Two readings do not match", (a, b) => `Heating control ${a}, Twinguard ${b}. The thermostat sits near the radiator, the Twinguard up high. “Offset” can correct this.`],
      battery: ["Battery low", (name) => name],
      offline: ["Unreachable", (name) => name],
    },
    form: { title: "Title", view: "Start view", entity: "Show only this room", exclude: "Hide rooms", ignore_contacts: "Ignore contacts (e.g. interior doors)", collapsed: "Folded at first", temp_min: "Target range temperature from", temp_max: "Target range temperature to", humidity_min: "Target range humidity from", humidity_max: "Target range humidity to" },
  },
  nl: {
    title: "Binnenklimaat", rooms: "Kamers", analysis: "Analyse", view: "Weergave", loading: "Kamers laden …",
    none: "Geen klimaatapparaten gevonden", noneText: "Deze kaart heeft de integratie boschshc-hass nodig met minstens één thermostaat of Twinguard.",
    heatingNow: "Verwarmt nu", of: (a, b) => `${a} van ${b}`, roomsWord: (n) => (n === 1 ? "1 kamer" : `${n} kamers`), openWindows: "Deuren en ramen", allClosed: "Alles dicht", open: (n) => `${n} open`,
    mostHumid: "Vochtigste kamer", worstAir: "Lucht volgens Twinguard", good: "Goed", medium: "Matig", bad: "Slecht", unknown: "Onbekend",
    notes: "Dit valt op", moreNotes: (n) => `Nog ${n} tonen`, fewer: "Minder tonen", allFine: "Er valt nu niets op",
    target: "Ingesteld", warmer: "Warmer", colder: "Kouder", humidity: "Vocht", valve: "Ventiel", airQ: "Lucht", actual: "Gemeten", purity: "Luchtzuiverheid", temperature: "Temperatuur",
    above: "Warmer dan ingesteld", below: "Kouder dan ingesteld", onTarget: "Temperatuur bereikt", dev: "Verschil", swing: "Schommeling", rates: "Opwarmen en afkoelen",
    floorInfo: (r) => `Kamers zonder radiatorventiel, bijvoorbeeld met vloerverwarming, tonen geen verwarmingsaandeel. Bosch meldt daar niet betrouwbaar of er wordt verwarmd: ${r}`,
    noHeat: (r) => `In deze periode vroeg geen kamer met radiatorventiel om warmte: ${r}`,
    compareInfo: "Gemiddeld verschil met de ingestelde temperatuur en gebruikelijke schommeling zonder korte uitschieters",
    st: { offline: "Niet bereikbaar", off: "Verwarming uit", window: "Raam open", windowShut: "Raam dicht", door: "Deur open", doorShut: "Deur dicht", boost: "Snel opwarmen", heating: "Verwarmt", cooling: "Koelt", reached: "Temperatuur bereikt", idle: "Verwarming in rust", eco: "Verlaagd", sensor: "Alleen meetwaarden" },
    eta: (t, time) => `Verwarmt, ${t} rond ${time}`,
    next: (time, t) => `Vanaf ${time}: ${t}`, manual: "Geen schema actief", override: "Wijkt af van schema", vent: "Duurzaam ventileren actief",
    modes: { auto: "Automatisch", heat: "Handmatig", cool: "Koelen", off: "Uit" }, mode: "Modus", boost: "Snel opwarmen", eco: "Verlagen",
    lockedOff: "Als de verwarming uit staat, accepteert Bosch geen ingestelde temperatuur.", lockedBoost: "Tijdens snel opwarmen accepteert Bosch geen ingestelde temperatuur.",
    back: "Alle kamers", day: "24 uur", week: "7 dagen", range: "Periode", history: "Verloop", noHistory: "Nog geen verloop opgeslagen.", loadingHistory: "Verloop laden …", historyError: "Het verloop kon niet worden geladen.",
    legendHeat: "Verwarming actief", legendWindow: "Raam open", comfort: "Streefbereik",
    air: "Lucht in de kamer", airHint: "Beoordeeld door Bosch Twinguard", says: "Melding",
    moisture: "Vocht en schimmel", abs: "Water in de lucht", dew: "Dauwpunt", wall: "Schimmelgrens bij de muur",
    wallText: (t) => `Is een muur of hoek langdurig kouder dan ${t}, dan kan daar schimmel groeien. De muurtemperatuur zelf meet Bosch niet.`, floor: "Vloer",
    behaviour: "Verwarmingsgedrag", heatShare: "Verwarming actief", valveAvg: "Gemiddelde ventielstand", warmUp: "Opwarmen", coolDown: "Afkoelen", reached: "Temperatuur bereikt", perHour: "°C/uur", noRate: "te weinig gegevens",
    airing: "Geventileerd", airingNone: "In deze periode is niet geventileerd.", airGood: "Veel vocht afgevoerd", airOk: "Wat vocht afgevoerd", airBad: "Nauwelijks effect op het vocht",
    devices: "Apparaten", settings: "Instellingen", signal: "Signaal", batteryLow: "Batterij bijna leeg",
    comfortTitle: "Comfort in één oogopslag", comfortSub: "Elke stip is een kamer. In het groene gebied is het aangenaam en is de kans op schimmel kleiner. Tik op een nummer om de waarden af te lezen.", comfortNone: "Hiervoor heeft minstens één kamer een vochtsensor nodig (kamerthermostaat of Twinguard).",
    comfortMissing: (r) => `Zonder vochtwaarde: ${r}`,
    rank: "Waar de verwarming werkt", rankSub: "Aandeel van de tijd waarin de kamer om warmte vroeg",
    compare: "Kamers vergeleken", compareSub: "Koelt een kamer veel sneller af dan de andere, dan verliest die meer warmte.", room: "Kamer", avg: "Gemiddeld",
    system: "Installatie", circuit: "Verwarmingsgroep", dhw: "Warm water", ecoT: "Eco", comfortT: "Comfort",
    dur: (m) => (m < 60 ? `${m} min` : m < 2880 ? `${Math.floor(m / 60)} uur${m % 60 && m < 600 ? ` ${m % 60} min` : ""}` : `${Math.round(m / 1440)} dagen`),
    unassigned: (n) => (n === 1 ? "1 raamcontact hoort bij geen kamer." : `${n} raamcontacten horen bij geen kamer.`), unassignedHint: "Met een ruimte in Home Assistant komen contacten bij de juiste kamer.",
    failed: "Bosch heeft de wijziging niet geaccepteerd.",
    n: {
      windowHeat: ["Raam open, verwarming aan", (d, v) => `Al ${d} open${v == null ? "" : `, ventiel op ${v}`}. Sluit het raam of zet de verwarming uit.`],
      windowLong: ["Raam lang open", (d, t) => `Al ${d}. De kamer is nog ${t}. Kort en wijd openzetten bespaart warmte.`],
      notWarm: ["Wordt niet warm", (a, b) => `${a} in plaats van ${b}, al 2 uur nauwelijks verandering. Voelt de radiator koud aan, controleer dan aanvoer, ontluchting en waterzijdige inregeling.`],
      motor: ["Ventiel meldt een fout", (name, s) => `${name}: ${s}. Controleer of de thermostaat goed vastzit en start de aanpassing opnieuw.`],
      humidNow: ["Zeer vochtig", (h, w) => `${h}. Nu ventileren helpt. Op oppervlakken onder ${w} kan schimmel groeien.`],
      humidLong: ["Langdurig te vochtig", (h, w) => `Gemiddeld ${h} in 24 uur. Op oppervlakken onder ${w} kan schimmel groeien. Ventileer vaker kort.`],
      dry: ["Droge lucht", (h) => `${h}. Dat kan ogen en luchtwegen irriteren.`],
      floor: ["Vloer kouder dan de schimmelgrens", (f, w) => `De vloer is ${f}, onder ${w} wordt het kritiek.`],
      airMedium: ["Lucht is muf", (p) => `Twinguard meldt ${p}. Ventileer binnenkort.`],
      airBad: ["Slechte lucht", (p) => `Twinguard meldt ${p}. Ventileer nu.`],
      hotOpen: ["Te warm, ventiel toch open", (a, b, v) => `${a} in plaats van ${b}, ventiel op ${v}. Misschien sluit het ventiel niet goed.`],
      floorWarm: ["Voortdurend warmer dan ingesteld", (d) => `Gemiddeld ${d} te warm in 24 uur. Komt de warmte niet van de zon of kamers ernaast, controleer dan de verwarmingsgroep van deze kamer. Zijn veel kamers te warm, dan kan een lagere aanvoertemperatuur energie besparen.`],
      freeHeat: ["Warmer dan ingesteld", (a, b) => `${a} in plaats van ${b}, de verwarming is in rust. De warmte komt van zon, apparaten of kamers ernaast.`],
      gap: ["Twee meetwaarden kloppen niet met elkaar", (a, b) => `Verwarmingsregeling ${a}, Twinguard ${b}. De thermostaat zit dicht bij de radiator, de Twinguard hangt hoog. Een offset kan dit corrigeren.`],
      battery: ["Batterij bijna leeg", (name) => name], offline: ["Niet bereikbaar", (name) => name],
    },
    form: { title: "Titel", view: "Startweergave", entity: "Alleen deze kamer tonen", exclude: "Kamers verbergen", ignore_contacts: "Contacten negeren (bijv. binnendeuren)", collapsed: "In het begin ingeklapt", temp_min: "Streefbereik temperatuur vanaf", temp_max: "Streefbereik temperatuur tot", humidity_min: "Streefbereik vochtigheid vanaf", humidity_max: "Streefbereik vochtigheid tot" },
  },
  fr: {
    title: "Climat intérieur", rooms: "Pièces", analysis: "Analyse", view: "Vue", loading: "Chargement des pièces …",
    none: "Aucun appareil de climat trouvé", noneText: "Cette carte nécessite l’intégration boschshc-hass avec au moins un thermostat ou un Twinguard.",
    heatingNow: "En chauffe", of: (a, b) => `${a} sur ${b}`, roomsWord: (n) => (n === 1 ? "1 pièce" : `${n} pièces`), openWindows: "Portes et fenêtres", allClosed: "Tout est fermé", open: (n) => (n === 1 ? "1 ouverte" : `${n} ouvertes`),
    mostHumid: "Pièce la plus humide", worstAir: "Air selon Twinguard", good: "Bon", medium: "Moyen", bad: "Mauvais", unknown: "Inconnu",
    notes: "À remarquer", moreNotes: (n) => `Afficher ${n} de plus`, fewer: "Afficher moins", allFine: "Rien à signaler pour le moment",
    target: "Consigne", warmer: "Plus chaud", colder: "Plus froid", humidity: "Humidité", valve: "Vanne", airQ: "Air", actual: "Mesurée", purity: "Pureté de l’air", temperature: "Température",
    above: "Au-dessus de la consigne", below: "En dessous de la consigne", onTarget: "Température atteinte", dev: "Écart", swing: "Variation", rates: "Montée et baisse en température",
    floorInfo: (r) => `Les pièces sans vanne de radiateur, par exemple avec chauffage au sol, n’affichent pas de part de chauffe. Bosch n’y signale pas de façon fiable si le chauffage fonctionne : ${r}`,
    noHeat: (r) => `Aucune pièce avec vanne de radiateur n’a demandé de chaleur sur cette période : ${r}`,
    compareInfo: "Écart moyen à la consigne et variation habituelle, sans les pics brefs",
    st: { offline: "Injoignable", off: "Chauffage arrêté", window: "Fenêtre ouverte", windowShut: "Fenêtre fermée", door: "Porte ouverte", doorShut: "Porte fermée", boost: "Chauffe rapide", heating: "Chauffe", cooling: "Refroidit", reached: "Température atteinte", idle: "Chauffage au repos", eco: "Réduit", sensor: "Mesures seulement" },
    eta: (t, time) => `Chauffe, ${t} vers ${time}`,
    next: (time, t) => `Dès ${time} : ${t}`, manual: "Aucun programme actif", override: "Diffère du programme", vent: "Aération durable active",
    modes: { auto: "Automatique", heat: "Manuel", cool: "Refroidir", off: "Arrêt" }, mode: "Mode", boost: "Chauffe rapide", eco: "Réduire",
    lockedOff: "Lorsque le chauffage est arrêté, Bosch n’accepte pas de consigne.", lockedBoost: "Pendant la chauffe rapide, Bosch n’accepte pas de consigne.",
    back: "Toutes les pièces", day: "24 h", week: "7 jours", range: "Période", history: "Historique", noHistory: "Aucun historique enregistré.", loadingHistory: "Chargement de l’historique …", historyError: "Impossible de charger l’historique.",
    legendHeat: "Chauffage actif", legendWindow: "Fenêtre ouverte", comfort: "Plage cible",
    air: "Air de la pièce", airHint: "Évalué par Bosch Twinguard", says: "Message",
    moisture: "Humidité et moisissures", abs: "Eau dans l’air", dew: "Point de rosée", wall: "Seuil de moisissure au mur",
    wallText: (t) => `Si un mur ou un angle reste plus froid que ${t}, des moisissures peuvent s’y développer. Bosch ne mesure pas la température du mur.`, floor: "Sol",
    behaviour: "Comportement du chauffage", heatShare: "Chauffage actif", valveAvg: "Ouverture moyenne de la vanne", warmUp: "Montée", coolDown: "Baisse", reached: "Consigne atteinte", perHour: "°C/h", noRate: "trop peu de données",
    airing: "Aérations", airingNone: "Aucune aération sur cette période.", airGood: "Beaucoup d’humidité évacuée", airOk: "Un peu d’humidité évacuée", airBad: "Presque aucun effet sur l’humidité",
    devices: "Appareils", settings: "Réglages", signal: "Signal", batteryLow: "Pile faible",
    comfortTitle: "Le confort en un coup d’œil", comfortSub: "Chaque point est une pièce. La zone verte est agréable et le risque de moisissure y est plus faible. Touchez un numéro pour lire les valeurs.", comfortNone: "Il faut au moins une pièce avec un capteur d’humidité (thermostat d’ambiance ou Twinguard).",
    comfortMissing: (r) => `Sans mesure d’humidité : ${r}`,
    rank: "Où le chauffage travaille", rankSub: "Part du temps pendant laquelle la pièce a demandé de la chaleur",
    compare: "Comparaison des pièces", compareSub: "Une pièce qui refroidit nettement plus vite que les autres perd plus de chaleur.", room: "Pièce", avg: "Moyenne",
    system: "Installation", circuit: "Circuit de chauffage", dhw: "Eau chaude", ecoT: "Éco", comfortT: "Confort",
    dur: (m) => (m < 60 ? `${m} min` : m < 2880 ? `${Math.floor(m / 60)} h${m % 60 && m < 600 ? ` ${m % 60} min` : ""}` : `${Math.round(m / 1440)} jours`),
    unassigned: (n) => (n === 1 ? "1 contact de fenêtre n’est associé à aucune pièce." : `${n} contacts de fenêtre ne sont associés à aucune pièce.`), unassignedHint: "Attribuer une pièce dans Home Assistant place les contacts au bon endroit.",
    failed: "Bosch n’a pas accepté la modification.",
    n: {
      windowHeat: ["Fenêtre ouverte, chauffage actif", (d, v) => `Ouverte depuis ${d}${v == null ? "" : `, vanne à ${v}`}. Fermez la fenêtre ou arrêtez le chauffage.`],
      windowLong: ["Fenêtre ouverte depuis longtemps", (d, t) => `Depuis ${d}. La pièce est à ${t}. Ouvrir en grand mais brièvement économise de la chaleur.`],
      notWarm: ["Ne se réchauffe pas", (a, b) => `${a} au lieu de ${b}, presque aucun changement en 2 heures. Si le radiateur est froid, vérifiez le départ, la purge et l’équilibrage hydraulique.`],
      motor: ["La vanne signale un défaut", (name, s) => `${name} : ${s}. Vérifiez la fixation du thermostat et relancez l’adaptation.`],
      humidNow: ["Très humide", (h, w) => `${h}. Aérer maintenant aide. Des moisissures peuvent se développer sur les surfaces sous ${w}.`],
      humidLong: ["Trop humide en permanence", (h, w) => `${h} en moyenne sur 24 heures. Des moisissures peuvent se développer sur les surfaces sous ${w}. Aérez brièvement et plus souvent.`],
      dry: ["Air sec", (h) => `${h}. Cela peut irriter les yeux et les voies respiratoires.`],
      floor: ["Sol plus froid que le seuil de moisissure", (f, w) => `Le sol est à ${f}, le seuil critique est ${w}.`],
      airMedium: ["Air vicié", (p) => `Twinguard indique ${p}. Aérez prochainement.`],
      airBad: ["Mauvais air", (p) => `Twinguard indique ${p}. Aérez maintenant.`],
      hotOpen: ["Trop chaud, vanne encore ouverte", (a, b, v) => `${a} au lieu de ${b}, vanne à ${v}. La vanne ferme peut-être mal.`],
      floorWarm: ["Toujours au-dessus de la consigne", (d) => `${d} de trop en moyenne sur 24 heures. Si la chaleur ne vient ni du soleil ni des pièces voisines, vérifiez le circuit de cette pièce. Si beaucoup de pièces sont trop chaudes, une température de départ plus basse peut économiser de l’énergie.`],
      freeHeat: ["Au-dessus de la consigne", (a, b) => `${a} au lieu de ${b}, le chauffage est au repos. La chaleur vient du soleil, d’appareils ou des pièces voisines.`],
      gap: ["Deux mesures ne concordent pas", (a, b) => `Régulation ${a}, Twinguard ${b}. Le thermostat est près du radiateur, le Twinguard en hauteur. Un décalage (offset) peut corriger cela.`],
      battery: ["Pile faible", (name) => name], offline: ["Injoignable", (name) => name],
    },
    form: { title: "Titre", view: "Vue de départ", entity: "Afficher uniquement cette pièce", exclude: "Masquer des pièces", ignore_contacts: "Ignorer des contacts (p. ex. portes intérieures)", collapsed: "Repliées au départ", temp_min: "Plage cible, température min.", temp_max: "Plage cible, température max.", humidity_min: "Plage cible, humidité min.", humidity_max: "Plage cible, humidité max." },
  },
  it: {
    title: "Clima ambiente", rooms: "Stanze", analysis: "Analisi", view: "Vista", loading: "Caricamento delle stanze …",
    none: "Nessun dispositivo clima trovato", noneText: "Questa scheda richiede l’integrazione boschshc-hass con almeno un termostato o un Twinguard.",
    heatingNow: "Riscalda ora", of: (a, b) => `${a} su ${b}`, roomsWord: (n) => (n === 1 ? "1 stanza" : `${n} stanze`), openWindows: "Porte e finestre", allClosed: "Tutto chiuso", open: (n) => (n === 1 ? "1 aperta" : `${n} aperte`),
    mostHumid: "Stanza più umida", worstAir: "Aria secondo Twinguard", good: "Buona", medium: "Discreta", bad: "Scarsa", unknown: "Sconosciuta",
    notes: "Da notare", moreNotes: (n) => `Mostra altri ${n}`, fewer: "Mostra meno", allFine: "Al momento niente da segnalare",
    target: "Impostata", warmer: "Più caldo", colder: "Più freddo", humidity: "Umidità", valve: "Valvola", airQ: "Aria", actual: "Misurata", purity: "Purezza dell’aria", temperature: "Temperatura",
    above: "Più caldo dell’impostato", below: "Più freddo dell’impostato", onTarget: "Temperatura raggiunta", dev: "Scarto", swing: "Variazione", rates: "Riscaldamento e raffreddamento",
    floorInfo: (r) => `Le stanze senza valvola del radiatore, ad esempio con riscaldamento a pavimento, non mostrano la quota di riscaldamento. Lì Bosch non segnala in modo affidabile se si sta riscaldando: ${r}`,
    noHeat: (r) => `In questo periodo nessuna stanza con valvola del radiatore ha richiesto calore: ${r}`,
    compareInfo: "Scarto medio dalla temperatura impostata e variazione abituale, senza picchi brevi",
    st: { offline: "Non raggiungibile", off: "Riscaldamento spento", window: "Finestra aperta", windowShut: "Finestra chiusa", door: "Porta aperta", doorShut: "Porta chiusa", boost: "Riscaldamento rapido", heating: "Riscalda", cooling: "Raffredda", reached: "Temperatura raggiunta", idle: "Riscaldamento a riposo", eco: "Ridotto", sensor: "Solo misure" },
    eta: (t, time) => `Riscalda, ${t} verso le ${time}`,
    next: (time, t) => `Dalle ${time}: ${t}`, manual: "Nessun programma attivo", override: "Diverso dal programma", vent: "Aerazione sostenibile attiva",
    modes: { auto: "Automatico", heat: "Manuale", cool: "Raffredda", off: "Spento" }, mode: "Modalità", boost: "Riscaldamento rapido", eco: "Riduci",
    lockedOff: "Con il riscaldamento spento Bosch non accetta una temperatura impostata.", lockedBoost: "Durante il riscaldamento rapido Bosch non accetta una temperatura impostata.",
    back: "Tutte le stanze", day: "24 ore", week: "7 giorni", range: "Periodo", history: "Andamento", noHistory: "Nessun andamento registrato.", loadingHistory: "Caricamento dell’andamento …", historyError: "Impossibile caricare l’andamento.",
    legendHeat: "Riscaldamento attivo", legendWindow: "Finestra aperta", comfort: "Intervallo ideale",
    air: "Aria nella stanza", airHint: "Valutazione di Bosch Twinguard", says: "Messaggio",
    moisture: "Umidità e muffa", abs: "Acqua nell’aria", dew: "Punto di rugiada", wall: "Limite di muffa sulla parete",
    wallText: (t) => `Se una parete o un angolo resta più freddo di ${t}, può formarsi muffa. Bosch non misura la temperatura della parete.`, floor: "Pavimento",
    behaviour: "Comportamento del riscaldamento", heatShare: "Riscaldamento attivo", valveAvg: "Apertura media della valvola", warmUp: "Salita", coolDown: "Discesa", reached: "Temperatura raggiunta", perHour: "°C/h", noRate: "dati insufficienti",
    airing: "Ricambi d’aria", airingNone: "Nessun ricambio d’aria in questo periodo.", airGood: "Ha tolto molta umidità", airOk: "Ha tolto un po’ di umidità", airBad: "Quasi nessun effetto sull’umidità",
    devices: "Dispositivi", settings: "Impostazioni", signal: "Segnale", batteryLow: "Batteria scarica",
    comfortTitle: "Il comfort a colpo d’occhio", comfortSub: "Ogni punto è una stanza. Nell’area verde si sta bene e il rischio di muffa è minore. Tocca un numero per leggere i valori.", comfortNone: "Serve almeno una stanza con un sensore di umidità (termostato ambiente o Twinguard).",
    comfortMissing: (r) => `Senza valore di umidità: ${r}`,
    rank: "Dove lavora il riscaldamento", rankSub: "Quota di tempo in cui la stanza ha richiesto calore",
    compare: "Stanze a confronto", compareSub: "Una stanza che si raffredda molto più in fretta delle altre perde più calore.", room: "Stanza", avg: "Media",
    system: "Impianto", circuit: "Circuito di riscaldamento", dhw: "Acqua calda", ecoT: "Eco", comfortT: "Comfort",
    dur: (m) => (m < 60 ? `${m} min` : m < 2880 ? `${Math.floor(m / 60)} h${m % 60 && m < 600 ? ` ${m % 60} min` : ""}` : `${Math.round(m / 1440)} giorni`),
    unassigned: (n) => (n === 1 ? "1 contatto finestra non è associato a nessuna stanza." : `${n} contatti finestra non sono associati a nessuna stanza.`), unassignedHint: "Assegnando un’area in Home Assistant i contatti finiscono nella stanza giusta.",
    failed: "Bosch non ha accettato la modifica.",
    n: {
      windowHeat: ["Finestra aperta, riscaldamento acceso", (d, v) => `Aperta da ${d}${v == null ? "" : `, valvola al ${v}`}. Chiudi la finestra o spegni il riscaldamento.`],
      windowLong: ["Finestra aperta da molto", (d, t) => `Da ${d}. La stanza è a ${t}. Aprire del tutto ma per poco fa risparmiare calore.`],
      notWarm: ["Non si riscalda", (a, b) => `${a} invece di ${b}, quasi nessun cambiamento in 2 ore. Se il radiatore è freddo, controlla mandata, sfiato e bilanciamento idraulico.`],
      motor: ["La valvola segnala un errore", (name, s) => `${name}: ${s}. Controlla che il termostato sia montato bene e riavvia l’adattamento.`],
      humidNow: ["Molto umido", (h, w) => `${h}. Arieggiare ora aiuta. Sulle superfici sotto ${w} può formarsi muffa.`],
      humidLong: ["Costantemente troppo umido", (h, w) => `In media ${h} in 24 ore. Sulle superfici sotto ${w} può formarsi muffa. Arieggia spesso e per poco.`],
      dry: ["Aria secca", (h) => `${h}. Può irritare occhi e vie respiratorie.`],
      floor: ["Pavimento più freddo del limite di muffa", (f, w) => `Il pavimento è a ${f}, sotto ${w} diventa critico.`],
      airMedium: ["Aria viziata", (p) => `Twinguard segnala ${p}. Arieggia a breve.`],
      airBad: ["Aria di cattiva qualità", (p) => `Twinguard segnala ${p}. Arieggia ora.`],
      hotOpen: ["Troppo caldo, valvola ancora aperta", (a, b, v) => `${a} invece di ${b}, valvola al ${v}. Forse la valvola non chiude bene.`],
      floorWarm: ["Sempre più caldo dell’impostato", (d) => `In media ${d} in più in 24 ore. Se il calore non viene dal sole o dalle stanze vicine, controlla il circuito di questa stanza. Se molte stanze sono troppo calde, una temperatura di mandata più bassa può far risparmiare energia.`],
      freeHeat: ["Più caldo dell’impostato", (a, b) => `${a} invece di ${b}, il riscaldamento è a riposo. Il calore viene dal sole, da apparecchi o dalle stanze vicine.`],
      gap: ["Due misure non coincidono", (a, b) => `Regolazione ${a}, Twinguard ${b}. Il termostato è vicino al radiatore, il Twinguard in alto. Un offset può correggere la differenza.`],
      battery: ["Batteria scarica", (name) => name], offline: ["Non raggiungibile", (name) => name],
    },
    form: { title: "Titolo", view: "Vista iniziale", entity: "Mostra solo questa stanza", exclude: "Nascondi stanze", ignore_contacts: "Ignora contatti (ad es. porte interne)", collapsed: "Chiuse all’inizio", temp_min: "Intervallo ideale, temperatura da", temp_max: "Intervallo ideale, temperatura a", humidity_min: "Intervallo ideale, umidità da", humidity_max: "Intervallo ideale, umidità a" },
  },
  es: {
    title: "Clima interior", rooms: "Habitaciones", analysis: "Análisis", view: "Vista", loading: "Cargando habitaciones …",
    none: "No se encontraron dispositivos de clima", noneText: "Esta tarjeta necesita la integración boschshc-hass con al menos un termostato o un Twinguard.",
    heatingNow: "Calentando ahora", of: (a, b) => `${a} de ${b}`, roomsWord: (n) => (n === 1 ? "1 habitación" : `${n} habitaciones`), openWindows: "Puertas y ventanas", allClosed: "Todo cerrado", open: (n) => (n === 1 ? "1 abierta" : `${n} abiertas`),
    mostHumid: "La más húmeda", worstAir: "Aire según Twinguard", good: "Bueno", medium: "Regular", bad: "Malo", unknown: "Desconocido",
    notes: "Llama la atención", moreNotes: (n) => `Mostrar ${n} más`, fewer: "Mostrar menos", allFine: "Ahora mismo no destaca nada",
    target: "Ajustada", warmer: "Más calor", colder: "Más frío", humidity: "Humedad", valve: "Válvula", airQ: "Aire", actual: "Medida", purity: "Pureza del aire", temperature: "Temperatura",
    above: "Más cálida de lo ajustado", below: "Más fría de lo ajustado", onTarget: "Temperatura alcanzada", dev: "Diferencia", swing: "Variación", rates: "Calentamiento y enfriamiento",
    floorInfo: (r) => `Las habitaciones sin válvula de radiador, por ejemplo con suelo radiante, no muestran tiempo de calefacción. Allí Bosch no informa de forma fiable si se está calentando: ${r}`,
    noHeat: (r) => `En este periodo ninguna habitación con válvula de radiador pidió calor: ${r}`,
    compareInfo: "Diferencia media con la temperatura ajustada y variación habitual, sin picos breves",
    st: { offline: "Sin conexión", off: "Calefacción apagada", window: "Ventana abierta", windowShut: "Ventana cerrada", door: "Puerta abierta", doorShut: "Puerta cerrada", boost: "Calentamiento rápido", heating: "Calentando", cooling: "Enfriando", reached: "Temperatura alcanzada", idle: "Calefacción en reposo", eco: "Reducida", sensor: "Solo mediciones" },
    eta: (t, time) => `Calentando, ${t} hacia las ${time}`,
    next: (time, t) => `Desde las ${time}: ${t}`, manual: "Sin programa activo", override: "Difiere del programa", vent: "Ventilación sostenible activa",
    modes: { auto: "Automático", heat: "Manual", cool: "Enfriar", off: "Apagado" }, mode: "Modo", boost: "Calentar rápido", eco: "Reducir",
    lockedOff: "Con la calefacción apagada, Bosch no acepta una temperatura ajustada.", lockedBoost: "Durante el calentamiento rápido, Bosch no acepta una temperatura ajustada.",
    back: "Todas las habitaciones", day: "24 h", week: "7 días", range: "Periodo", history: "Historial", noHistory: "Todavía no hay historial.", loadingHistory: "Cargando historial …", historyError: "No se pudo cargar el historial.",
    legendHeat: "Calefacción activa", legendWindow: "Ventana abierta", comfort: "Rango ideal",
    air: "Aire de la habitación", airHint: "Valorado por Bosch Twinguard", says: "Mensaje",
    moisture: "Humedad y moho", abs: "Agua en el aire", dew: "Punto de rocío", wall: "Límite de moho en la pared",
    wallText: (t) => `Si una pared o esquina está siempre por debajo de ${t}, puede aparecer moho. Bosch no mide la temperatura de la pared.`, floor: "Suelo",
    behaviour: "Comportamiento de la calefacción", heatShare: "Calefacción activa", valveAvg: "Apertura media de la válvula", warmUp: "Calentar", coolDown: "Enfriar", reached: "Temperatura alcanzada", perHour: "°C/h", noRate: "faltan datos",
    airing: "Ventilaciones", airingNone: "No se ventiló en este periodo.", airGood: "Eliminó mucha humedad", airOk: "Eliminó algo de humedad", airBad: "Apenas afectó a la humedad",
    devices: "Dispositivos", settings: "Ajustes", signal: "Señal", batteryLow: "Batería baja",
    comfortTitle: "El confort de un vistazo", comfortSub: "Cada punto es una habitación. La zona verde es agradable y tiene menos riesgo de moho. Toca un número para leer los valores.", comfortNone: "Hace falta al menos una habitación con sensor de humedad (termostato de ambiente o Twinguard).",
    comfortMissing: (r) => `Sin valor de humedad: ${r}`,
    rank: "Dónde trabaja la calefacción", rankSub: "Parte del tiempo en que la habitación pidió calor",
    compare: "Comparación de habitaciones", compareSub: "Una habitación que se enfría mucho más rápido que las demás pierde más calor.", room: "Habitación", avg: "Media",
    system: "Instalación", circuit: "Circuito de calefacción", dhw: "Agua caliente", ecoT: "Eco", comfortT: "Confort",
    dur: (m) => (m < 60 ? `${m} min` : m < 2880 ? `${Math.floor(m / 60)} h${m % 60 && m < 600 ? ` ${m % 60} min` : ""}` : `${Math.round(m / 1440)} días`),
    unassigned: (n) => (n === 1 ? "1 contacto de ventana no tiene habitación." : `${n} contactos de ventana no tienen habitación.`), unassignedHint: "Al asignar un área en Home Assistant, los contactos aparecen en la habitación correcta.",
    failed: "Bosch no aceptó el cambio.",
    n: {
      windowHeat: ["Ventana abierta, calefacción encendida", (d, v) => `Abierta desde hace ${d}${v == null ? "" : `, válvula al ${v}`}. Cierra la ventana o apaga la calefacción.`],
      windowLong: ["Ventana abierta mucho tiempo", (d, t) => `Desde hace ${d}. La habitación está a ${t}. Abrir del todo y poco tiempo ahorra calor.`],
      notWarm: ["No se calienta", (a, b) => `${a} en lugar de ${b}, casi sin cambios en 2 horas. Si el radiador está frío, revisa la impulsión, el purgado y el equilibrado hidráulico.`],
      motor: ["La válvula informa de un fallo", (name, s) => `${name}: ${s}. Comprueba que el termostato esté bien colocado y repite la adaptación.`],
      humidNow: ["Muy húmeda", (h, w) => `${h}. Ventilar ahora ayuda. En superficies por debajo de ${w} puede aparecer moho.`],
      humidLong: ["Demasiado húmeda de forma continua", (h, w) => `Media de ${h} en 24 horas. En superficies por debajo de ${w} puede aparecer moho. Ventila poco tiempo y más a menudo.`],
      dry: ["Aire seco", (h) => `${h}. Puede irritar los ojos y las vías respiratorias.`],
      floor: ["Suelo más frío que el límite de moho", (f, w) => `El suelo está a ${f}; por debajo de ${w} es crítico.`],
      airMedium: ["Aire cargado", (p) => `Twinguard indica ${p}. Ventila pronto.`],
      airBad: ["Mal aire", (p) => `Twinguard indica ${p}. Ventila ahora.`],
      hotOpen: ["Demasiado calor, válvula aún abierta", (a, b, v) => `${a} en lugar de ${b}, válvula al ${v}. Quizá la válvula no cierre bien.`],
      floorWarm: ["Siempre más cálida de lo ajustado", (d) => `${d} de más de media en 24 horas. Si el calor no viene del sol ni de las habitaciones contiguas, revisa el circuito de esta habitación. Si muchas habitaciones están demasiado cálidas, bajar la temperatura de impulsión puede ahorrar energía.`],
      freeHeat: ["Más cálida de lo ajustado", (a, b) => `${a} en lugar de ${b}, la calefacción está en reposo. El calor viene del sol, de aparatos o de habitaciones contiguas.`],
      gap: ["Dos mediciones no coinciden", (a, b) => `Regulación ${a}, Twinguard ${b}. El termostato está cerca del radiador y el Twinguard, arriba. Un offset puede corregirlo.`],
      battery: ["Batería baja", (name) => name], offline: ["Sin conexión", (name) => name],
    },
    form: { title: "Título", view: "Vista inicial", entity: "Mostrar solo esta habitación", exclude: "Ocultar habitaciones", ignore_contacts: "Ignorar contactos (p. ej. puertas interiores)", collapsed: "Plegadas al principio", temp_min: "Rango ideal, temperatura desde", temp_max: "Rango ideal, temperatura hasta", humidity_min: "Rango ideal, humedad desde", humidity_max: "Rango ideal, humedad hasta" },
  },
  pl: {
    title: "Klimat w domu", rooms: "Pokoje", analysis: "Analiza", view: "Widok", loading: "Wczytywanie pokoi …",
    none: "Nie znaleziono urządzeń klimatu", noneText: "Ta karta wymaga integracji boschshc-hass i co najmniej jednego termostatu lub Twinguarda.",
    heatingNow: "Teraz grzeje", of: (a, b) => `${a} z ${b}`, roomsWord: (n) => (n === 1 ? "1 pokoju" : `${n} pokoi`), openWindows: "Drzwi i okna", allClosed: "Wszystko zamknięte", open: (n) => `Otwarte: ${n}`,
    mostHumid: "Najwilgotniejszy pokój", worstAir: "Powietrze wg Twinguarda", good: "Dobre", medium: "Średnie", bad: "Złe", unknown: "Nieznane",
    notes: "Warto sprawdzić", moreNotes: (n) => `Pokaż więcej (${n})`, fewer: "Pokaż mniej", allFine: "Teraz nic nie wymaga uwagi",
    target: "Zadana", warmer: "Cieplej", colder: "Chłodniej", humidity: "Wilgotność", valve: "Zawór", airQ: "Powietrze", actual: "Zmierzona", purity: "Czystość powietrza", temperature: "Temperatura",
    above: "Cieplej niż ustawiono", below: "Chłodniej niż ustawiono", onTarget: "Temperatura osiągnięta", dev: "Różnica", swing: "Wahania", rates: "Nagrzewanie i stygnięcie",
    floorInfo: (r) => `Pokoje bez zaworu grzejnikowego, na przykład z ogrzewaniem podłogowym, nie pokazują czasu grzania. Bosch nie zgłasza tam wiarygodnie, czy ogrzewanie działa: ${r}`,
    noHeat: (r) => `W tym okresie żaden pokój z zaworem grzejnikowym nie potrzebował ciepła: ${r}`,
    compareInfo: "Średnia różnica od temperatury zadanej i typowe wahania bez krótkich skoków",
    st: { offline: "Nieosiągalny", off: "Ogrzewanie wyłączone", window: "Okno otwarte", windowShut: "Okno zamknięte", door: "Drzwi otwarte", doorShut: "Drzwi zamknięte", boost: "Szybkie grzanie", heating: "Grzeje", cooling: "Chłodzi", reached: "Temperatura osiągnięta", idle: "Ogrzewanie w spoczynku", eco: "Obniżona", sensor: "Tylko pomiary" },
    eta: (t, time) => `Grzeje, ${t} około ${time}`,
    next: (time, t) => `Od ${time}: ${t}`, manual: "Brak aktywnego harmonogramu", override: "Inaczej niż w harmonogramie", vent: "Zrównoważone wietrzenie aktywne",
    modes: { auto: "Automatycznie", heat: "Ręcznie", cool: "Chłodzenie", off: "Wył." }, mode: "Tryb", boost: "Szybkie grzanie", eco: "Obniż",
    lockedOff: "Przy wyłączonym ogrzewaniu Bosch nie przyjmuje temperatury zadanej.", lockedBoost: "Podczas szybkiego grzania Bosch nie przyjmuje temperatury zadanej.",
    back: "Wszystkie pokoje", day: "24 godz.", week: "7 dni", range: "Okres", history: "Przebieg", noHistory: "Brak zapisanego przebiegu.", loadingHistory: "Wczytywanie przebiegu …", historyError: "Nie udało się wczytać przebiegu.",
    legendHeat: "Ogrzewanie działa", legendWindow: "Okno otwarte", comfort: "Zakres docelowy",
    air: "Powietrze w pokoju", airHint: "Ocena Bosch Twinguard", says: "Komunikat",
    moisture: "Wilgoć i pleśń", abs: "Woda w powietrzu", dew: "Punkt rosy", wall: "Granica pleśni na ścianie",
    wallText: (t) => `Jeśli ściana lub narożnik jest stale chłodniejszy niż ${t}, może tam rosnąć pleśń. Bosch nie mierzy temperatury ściany.`, floor: "Podłoga",
    behaviour: "Praca ogrzewania", heatShare: "Ogrzewanie działa", valveAvg: "Średnie otwarcie zaworu", warmUp: "Nagrzewanie", coolDown: "Stygnięcie", reached: "Temperatura osiągnięta", perHour: "°C/godz.", noRate: "za mało danych",
    airing: "Wietrzenie", airingNone: "W tym okresie nie wietrzono.", airGood: "Usunięto dużo wilgoci", airOk: "Usunięto trochę wilgoci", airBad: "Prawie bez wpływu na wilgoć",
    devices: "Urządzenia", settings: "Ustawienia", signal: "Sygnał", batteryLow: "Słaba bateria",
    comfortTitle: "Komfort na pierwszy rzut oka", comfortSub: "Każdy punkt to pokój. W zielonym obszarze jest przyjemnie, a ryzyko pleśni jest mniejsze. Dotknij numeru, aby odczytać wartości.", comfortNone: "Potrzebny jest co najmniej jeden pokój z czujnikiem wilgotności (termostat pokojowy lub Twinguard).",
    comfortMissing: (r) => `Bez pomiaru wilgotności: ${r}`,
    rank: "Gdzie pracuje ogrzewanie", rankSub: "Część czasu, w której pokój potrzebował ciepła",
    compare: "Porównanie pokoi", compareSub: "Pokój, który stygnie wyraźnie szybciej niż inne, traci więcej ciepła.", room: "Pokój", avg: "Średnia",
    system: "Instalacja", circuit: "Obieg grzewczy", dhw: "Ciepła woda", ecoT: "Eko", comfortT: "Komfort",
    dur: (m) => (m < 60 ? `${m} min` : m < 2880 ? `${Math.floor(m / 60)} godz.${m % 60 && m < 600 ? ` ${m % 60} min` : ""}` : `${Math.round(m / 1440)} dni`),
    unassigned: (n) => `Kontakty okienne bez pokoju: ${n}.`, unassignedHint: "Przypisanie obszaru w Home Assistant umieści je we właściwym pokoju.",
    failed: "Bosch nie przyjął zmiany.",
    n: {
      windowHeat: ["Okno otwarte, ogrzewanie działa", (d, v) => `Otwarte od ${d}${v == null ? "" : `, zawór na ${v}`}. Zamknij okno lub wyłącz ogrzewanie.`],
      windowLong: ["Okno długo otwarte", (d, t) => `Od ${d}. W pokoju jest ${t}. Krótkie, szerokie otwarcie oszczędza ciepło.`],
      notWarm: ["Nie nagrzewa się", (a, b) => `${a} zamiast ${b}, od 2 godzin prawie bez zmian. Jeśli grzejnik jest zimny, sprawdź zasilanie, odpowietrzenie i równoważenie hydrauliczne.`],
      motor: ["Zawór zgłasza błąd", (name, s) => `${name}: ${s}. Sprawdź mocowanie termostatu i uruchom adaptację ponownie.`],
      humidNow: ["Bardzo wilgotno", (h, w) => `${h}. Wietrzenie teraz pomoże. Na powierzchniach poniżej ${w} może rosnąć pleśń.`],
      humidLong: ["Stale zbyt wilgotno", (h, w) => `Średnio ${h} w ciągu 24 godzin. Na powierzchniach poniżej ${w} może rosnąć pleśń. Wietrz krótko i częściej.`],
      dry: ["Suche powietrze", (h) => `${h}. Może podrażniać oczy i drogi oddechowe.`],
      floor: ["Podłoga chłodniejsza niż granica pleśni", (f, w) => `Podłoga ma ${f}, poniżej ${w} robi się krytycznie.`],
      airMedium: ["Nieświeże powietrze", (p) => `Twinguard wskazuje ${p}. Wkrótce przewietrz.`],
      airBad: ["Złe powietrze", (p) => `Twinguard wskazuje ${p}. Przewietrz teraz.`],
      hotOpen: ["Za ciepło, a zawór otwarty", (a, b, v) => `${a} zamiast ${b}, zawór na ${v}. Być może zawór nie domyka się.`],
      floorWarm: ["Stale cieplej niż ustawiono", (d) => `Średnio o ${d} za ciepło w ciągu 24 godzin. Jeśli ciepło nie pochodzi od słońca ani z sąsiednich pokoi, sprawdź obieg tego pokoju. Jeśli wiele pokoi jest za ciepłych, niższa temperatura zasilania może oszczędzić energię.`],
      freeHeat: ["Cieplej niż ustawiono", (a, b) => `${a} zamiast ${b}, ogrzewanie jest w spoczynku. Ciepło pochodzi od słońca, urządzeń lub z sąsiednich pokoi.`],
      gap: ["Dwa pomiary się nie zgadzają", (a, b) => `Regulator ${a}, Twinguard ${b}. Termostat jest blisko grzejnika, a Twinguard wysoko. Offset może to skorygować.`],
      battery: ["Słaba bateria", (name) => name], offline: ["Nieosiągalny", (name) => name],
    },
    form: { title: "Tytuł", view: "Widok początkowy", entity: "Pokaż tylko ten pokój", exclude: "Ukryj pokoje", ignore_contacts: "Ignoruj kontakty (np. drzwi wewnętrzne)", collapsed: "Początkowo zwinięte", temp_min: "Zakres docelowy, temperatura od", temp_max: "Zakres docelowy, temperatura do", humidity_min: "Zakres docelowy, wilgotność od", humidity_max: "Zakres docelowy, wilgotność do" },
  },
};
export const TEXTS = TEXT;
const textFor = (lang) => TEXT[String(lang || "en").toLowerCase().split(/[-_]/)[0]] || TEXT.en;

/* ---------- helpers ---------- */
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const icon = (name, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[name]}"/></svg>`;
const num = (v) => { if (v == null || v === "" || typeof v === "boolean") return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
const mean = (list) => { const l = list.filter((v) => v != null); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; };
const median = (list) => { const l = [...list].sort((a, b) => a - b), m = l.length >> 1; return l.length ? (l.length % 2 ? l[m] : (l[m - 1] + l[m]) / 2) : null; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const norm = (v) => String(v || "").toLowerCase().trim();
/** Attributes that should be a list. Anything else counts as empty. */
const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
const gone = (s) => !s || s.state === "unavailable" || s.state === "unknown";

/* Magnus formula over water, valid for normal room conditions. */
const vapour = (t) => 6.112 * Math.exp((17.62 * t) / (243.12 + t));
const inverseVapour = (e) => { const x = Math.log(e / 6.112); return (243.12 * x) / (17.62 - x); };
export function moisture(t, rh) {
  if (t == null || rh == null || rh <= 0) return null;
  const e = (vapour(t) * rh) / 100;
  return { abs: (216.7 * e) / (273.15 + t), dew: inverseVapour(e), wall: inverseVapour(e / MOULD_RH) };
}

const nearLine = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - ax - k * dx, py - ay - k * dy); };
const crosses = (ax, ay, bx, by, cx, cy, dx, dy) => { const side = (px, py, qx, qy, rx, ry) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px)); return side(ax, ay, bx, by, cx, cy) * side(ax, ay, bx, by, dx, dy) < 0 && side(cx, cy, dx, dy, ax, ay) * side(cx, cy, dx, dy, bx, by) < 0; };

/* Step series: [[time, value], ...]; a value holds until the next entry. */
const at = (s, t) => { let lo = 0, hi = s.length - 1, r = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (s[m][0] <= t) { r = s[m][1]; lo = m + 1; } else hi = m - 1; } return r; };
const between = (s, a, b) => { const first = at(s, a), out = first == null ? [] : [[a, first]]; for (const p of s) if (p[0] > a && p[0] <= b) out.push(p); return out; };
export function average(s, a, b) {
  const part = between(s, a, b); let sum = 0, time = 0;
  part.forEach(([t, v], i) => { if (v == null) return; const d = (part[i + 1]?.[0] ?? b) - t; sum += v * d; time += d; });
  return time ? sum / time : null;
}
const spans = (s, a, b) => { const out = []; let start = null; for (const [t, v] of between(s, a, b)) { if (v && start == null) start = t; if (!v && start != null) { out.push([start, t]); start = null; } } if (start != null) out.push([start, b]); return out; };
const merge = (list, gap) => { const out = []; for (const [a, b] of [...list].sort((x, y) => x[0] - y[0])) { const last = out.at(-1); if (last && a - last[1] <= gap) last[1] = Math.max(last[1], b); else out.push([a, b]); } return out; };
const combine = (series, fn) => { const times = [...new Set(series.flatMap((s) => s.map((p) => p[0])))].sort((a, b) => a - b); return times.map((t) => [t, fn(series.map((s) => at(s, t)))]); };
function thin(s, a, b, buckets) {
  const part = between(s, a, b); if (part.length <= buckets) return part;
  const width = (b - a) / buckets, out = []; let k = -1, acc = [];
  const flush = () => { if (acc.length) out.push([acc[acc.length >> 1][0], mean(acc.map((p) => p[1]))]); acc = []; };
  for (const p of part) { const n = Math.floor((p[0] - a) / width); if (n !== k) { flush(); k = n; } acc.push(p); }
  flush(); return out;
}

/** Bosch lowers the target to frost protection while a window is open. That is not what the user has set. */
export const wanted = (s) => (s.some((p) => p[1] > 6) ? s.map(([t, v]) => [t, v != null && v <= 6 ? null : v]) : s);
/** Heating behaviour, airing and averages of one room. Everything is derived from recorded Bosch values. */
export function analyse(h, a, b) {
  const { temp, heat, valve, hum, windows } = h, target = wanted(h.target), day = [a, b];
  const airing = merge(windows.flatMap((s) => spans(s, ...day)), 3 * MIN);
  const heating = merge(spans(heat, ...day), 10 * MIN), idle = [];
  let cursor = heat.length ? Math.max(a, heat[0][0]) : b;
  for (const [s, e] of heating) { if (s > cursor) idle.push([cursor, s]); cursor = Math.max(cursor, e); }
  if (cursor < b) idle.push([cursor, b]);
  const up = [], down = [];
  // A warm-up lasts while the room calls for heat and is still clearly below its target.
  const need = temp.length && target.length ? combine([temp, target, heat], ([t, s, on]) => Number(Boolean(on) && t != null && s != null && s - t >= 0.3)) : [];
  for (const [s, stop] of merge(spans(need, ...day), 10 * MIN)) {
    if (airing.some(([x, y]) => x <= s && y > s - HOUR)) continue; // recovery after airing is faster than a real warm-up
    const e = Math.min(stop, ...airing.filter(([x]) => x > s).map(([x]) => x)), part = between(temp, s, e).filter((p) => p[1] != null); if (part.length < 2) continue;
    const start = part[0][1], top = part.reduce((m, p) => (p[1] > m[1] ? p : m)), d = (top[0] - s) / HOUR;
    if (top[1] - start >= 0.5 && d >= 0.3) up.push((top[1] - start) / d);
  }
  // Cooling is measured in stretches of up to 8 hours without heating, leaving out airing and the hour after it.
  for (const [from, to] of idle) {
    const parts = []; let c = from;
    for (const [x, y] of airing) { if (y < c || x > to) continue; if (x > c) parts.push([c, x]); c = Math.max(c, y + HOUR); }
    if (c < to) parts.push([c, to]);
    for (const [x, y] of parts) for (let s = x; s < y; s += 8 * HOUR) {
      const e = Math.min(y, s + 8 * HOUR); if (e - s < 2 * HOUR) continue;
      const part = between(temp, s, e).filter((p) => p[1] != null); if (part.length < 2) continue;
      const top = part.reduce((m, p) => (p[1] >= m[1] ? p : m)), low = part.filter((p) => p[0] > top[0]).reduce((m, p) => (!m || p[1] < m[1] ? p : m), null);
      if (low && top[1] - low[1] >= 0.3 && low[0] - top[0] >= HOUR) down.push((top[1] - low[1]) / ((low[0] - top[0]) / HOUR));
    }
  }
  const ok = temp.length && target.length ? combine([temp, target], ([t, s]) => (t == null || s == null ? null : t >= s - 0.5 ? 1 : 0)) : [];
  const shut = [[a, 1], ...airing.flatMap(([x, y]) => [[x, 0], [y + 15 * MIN, 1]])].sort((x, y) => x[0] - y[0]);
  const diff = temp.length && target.length ? combine([temp, target, shut], ([t, s, calm]) => (t == null || s == null || !calm ? null : t - s)) : [];
  const hourly = []; for (let x = a; x <= b; x += HOUR / 2) { const v = at(temp, x); if (v != null) hourly.push(v); } hourly.sort((x, y) => x - y);
  const values = between(temp, a, b).map((p) => p[1]).filter((v) => v != null);
  const events = airing.filter(([s, e]) => e < b && e - s >= 3 * MIN).map(([s, e]) => {
    const before = moisture(at(temp, s), at(hum, s)), after = moisture(at(temp, e + 5 * MIN), at(hum, e + 5 * MIN));
    const low = between(temp, s, e + 10 * MIN).map((p) => p[1]).filter((v) => v != null);
    return { start: s, end: e, water: before && after ? after.abs - before.abs : null, cooled: low.length ? Math.min(...low) - low[0] : null };
  }).reverse();
  return { dev: average(diff, a, b), swing: hourly.length > 5 ? hourly[Math.floor(hourly.length * 0.95)] - hourly[Math.floor(hourly.length * 0.05)] : null, share: heat.length ? average(heat, a, b) : null, valve: average(valve, a, b), temp: average(temp, a, b), min: values.length ? Math.min(...values) : null, max: values.length ? Math.max(...values) : null,
    hum: average(hum, a, b), reached: average(ok, a, b), up: median(up), down: median(down), airing: events, spans: airing, heating };
}

/* ---------- rooms from the Home Assistant registry ---------- */
export function buildModel(hass, ignored = new Set()) {
  const devices = new Map(), rooms = [], circuits = [], dhw = [], stray = [];
  let summary = null; const ignoredNames = new Set();
  for (const [id, e] of Object.entries(hass.entities || {})) {
    if (e.platform !== DOMAIN || e.hidden || !hass.states[id]) continue;
    const d = hass.devices?.[e.device_id] || {}, key = e.device_id || id;
    if (!devices.has(key)) devices.set(key, { id: key, name: d.name_by_user || d.name || hass.states[id].attributes.friendly_name || id, model: d.model || "", area: d.area_id || null, list: [], r: {} });
    const dev = devices.get(key), tk = e.translation_key, dc = hass.states[id].attributes.device_class, domain = id.split(".")[0], r = dev.r;
    if (ignored.has(id)) ignoredNames.add(dev.name);
    dev.area ||= e.area_id || null; dev.list.push({ id, tk, domain });
    if (domain === "climate") r.climate = id;
    else if (domain === "valve") r.valve = id;
    else if (domain === "binary_sensor") { if (tk) r[tk] = id; else if (dc === "battery") r.battery = id; else if ((dc === "window" || dc === "door") && !ignored.has(id)) r.contact = id; }
    else if (domain === "sensor") { if (tk === "open_windows_doors") summary = id; else if (tk && !["temperature", "humidity"].includes(tk)) r[tk] = id; else if (dc === "temperature") r.temp = id; else if (dc === "humidity") r.hum = id; }
    else if (SETTINGS.has(tk)) { (r.settings ||= []).push(id); if (tk === "offset") r.offset = id; }
  }
  const areaByName = new Map(Object.values(hass.areas || {}).map((a) => [norm(a.name), a.area_id]));
  for (const d of devices.values()) {
    if (d.r.dhw_tank_temperature || d.r.dhw_operation_mode) { dhw.push(d); continue; }
    if (!d.r.climate) continue;
    if (d.model === "HEATING_CIRCUIT" || (d.model !== "ROOM_CLIMATE_CONTROL" && hass.entities[d.r.climate].translation_key !== "room_climate_control" && hass.states[d.r.climate].attributes.current_temperature == null)) { circuits.push(d); continue; }
    rooms.push({ id: d.r.climate, name: d.name, area: d.area || areaByName.get(norm(d.name)) || null, climate: d.r.climate, main: d, devices: [] });
  }
  const byName = (list, name) => list.filter((r) => norm(name).includes(norm(r.name))).sort((a, b) => b.name.length - a.name.length)[0];
  /* If a Bosch room has exactly one radiator thermostat, the integration puts its offset on the room device instead of the
     thermostat. That tells apart two rooms in one area, such as floor heating and a towel radiator in the same bathroom. */
  const valveRoom = (d, same) => {
    const areaName = norm(hass.areas?.[d.area]?.name), hosts = (list) => list.filter((x) => Boolean(x.main?.r.offset) === !d.r.offset);
    const only = (list) => (list.length === 1 ? list[0] : byName(list, d.name));
    if (same.length > 1) { const hit = only(hosts(same)); if (hit) return hit; }
    if (same.length === 1 && !d.r.offset && !same[0].main?.r.offset && areaName) { const hit = only(hosts(rooms.filter((x) => !x.area && norm(x.name).includes(areaName)))); if (hit) return hit; }
    if (same.length === 2 && !same.some((x) => x.main?.r.offset)) { // no offset to go by: a mains thermostat marks the floor heating
      const mains = same.filter((x) => x.devices.some((o) => MAINS.has(o.model))), bare = same.filter((x) => !x.devices.some((o) => o.r.hum || o.r.temp));
      if (mains.length === 1 && bare.length === 1) return bare[0];
    }
    return null;
  };
  const isValve = (d) => Boolean(d.r.valve || d.r.valve_tappet);
  for (const d of [...devices.values()].sort((a, b) => isValve(a) - isValve(b))) {
    const r = d.r, thermo = r.valve || r.valve_tappet || r.hum, twin = r.air_quality || r.purity;
    if (r.climate || !(thermo || twin || r.contact || r.temp)) continue;
    const same = d.area ? rooms.filter((x) => x.area === d.area) : [];
    let room = (isValve(d) && valveRoom(d, same)) || (same.length === 1 ? same[0] : byName(same.length ? same : d.area ? [] : rooms, d.name));
    if (!room && same.length) room = [...same].sort((a, b) => a.name.length - b.name.length)[0]; // shared area without a matching name: the main room
    if (!room) {
      if (r.contact && !thermo) { if (!d.area) stray.push(d); continue; }
      if (!d.area && !thermo && !twin) continue;
      room = { id: `area:${d.area || d.id}`, name: hass.areas?.[d.area]?.name || d.name, area: d.area, climate: null, main: null, devices: [] };
      rooms.push(room);
    }
    room.devices.push(d);
  }
  for (const room of rooms) {
    const pick = (test) => room.devices.filter(test), all = room.devices;
    room.twin = pick((d) => d.r.air_quality || d.r.purity)[0] || null;
    room.valves = pick((d) => d.r.valve || d.r.valve_tappet);
    room.floor = Boolean(room.climate) && !room.valves.length;
    room.contacts = pick((d) => d.r.contact);
    room.wall = all.find((d) => d.r.hum && d !== room.twin && !d.r.valve) || null;
    room.humId = room.wall?.r.hum || room.twin?.r.hum || null;
    room.tempId = room.wall?.r.temp || room.twin?.r.temp || all.find((d) => d.r.temp && !d.r.valve)?.r.temp || room.valves[0]?.r.temp || null;
    room.floorId = all.find((d) => d.r.floor_temperature)?.r.floor_temperature || null;
  }
  const locale = hass.locale?.language || hass.language;
  rooms.sort((a, b) => (a.climate ? 0 : 1) - (b.climate ? 0 : 1) || a.name.localeCompare(b.name, locale));
  return { rooms, circuits, dhw, stray, summary, ignoredNames };
}

const STYLE = `
:host { display:block; --good:#0a7d5f; --medium:#a86400; --bad:#c9302a; --heat:#d9541e; --water:#1f74c4; --airc:#0a7d5f;
  --ink:var(--primary-text-color,#16242b); --muted:var(--secondary-text-color,#5b6a72); --surface:var(--ha-card-background,var(--card-background-color,#fff));
  --accent:var(--primary-color,#0288d1); --line:color-mix(in srgb,var(--ink) 13%,transparent); --tint:color-mix(in srgb,var(--ink) 5%,var(--surface)); }
:host([dark]) { --good:#37d3ab; --medium:#ffc04a; --bad:#ff7169; --heat:#f0743c; --water:#4f9fec; --airc:#22b592; }
* { box-sizing:border-box; }
ha-card { display:block; overflow:clip; color:var(--ink); background:var(--surface); border-radius:var(--ha-card-border-radius,12px); font-family:var(--ha-font-family-body,var(--primary-font-family,system-ui,sans-serif)); font-size:14px; line-height:1.45; container-type:inline-size; }
button { font:inherit; color:inherit; cursor:pointer; } button:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
h2,h3,h4,p { margin:0; } [hidden] { display:none !important; }
.i { flex:none; width:20px; height:20px; fill:currentColor; }
.wrap { padding:20px; }
.head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; }
h2 { font-size:20px; font-weight:600; line-height:1.25; overflow-wrap:anywhere; }
h3 { font-size:16px; font-weight:600; } .sub { color:var(--muted); }
.seg { display:inline-flex; flex-wrap:wrap; padding:3px; border-radius:20px; background:var(--tint); }
.seg button { min-height:36px; padding:0 14px; border:0; border-radius:17px; background:none; }
.seg button[aria-pressed=true] { background:var(--surface); box-shadow:0 1px 3px rgba(0,0,0,.25); font-weight:600; }
.seg button:disabled { opacity:.45; cursor:default; }
.facts { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:16px 20px; margin-top:20px; }
.fact { min-width:0; } .fact span { display:block; font-size:13px; color:var(--muted); } .fact b { display:block; font-size:20px; font-weight:600; line-height:1.3; } .fact small { display:block; font-size:13px; color:var(--muted); overflow-wrap:anywhere; }
section { margin-top:24px; } section.shut { margin-top:4px; } .shut .sechead { margin-bottom:0; } .shut > :not(.sechead),.shut .sect ~ *,.shut .sub { display:none; }
.sect { flex:1 1 220px; min-width:0; } .fold { display:flex; align-items:center; gap:4px; width:100%; min-height:40px; margin-left:-6px; padding:0; border:0; border-radius:10px; background:none; font-weight:600; text-align:left; } @media (hover:hover) { .fold:hover { background:var(--tint); } } .fold .i { color:var(--muted); transition:transform .15s; } .fold[aria-expanded=true] .i { transform:rotate(90deg); } .fold span { min-width:0; overflow-wrap:anywhere; } .fold em { min-width:24px; margin-left:6px; padding:0 7px; border-radius:12px; background:var(--tint); color:var(--muted); font-size:13px; font-style:normal; line-height:24px; text-align:center; } .fold em.s-bad { color:var(--bad); } .fold em.s-warn { color:var(--medium); } section > h3 + .sub { margin-top:2px; } .sechead { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 12px; margin-bottom:10px; }
.notes { margin:10px 0 0; padding:0; list-style:none; border-radius:14px; background:var(--tint); }
.notes li + li { border-top:1px solid var(--line); }
.note { display:flex; gap:12px; width:100%; padding:12px 14px; border:0; border-radius:14px; background:none; text-align:left; }
button.note:hover b { text-decoration:underline; } .note b { display:block; font-weight:600; } .note span { color:var(--muted); }
.note .i { margin-top:1px; } .s-bad { color:var(--bad); } .s-warn { color:var(--medium); } .s-info { color:var(--muted); } .s-ok { color:var(--good); }
.link { min-height:40px; padding:0; border:0; background:none; color:var(--ink); font-weight:600; text-decoration:underline; text-underline-offset:3px; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr)); gap:14px; }
.room { position:relative; display:flex; flex-direction:column; border-radius:16px; background:var(--tint); overflow:hidden; }
.open { display:block; width:100%; padding:14px 16px 0; border:0; background:none; text-align:left; } .open::after { content:""; position:absolute; inset:0; border-radius:16px; } .open:focus-visible { outline:0; } .open:focus-visible::after { outline:2px solid var(--accent); outline-offset:-2px; }
.room:hover { background:color-mix(in srgb,var(--ink) 8%,var(--surface)); }
.rname { display:block; font-size:16px; font-weight:600; line-height:1.3; overflow-wrap:anywhere; }
.rstate { display:flex; align-items:center; gap:6px; min-height:20px; margin-top:2px; font-size:13px; color:var(--muted); } .rstate .i { width:16px; height:16px; } .rstate.heat .i { color:var(--heat); } .rstate.window .i,.rstate.offline .i { color:var(--medium); }
.now { display:flex; align-items:flex-end; justify-content:space-between; gap:10px; padding:10px 16px 0; }
.big { font-size:36px; font-weight:600; line-height:1; letter-spacing:-.02em; font-variant-numeric:tabular-nums; } .big small { font-size:18px; font-weight:500; letter-spacing:0; }
.step { position:relative; z-index:1; display:flex; align-items:center; border-radius:22px; background:var(--surface); box-shadow:0 0 0 1px var(--line); }
.step button { display:grid; place-items:center; width:44px; height:44px; border:0; border-radius:50%; background:none; } .step button:hover:not(:disabled) { background:var(--tint); } .step button:disabled { opacity:.3; cursor:default; }
.step output { min-width:52px; text-align:center; line-height:1.15; font-variant-numeric:tabular-nums; } .step output small { display:block; font-size:11px; color:var(--muted); } .step output b { font-weight:600; font-size:15px; } .step.wait b { opacity:.55; }
.vals { display:flex; flex-wrap:wrap; gap:4px 14px; padding:12px 16px 0; font-size:13px; } .vals span { display:inline-flex; align-items:center; gap:5px; } .vals .i { width:16px; height:16px; color:var(--muted); } .vals .warn .i { color:var(--medium); } .vals .bad .i { color:var(--bad); }
.nexts { padding:4px 16px 0; font-size:13px; color:var(--muted); }
.pad { height:14px; } .spark { height:44px; margin-top:auto; padding-top:10px; } .spark svg { display:block; width:100%; height:34px; }
svg.p { overflow:visible; } svg.p path { fill:none; stroke-linejoin:round; stroke-linecap:round; vector-effect:non-scaling-stroke; }
.l-temp { stroke:var(--heat); stroke-width:2; } .l-target { stroke:var(--ink); stroke-width:1.5; stroke-dasharray:5 4; opacity:.65; } .l-hum { stroke:var(--water); stroke-width:2; } .l-valve { stroke:var(--heat); stroke-width:2; } .l-pur { stroke:var(--airc); stroke-width:2; }
.b-heat { fill:var(--heat); opacity:.13; } .b-win { fill:var(--water); opacity:.32; } .b-ok { fill:var(--good); opacity:.1; } .gridl { stroke:var(--line); stroke-width:1; }
.crumb { display:inline-flex; align-items:center; gap:6px; min-height:40px; margin:-8px 0 4px -4px; padding:0 8px 0 4px; border:0; border-radius:20px; background:none; font-weight:600; } .crumb:hover { background:var(--tint); }
.control { display:flex; flex-wrap:wrap; align-items:center; gap:16px 28px; margin-top:16px; } .control .big { font-size:52px; } .control .step output { min-width:68px; } .control .step output b { font-size:20px; }
.modes { display:flex; flex-wrap:wrap; gap:8px; margin-top:16px; align-items:center; }
.toggle { min-height:42px; padding:0 16px; border:1px solid var(--line); border-radius:21px; background:none; } .toggle[aria-pressed=true] { border-color:var(--accent); background:color-mix(in srgb,var(--accent) 16%,var(--surface)); font-weight:600; }
.hint { margin-top:10px; color:var(--muted); font-size:13px; }
.plot { position:relative; margin-top:16px; } .plot h4 { font-size:13px; font-weight:600; } .plot h4 span { font-weight:400; color:var(--muted); }
.area { position:relative; margin:6px 0 0 38px; touch-action:pan-y; } .area svg { display:block; width:100%; height:100%; }
.y { position:absolute; right:calc(100% + 8px); transform:translateY(-50%); font-size:12px; color:var(--muted); white-space:nowrap; font-variant-numeric:tabular-nums; }
.xs { position:relative; height:18px; margin:4px 0 0 38px; font-size:12px; color:var(--muted); } .xs span { position:absolute; transform:translateX(-50%); white-space:nowrap; }
.cross { position:absolute; top:0; bottom:0; width:1px; background:var(--ink); opacity:.45; pointer-events:none; }
.read { min-height:20px; margin-top:8px; font-size:13px; font-variant-numeric:tabular-nums; color:var(--muted); } .read b { color:var(--ink); font-weight:600; }
.legend { display:flex; flex-wrap:wrap; gap:4px 16px; font-size:13px; color:var(--muted); } .legend span { display:inline-flex; align-items:center; gap:6px; } .k { width:16px; height:0; border-top:2px solid var(--heat); } .k.t { border-top:2px dashed var(--ink); opacity:.65; } .k.h { height:12px; border:0; background:var(--heat); opacity:.22; } .k.w { height:12px; border:0; background:var(--water); opacity:.42; }
.cols { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr)); gap:0 32px; align-items:start; }
dl { margin:8px 0 0; } dl div { display:flex; justify-content:space-between; gap:14px; padding:9px 0; border-top:1px solid var(--line); } dl div:first-child { border-top:0; } dt { color:var(--muted); } dd { margin:0; text-align:right; font-weight:600; font-variant-numeric:tabular-nums; } dd small { font-weight:400; color:var(--muted); }
.rate { display:inline-flex; align-items:center; gap:6px; } .dot { width:9px; height:9px; border-radius:50%; background:var(--muted); } .dot.good { background:var(--good); } .dot.medium { background:var(--medium); } .dot.bad { background:var(--bad); }
.list { margin:8px 0 0; padding:0; list-style:none; } .list li { border-top:1px solid var(--line); } .list li:first-child { border-top:0; }
.row { display:flex; align-items:center; gap:12px; width:100%; min-height:48px; padding:8px 0; border:0; background:none; text-align:left; } .row > span:first-child { flex:1; min-width:0; } .row b { display:block; font-weight:600; overflow-wrap:anywhere; } .row small { display:block; font-size:13px; color:var(--muted); } .row em { font-style:normal; text-align:right; } button.row:hover b { text-decoration:underline; } .row .i { color:var(--muted); }
.sw { flex:none; position:relative; width:42px; height:24px; border-radius:12px; background:color-mix(in srgb,var(--ink) 25%,transparent); transition:background .15s; } .sw::after { content:""; position:absolute; top:3px; left:3px; width:18px; height:18px; border-radius:50%; background:#fff; transition:transform .15s; } [aria-checked=true] .sw { background:var(--accent); } [aria-checked=true] .sw::after { transform:translateX(18px); }
.field { position:relative; height:342px; margin:14px 0 30px 38px; border:1px solid var(--line); border-radius:4px; } .field .zone { position:absolute; background:color-mix(in srgb,var(--good) 16%,transparent); border:1px solid color-mix(in srgb,var(--good) 55%,transparent); border-radius:4px; }
.field .x { position:absolute; top:calc(100% + 6px); transform:translateX(-50%); font-size:12px; color:var(--muted); white-space:nowrap; }
.lead { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; } .lead .to { stroke:var(--muted); stroke-width:1; }
.exact { position:absolute; width:10px; height:10px; margin:-5px; border-radius:50%; background:var(--good); box-shadow:0 0 0 1.5px var(--surface); pointer-events:none; } .exact.out { border-radius:2px; background:var(--medium); } .exact.sel { width:14px; height:14px; margin:-7px; background:var(--accent); }
.pt { position:absolute; display:grid; place-items:center; width:32px; height:32px; margin:-16px; padding:0; border:0; border-radius:50%; background:none; }
.pt b { min-width:18px; padding:0 3px; border-radius:5px; background:var(--surface); font-size:13px; font-weight:600; line-height:18px; text-align:center; } .pt[aria-pressed=true] b { background:var(--accent); color:var(--text-primary-color,#fff); }
.no { display:grid; place-items:center; width:23px; height:23px; border-radius:50%; background:var(--good); color:var(--surface); font-size:12px; font-weight:700; line-height:1; } .no.out { background:var(--medium); border-radius:6px; } .key .sel button { background:color-mix(in srgb,var(--accent) 16%,var(--surface)); border-radius:8px; } .key .sel em { color:var(--ink); }
.gx,.gy { position:absolute; pointer-events:none; } .gx { bottom:0; border-left:1.5px dashed var(--accent); } .gy { left:0; border-top:1.5px dashed var(--accent); }
.field .gv { padding:0 4px; border-radius:4px; background:var(--accent); color:var(--text-primary-color,#fff); font-weight:600; z-index:1; } .field .gv.y { right:calc(100% + 4px); }
.key { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr)); gap:0 28px; margin:0; padding:0; list-style:none; } .key button { display:flex; align-items:center; gap:10px; width:100%; min-height:40px; padding:4px 6px; border:0; background:none; text-align:left; } .key button:hover span { text-decoration:underline; } .no { flex:none; } .key span { flex:1; min-width:0; overflow-wrap:anywhere; } .key em { font-style:normal; color:var(--muted); font-variant-numeric:tabular-nums; }
.bar { display:grid; grid-template-columns:minmax(80px,30%) 1fr 48px; gap:12px; align-items:center; width:100%; min-height:40px; padding:0; border:0; background:none; text-align:left; } .bar:hover span:first-child { text-decoration:underline; } .bar span:first-child { overflow-wrap:anywhere; line-height:1.25; } .bar i { display:block; height:12px; border-radius:0 4px 4px 0; background:var(--heat); min-width:2px; } .bar b { text-align:right; font-weight:600; font-variant-numeric:tabular-nums; }
.scroll { overflow-x:auto; margin-top:8px; } table { width:100%; border-collapse:collapse; font-variant-numeric:tabular-nums; } th { font-size:13px; font-weight:400; color:var(--muted); text-align:right; vertical-align:bottom; padding:6px 0 6px 12px; } td { padding:9px 0 9px 12px; border-top:1px solid var(--line); text-align:right; white-space:nowrap; } th:first-child,td:first-child { padding-left:0; text-align:left; white-space:normal; overflow-wrap:break-word; } td small { color:var(--muted); }
.msg { padding:48px 20px; text-align:center; color:var(--muted); } .msg b { display:block; color:var(--ink); font-size:16px; }
.toast { position:sticky; bottom:12px; z-index:3; width:fit-content; max-width:calc(100% - 24px); margin:0 auto 12px; padding:10px 16px; border-radius:20px; background:var(--ink); color:var(--surface); }
@container (max-width:480px) { .wrap { padding:16px; } .facts { grid-template-columns:1fr 1fr; } .control .big { font-size:44px; } table { font-size:13px; } th { font-size:12px; } td,th { padding-left:6px; } }
@media (prefers-reduced-motion:reduce) { * { transition:none !important; } }
`;

/* Home Assistant provides HTMLElement; the fallback lets Node import the calculations for tests. */
const Base = globalThis.HTMLElement || class {};

class BoschSmartHomeClimateCard extends Base {
  static getStubConfig() { return {}; }
  static getConfigForm() {
    const t = textFor(document.querySelector("home-assistant")?.hass?.language || document.documentElement.lang || navigator.language);
    const climate = { entity: { filter: { integration: DOMAIN, domain: "climate" } } };
    const number = (name, unit) => ({ name, selector: { number: { min: 0, max: 100, step: unit === "%" ? 1 : 0.5, mode: "box", unit_of_measurement: unit } } });
    return {
      schema: [{ name: "title", selector: { text: {} } }, { name: "view", selector: { select: { mode: "dropdown", options: [{ value: "rooms", label: t.rooms }, { value: "analysis", label: t.analysis }] } } },
        { name: "entity", selector: climate }, { name: "exclude", selector: { entity: { multiple: true, ...climate.entity } } },
        { name: "ignore_contacts", selector: { entity: { multiple: true, filter: { integration: DOMAIN, domain: "binary_sensor", device_class: ["door", "window"] } } } },
        { name: "collapsed", selector: { select: { multiple: true, mode: "dropdown", options: Object.entries(SECTIONS).map(([value, text]) => ({ value, label: t[text] })) } } },
        { name: "", type: "grid", schema: [number("temp_min", "°C"), number("temp_max", "°C"), number("humidity_min", "%"), number("humidity_max", "%")] }],
      computeLabel: (item) => t.form[item.name],
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {}; this._history = {}; this._pending = new Map(); this._range = 24; this._slots = new Map(); this._fold = {};
    try { const saved = JSON.parse(localStorage.getItem(FOLD_KEY)); for (const k in saved) if (typeof saved[k] === "boolean") this._fold[k] = saved[k]; } catch { /* storage blocked: sections still fold until the page is reloaded */ }
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card><div class="wrap"></div><div class="toast" role="status" hidden></div></ha-card>`;
    this._wrap = this.shadowRoot.querySelector(".wrap"); this._toastEl = this.shadowRoot.querySelector(".toast");
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
    this._wrap.addEventListener("pointermove", (e) => this._hover(e));
    this._wrap.addEventListener("pointerdown", (e) => this._hover(e));
    this._wrap.addEventListener("pointerleave", () => this._hover(null));
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    for (const key of ["temp_min", "temp_max", "humidity_min", "humidity_max"]) if (config[key] != null && num(config[key]) == null) throw new Error(`${key} must be a number`);
    for (const key of ["exclude", "ignore_contacts", "collapsed"]) if (config[key] != null && !Array.isArray(config[key])) throw new Error(`${key} must be a list`);
    this._config = config; this._view = config.view === "analysis" ? "analysis" : "rooms"; this._room = config.entity || null; this._registry = null;
    this._draw();
  }
  set hass(hass) {
    const before = this._hass; this._hass = hass; this.toggleAttribute("dark", Boolean(hass?.themes?.darkMode));
    if (!before || before.entities !== hass.entities || before.devices !== hass.devices || before.areas !== hass.areas) this._registry = null;
    else if (this._registry && !this._watch.some((id) => before.states[id] !== hass.states[id]) && before.language === hass.language) return;
    this._schedule(); this._loadHistory();
  }
  get hass() { return this._hass; }
  connectedCallback() { this._timer = setInterval(() => { if (!document.hidden) { this._loadHistory(); this._schedule(); } }, MIN); this._schedule(); this._loadHistory(); }
  disconnectedCallback() { clearInterval(this._timer); }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }

  _schedule() { if (this._frame) return; this._frame = requestAnimationFrame(() => { this._frame = null; this._draw(); }); }
  get t() { return textFor(this._hass?.locale?.language || this._hass?.language); }
  get _lang() { return this._hass?.locale?.language || this._hass?.language || "en"; }
  _n(v, digits = 0) { return new Intl.NumberFormat(this._lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v); }
  _deg(v, d = 1) { return v == null ? "–" : `${this._n(v, d)} °C`; }
  _pct(v) { return v == null ? "–" : `${this._n(Math.round(v))} %`; }
  _rate(v) { return v < 0.1 ? this._n(v, 2) : this._n(v, 1); }
  _share(v) { const p = v * 100; return p > 0 && p < 0.1 ? `< ${this._n(0.1, 1)} %` : `${this._n(p, p > 0 && p < 10 ? 1 : 0)} %`; }
  _signed(v, d = 1) { const r = Number(v.toFixed(d)); return `${r > 0 ? "+" : r < 0 ? "−" : ""}${this._n(Math.abs(r), d)}`; }
  _time(ms, day = false) {
    const f = this._hass.locale?.time_format, hour12 = f === "12" ? true : f === "24" ? false : undefined;
    const zone = this._hass.locale?.time_zone === "server" ? this._hass.config?.time_zone : undefined;
    return new Intl.DateTimeFormat(this._lang, { ...(day ? { weekday: "short" } : {}), hour: "2-digit", minute: "2-digit", hour12, timeZone: zone }).format(ms);
  }
  _state(id) { return id ? this._hass.states[id] : null; }
  _value(id) { const s = this._state(id); return gone(s) ? null : num(s.state); }
  _text(id) { const s = this._state(id); return gone(s) ? this.t.unknown : (this._hass.formatEntityState?.(s) ?? s.state); }
  _label(id, device) { const s = this._state(id), name = s?.attributes.friendly_name || id; return device && name.startsWith(`${device.name} `) ? name.slice(device.name.length + 1) : name; }
  _lim() { const c = this._config; return { t0: num(c.temp_min) ?? 19, t1: num(c.temp_max) ?? 23, h0: num(c.humidity_min) ?? 40, h1: num(c.humidity_max) ?? 60 }; }

  _model() {
    if (!this._registry) {
      const m = buildModel(this._hass, new Set(this._config.ignore_contacts || [])), hide = new Set(this._config.exclude || []);
      m.rooms = m.rooms.filter((r) => !hide.has(r.climate)); this._registry = m;
      this._watch = [m.summary, ...m.rooms.flatMap((r) => [r.main, ...r.devices]), ...m.circuits, ...m.dhw].flatMap((d) => (d?.list ? d.list.map((x) => x.id) : d ? [d] : []));
    }
    return this._registry;
  }

  /** Everything the views need to know about a room right now. */
  _live(room) {
    const c = this._state(room.climate), a = c?.attributes || {}, off = room.climate ? gone(c) : false, main = room.main?.r || {};
    const pend = this._pending.get(room.climate);
    const positive = (v) => (v != null && v > 0 ? v : null); // Bosch reports 0 % while no value is known
    const cur = off ? null : num(a.current_temperature) ?? this._value(room.tempId);
    const hum = positive(this._value(room.humId));
    const valve = mean(room.valves.map((d) => this._value(d.r.valve_tappet) ?? num(this._state(d.r.valve)?.attributes.current_position)));
    const open = room.contacts.filter((d) => this._state(d.r.contact)?.state === "on");
    const nextState = this._state(main.next_setpoint_temperature), nextAt = Date.parse(String(nextState?.attributes.next_change_at || "").replace(/\[.*\]$/, ""));
    const rating = (id) => { const s = norm(this._state(id)?.state); return ["good", "medium", "bad"].includes(s) ? s : null; };
    const tw = room.twin?.r, zone = this._state(tw?.air_quality)?.attributes.comfort_zone || {}, lim = this._lim();
    return { c, off, mode: off ? null : c?.state, target: off ? null : num(a.temperature), shown: pend?.value ?? num(a.temperature), pending: Boolean(pend), cur, hum, valve, open,
      heating: !off && (a.hvac_action === "heating" || (this._state(main.call_for_heat)?.state === "on" && !["off", "cool"].includes(c?.state))), cooling: a.hvac_action === "cooling",
      preset: a.preset_mode, presets: list(a.preset_modes), modes: list(a.hvac_modes), min: num(a.min_temp) ?? 5, max: num(a.max_temp) ?? 30, step: num(a.target_temp_step) || 0.5,
      next: !gone(nextState) && num(nextState.state) != null ? { value: num(nextState.state), at: Number.isFinite(nextAt) && nextAt > Date.now() ? nextAt : null } : null,
      override: this._state(main.schedule_override_active)?.state === "on", vent: this._state(main.ventilation_mode)?.state === "on",
      moist: moisture(cur, hum), floor: this._value(room.floorId), purity: this._value(tw?.purity),
      air: { all: rating(tw?.air_quality) || rating(tw?.combined_rating), temp: rating(tw?.temperature_rating), hum: rating(tw?.humidity_rating), pur: rating(tw?.purity_rating) },
      lim: { t0: num(zone.minTemperature) ?? lim.t0, t1: num(zone.maxTemperature) ?? lim.t1, h0: num(zone.minHumidity) ?? lim.h0, h1: num(zone.maxHumidity) ?? lim.h1 } };
  }

  /* ---------- history ---------- */
  /** Tiles and findings always need the last 24 hours, whatever range is selected. */
  _loadHistory() { if (this._hass?.callWS && this.isConnected) new Set([24, this._range]).forEach((range) => this._load(range)); }
  async _load(range) {
    const slot = (this._history[range] ||= {}), age = Date.now() - (slot.loaded || 0);
    if (slot.busy || age < (slot.error ? MIN : range === 24 ? 5 * MIN : 30 * MIN)) return;
    const { rooms } = this._model(); if (!rooms.length) return;
    const full = [], slim = [];
    for (const r of rooms) {
      if (r.climate) full.push(r.climate);
      for (const d of r.valves) d.r.valve_tappet ? slim.push(d.r.valve_tappet) : full.push(d.r.valve);
      slim.push(...[r.humId, r.tempId, r.twin?.r.purity, ...r.contacts.map((d) => d.r.contact)].filter(Boolean));
    }
    const end = Date.now(), start = end - range * HOUR; slot.busy = true;
    const ask = (ids, attributes) => (ids.length ? this._hass.callWS({ type: "history/history_during_period", start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(), entity_ids: [...new Set(ids)], minimal_response: !attributes, no_attributes: !attributes, significant_changes_only: false }) : {});
    try {
      const [a, b] = await Promise.all([ask(full, true), ask(slim, false)]), raw = { ...a, ...b };
      const read = (id, fn) => (raw[id] || []).map((p) => [(p.lu ?? p.lc) * 1000, fn(p)]);
      const plain = (id) => read(id, (p) => num(p.s)), known = (p) => !["unavailable", "unknown"].includes(p.s);
      slot.rooms = Object.fromEntries(rooms.map((r) => {
        const valves = r.valves.map((d) => (d.r.valve_tappet ? plain(d.r.valve_tappet) : read(d.r.valve, (p) => num(p.a?.current_position)))).filter((s) => s.length);
        const own = r.climate ? read(r.climate, (p) => (known(p) ? num(p.a?.current_temperature) : null)) : [];
        const h = { temp: own.some((p) => p[1] != null) ? own : plain(r.tempId), target: r.climate ? read(r.climate, (p) => (known(p) && p.s !== "off" ? num(p.a?.temperature) : null)) : [],
          heat: r.climate ? read(r.climate, (p) => (known(p) ? Number(p.a?.hvac_action === "heating") : null)) : [], hum: plain(r.humId).map(([t, v]) => [t, v > 0 ? v : null]),
          valve: valves.length > 1 ? combine(valves, mean) : valves[0] || [], purity: plain(r.twin?.r.purity), windows: r.contacts.map((d) => read(d.r.contact, (p) => Number(p.s === "on"))) };
        return [r.id, { ...h, stats: analyse(h, start, end) }];
      }));
      slot.start = start; slot.end = end; slot.error = false;
    } catch (error) { slot.error = true; console.warn(`${CARD_TYPE}: history`, error); }
    slot.busy = false; slot.loaded = Date.now(); this._schedule();
  }
  _past(room, range = this._range) { const s = this._history[range]; return s?.rooms?.[room.id] ? { ...s.rooms[room.id], start: s.start, end: s.end } : null; }

  /* ---------- findings ---------- */
  _notes(room, v) {
    const n = this.t.n, out = [], p = this._past(room, 24), now = Date.now();
    const add = (level, ico, key, ...args) => out.push({ level, icon: ico, title: n[key][0], text: n[key][1](...args), room });
    const active = room.climate && !v.off && v.mode !== "off";
    if (v.open.length) {
      const since = Math.max(0, Math.round((now - Math.min(...v.open.map((d) => Date.parse(this._state(d.r.contact).last_changed) || now))) / MIN));
      if (active && (v.valve != null ? v.valve >= 5 && v.heating : v.heating) && since >= 3) add("bad", "window", "windowHeat", this.t.dur(since), v.valve == null ? null : this._pct(v.valve));
      else if (active && since >= 30) add("warn", "window", "windowLong", this.t.dur(since), this._deg(v.cur));
    }
    if (active && !v.open.length && v.cur != null && v.target != null) {
      if (p && v.heating && v.cur < v.target - 1 && now - p.end < 20 * MIN) {
        const from = p.end - 2 * HOUR, before = at(p.temp, from), valve = p.valve.length ? average(p.valve, from, p.end) : 100;
        if (before != null && v.cur - before < 0.3 && valve >= 80 && (average(p.heat, from, p.end) ?? 0) > 0.95) add("warn", "thermo", "notWarm", this._deg(v.cur), this._deg(v.target));
      }
      if (v.cur >= v.target + 1 && v.valve >= 20) add("warn", "valve", "hotOpen", this._deg(v.cur), this._deg(v.target), this._pct(v.valve));
      else if (room.floor) { if (p && p.end - (p.temp[0]?.[0] ?? p.end) > 12 * HOUR && p.stats.dev >= 1.5 && v.cur >= v.target + 1) add("info", "thermo", "floorWarm", this._deg(p.stats.dev)); }
      else if (v.cur >= v.target + 2 && !v.heating && v.cur > v.lim.t1) add("info", "thermo", "freeHeat", this._deg(v.cur), this._deg(v.target));
    }
    for (const d of room.valves) { const s = norm(this._state(d.r.valve_tappet_state)?.state); if (VALVE_ERRORS.has(s)) add("bad", "valve", "motor", d.name, this._text(d.r.valve_tappet_state)); }
    if (v.hum != null) {
      const day = p && p.hum.length && p.end - p.hum[0][0] > 12 * HOUR ? p.stats.hum : null, wall = this._deg(v.moist?.wall);
      if (v.hum >= v.lim.h1 + 10) add("warn", "drop", "humidNow", this._pct(v.hum), wall);
      else if (day != null && day > v.lim.h1 && v.hum > v.lim.h1) add("warn", "drop", "humidLong", this._pct(day), wall);
      else if (v.hum < v.lim.h0 - 5) add("info", "drop", "dry", this._pct(v.hum));
      if (v.floor != null && v.moist && v.floor < v.moist.wall) add("warn", "drop", "floor", this._deg(v.floor), wall);
    }
    if (v.air.pur === "bad" || v.air.pur === "medium") add(v.air.pur === "bad" ? "bad" : "warn", "air", v.air.pur === "bad" ? "airBad" : "airMedium", v.purity == null ? this.t[v.air.pur] : `${this._n(v.purity)} ppm`);
    const tw = this._value(room.twin?.r.temp);
    if (room.climate && !room.wall && tw != null && v.cur != null && Math.abs(tw - v.cur) >= 2) add("info", "thermo", "gap", this._deg(v.cur), this._deg(tw));
    for (const d of room.devices) {
      const ids = [d.r.contact, d.r.valve_tappet, d.r.valve, d.r.hum, d.r.temp, d.r.air_quality].filter(Boolean);
      if (ids.length && ids.every((id) => this._state(id)?.state === "unavailable")) add("warn", "offline", "offline", d.name);
      else if (this._state(d.r.battery)?.state === "on" || LOW_BATTERY.has(norm(this._state(d.r.battery_level)?.state))) add("warn", "battery", "battery", d.name);
    }
    return out;
  }
  _sorted(list) { const order = { bad: 0, warn: 1, info: 2 }; return list.sort((a, b) => order[a.level] - order[b.level]); }

  /** Wording for the contacts of a room: null if none is known, otherwise whether one is open and what to say. */
  _contactText(room, v) {
    const known = room.contacts.filter((d) => !gone(this._state(d.r.contact))); if (!known.length) return null;
    const about = v.open.length ? v.open : known, door = about.every((d) => this._state(d.r.contact).attributes.device_class === "door"), s = this.t.st;
    return { open: v.open.length > 0, text: v.open.length ? (door ? s.door : s.window) + (v.open.length > 1 ? ` (${this._n(v.open.length)})` : "") : door ? s.doorShut : s.windowShut };
  }
  _status(room, v) {
    const s = this.t.st;
    if (!room.climate) return v.open.length ? ["window", this._contactText(room, v).text, "window"] : ["", s.sensor];
    if (v.off) return ["offline", s.offline, "offline"];
    if (v.open.length) return ["window", this._contactText(room, v).text, "window"];
    if (v.mode === "off") return ["", s.off];
    if (v.preset === "boost") return ["heat", s.boost, "flame"];
    if (v.cooling) return ["", s.cooling];
    if (v.heating) {
      const rate = (this._past(room, 168) || this._past(room, 24))?.stats.up, h = rate && v.cur < v.target - 0.3 ? (v.target - v.cur) / rate : null;
      return ["heat", h && h < 6 ? this.t.eta(this._deg(v.target), this._time(Date.now() + h * HOUR)) : s.heating, "flame"];
    }
    if (v.preset === "eco") return ["", s.eco];
    if (room.floor && v.cur != null && v.target != null && Math.abs(v.cur - v.target) > 0.5) return ["", v.cur > v.target ? this.t.above : this.t.below];
    return v.cur != null && v.target != null && Math.abs(v.cur - v.target) <= 0.5 ? ["ok", s.reached, "check"] : ["", s.idle];
  }
  _nextText(v, full = true) {
    if (v.off || v.mode === "off" || !v.c) return "";
    if (v.mode === "heat") return full ? this.t.manual : "";
    const parts = [];
    if (v.override) parts.push(this.t.override);
    if (v.next?.at) parts.push(this.t.next(this._time(v.next.at, new Date(v.next.at).toDateString() !== new Date().toDateString()), this._deg(v.next.value)));
    return parts.join(" · ");
  }

  /* ---------- drawing ---------- */
  _draw() {
    if (!this._hass) return;
    const t = this.t, m = this._model();
    if (!m.rooms.length) { this._patch([["msg", `<div class="msg"><b>${t.none}</b><p>${t.noneText}</p></div>`]]); return; }
    const room = this._room && m.rooms.find((r) => r.id === this._room);
    if (room) this._patch(this._drawRoom(room));
    else {
      const live = m.rooms.map((r) => [r, this._live(r)]);
      const head = `<div class="head"><h2>${esc(this._config.title || t.title)}</h2><div class="seg" role="group" aria-label="${t.view}">${["rooms", "analysis"].map((k) => `<button data-view="${k}" aria-pressed="${this._view === k}">${t[k]}</button>`).join("")}</div></div>`;
      this._patch([["head", head], ...(this._view === "analysis" ? this._drawAnalysis(live) : this._drawHome(live, m))]);
    }
  }
  /** Replaces only the parts whose markup changed, so focus and scrolling survive live updates. */
  _patch(parts) {
    const keys = parts.map((p) => p[0]);
    if (keys.join("|") !== this._keys) { this._wrap.textContent = ""; this._slots.clear(); this._keys = keys.join("|"); }
    for (const [key, html] of parts) {
      let slot = this._slots.get(key);
      if (!slot) { slot = { el: document.createElement("div") }; this._slots.set(key, slot); this._wrap.append(slot.el); }
      if (slot.html === html) continue;
      const focus = this.shadowRoot.activeElement, name = focus && slot.el.contains(focus) ? focus.dataset.key : null, left = slot.el.querySelector(".scroll")?.scrollLeft;
      slot.el.innerHTML = html; slot.html = html;
      if (name) slot.el.querySelector(`[data-key="${CSS.escape(name)}"]`)?.focus({ preventScroll: true });
      if (left) slot.el.querySelector(".scroll").scrollLeft = left;
    }
  }

  _isShut(key) { return this._fold[key] ?? list(this._config.collapsed).includes(key.replace("room_", "")); }
  /** Opens a section whose title folds it. The caller closes it with </section>. */
  _sec(key, title, { count, tone = "", sub = "", range = false } = {}) {
    const shut = this._isShut(key);
    return `<section class="${shut ? "shut" : ""}"><div class="sechead"><div class="sect"><h3><button class="fold" data-fold="${key}" data-key="f-${key}" aria-expanded="${!shut}">${icon("chevron")}<span>${title}</span>${shut && count != null ? `<em class="${tone}">${this._n(count)}</em>` : ""}</button></h3>${sub ? `<p class="sub">${sub}</p>` : ""}</div>${range ? this._rangeSeg() : ""}</div>`;
  }
  /** The range buttons sit in the first open section that depends on them. */
  _rangeOwner(keys) { return keys.find((k) => !this._isShut(k)); }

  _notesHtml(notes, { withRoom = true, limit = 99 } = {}) {
    const shown = this._allNotes ? notes : notes.slice(0, limit), rest = notes.length - limit;
    return `<ul class="notes">${shown.map((n) => { const tag = withRoom ? "button" : "div"; return `<li><${tag} class="note" ${withRoom ? `data-room="${esc(n.room.id)}"` : ""}>${icon(n.icon, `s-${n.level}`)}<div><b>${withRoom ? `${esc(n.room.name)}: ` : ""}${esc(n.title)}</b><span>${esc(n.text)}</span></div></${tag}></li>`; }).join("")}</ul>${rest > 0 ? `<button class="link" data-act="notes" data-key="notes">${this._allNotes ? this.t.fewer : this.t.moreNotes(rest)}</button>` : ""}`;
  }

  _stepper(room, v) {
    const t = this.t, locked = v.off || v.mode === "off" || v.preset === "boost" || v.shown == null, id = esc(room.climate);
    return `<div class="step ${v.pending ? "wait" : ""}"><button data-step="-1" data-id="${id}" data-key="m-${id}" aria-label="${esc(`${room.name}: ${t.colder}`)}" ${locked || v.shown <= v.min ? "disabled" : ""}>${icon("minus")}</button><output><small>${t.target}</small><b>${v.mode === "off" || v.shown == null ? "–" : `${this._n(v.shown, 1)}°`}</b></output><button data-step="1" data-id="${id}" data-key="p-${id}" aria-label="${esc(`${room.name}: ${t.warmer}`)}" ${locked || v.shown >= v.max ? "disabled" : ""}>${icon("plus")}</button></div>`;
  }

  _drawHome(live, m) {
    const t = this.t, heated = live.filter(([r]) => r.climate), hot = heated.filter(([, v]) => v.heating), facts = [];
    if (heated.length && heated.every(([r]) => r.floor) || heated.filter(([r]) => r.floor).length > heated.length / 2) { const ok = heated.filter(([, v]) => v.cur != null && v.target != null && v.cur >= v.target - 0.5), cold = heated.filter(([, v]) => v.cur != null && v.target != null && v.cur < v.target - 0.5); facts.push([t.onTarget, t.of(ok.length, t.roomsWord(heated.length)), cold.map(([r]) => r.name).join(", ") && `${t.below}: ${cold.map(([r]) => r.name).join(", ")}`]); }
    else if (heated.length) facts.push([t.heatingNow, t.of(hot.length, t.roomsWord(heated.length)), hot.map(([r]) => r.name).join(", ")]);
    const sum = this._state(m.summary), names = !gone(sum) ? ["open_doors", "open_windows", "open_others"].flatMap((k) => list(sum.attributes[k])).filter((name) => !m.ignoredNames.has(name)) : live.flatMap(([, v]) => v.open.map((d) => d.name));
    if (!gone(sum) || live.some(([r]) => r.contacts.some((d) => !gone(this._state(d.r.contact))))) facts.push([t.openWindows, names.length ? t.open(names.length) : t.allClosed, names.join(", ")]);
    const wet = live.filter(([, v]) => v.hum != null).sort((a, b) => b[1].hum - a[1].hum)[0]; if (wet) facts.push([t.mostHumid, this._pct(wet[1].hum), wet[0].name]);
    const rank = { bad: 0, medium: 1, good: 2 }, air = live.filter(([, v]) => v.air.all).sort((a, b) => rank[a[1].air.all] - rank[b[1].air.all])[0]; if (air) facts.push([t.worstAir, t[air[1].air.all], air[0].name]);
    const notes = this._sorted(live.flatMap(([r, v]) => this._notes(r, v)));
    const parts = [["facts", `<div class="facts">${facts.map(([a, b, c]) => `<div class="fact"><span>${a}</span><b>${esc(b)}</b><small>${esc(c)}</small></div>`).join("")}</div>`],
      ["notes", `${this._sec("notes", t.notes, { count: notes.length, tone: notes.length ? `s-${notes[0].level}` : "" })}${notes.length ? this._notesHtml(notes, { limit: 3 }) : `<div class="notes"><div class="note">${icon("check", "s-ok")}<div>${t.allFine}</div></div></div>`}</section>`],
      ["grid", `${this._sec("rooms", t.rooms, { count: live.length })}<div class="grid">${live.map(([r, v]) => this._tile(r, v)).join("")}</div></section>`]];
    if (m.stray.length) parts.push(["stray", `<p class="hint">${t.unassigned(m.stray.length)} ${t.unassignedHint} (${esc(m.stray.map((d) => d.name).join(", "))})</p>`]);
    if (m.circuits.length || m.dhw.length) parts.push(["system", this._system(m)]);
    return parts;
  }
  _tile(room, v) {
    const t = this.t, [cls, text, ico] = this._status(room, v), next = this._nextText(v, false), vals = [], p = this._past(room, 24);
    if (v.hum != null) vals.push(["drop", this._pct(v.hum), t.humidity, v.hum > v.lim.h1 ? "warn" : ""]);
    if (v.valve != null) vals.push(["valve", this._pct(v.valve), t.valve, ""]);
    if (v.air.all) vals.push(["air", t[v.air.all], t.airQ, v.air.all === "medium" ? "warn" : v.air.all]);
    const contact = this._contactText(room, v); if (contact && cls !== "window") vals.push(["window", contact.text, "", contact.open ? "warn" : ""]); // an open window is already in the line below the name
    return `<article class="room"><button class="open" data-room="${esc(room.id)}" data-key="r-${esc(room.id)}"><span class="rname">${esc(room.name)}</span><span class="rstate ${cls}">${ico ? icon(ico) : ""}${esc(text)}</span></button>
      <div class="now"><div class="big">${v.cur == null ? "–" : this._n(v.cur, 1)}<small> °C</small></div>${room.climate ? this._stepper(room, v) : ""}</div>
      ${vals.length ? `<div class="vals">${vals.map(([i, a, b, c]) => `<span class="${c}">${icon(i)}${b ? `${b} ` : ""}${esc(a)}</span>`).join("")}</div>` : ""}${next ? `<div class="nexts">${esc(next)}</div>` : ""}${this._history[24]?.rooms && !(p && this._spark(p)) ? `<div class="pad"></div>` : `<div class="spark">${p ? this._spark(p) : ""}</div>`}</article>`;
  }
  _path(s, a, b, lo, hi, step) {
    let d = "", pen = false, last = null; const hold = (b - a) / 140, X = (x) => (((x - a) / (b - a)) * 1000).toFixed(1), Y = (y) => (100 - ((y - lo) / (hi - lo)) * 100).toFixed(1);
    for (const [x, y] of s) { if (!step && pen && y != null && x - last[0] > hold) d += `L${X(x - hold)} ${Y(last[1])}`; /* values are recorded on change only, so keep the old one until then */ if (y == null) { if (step && pen) d += `H${X(x)}`; pen = false; continue; } last = [x, y]; d += pen ? (step ? `H${X(x)}V${Y(y)}` : `L${X(x)} ${Y(y)}`) : `M${X(x)} ${Y(y)}`; pen = true; }
    return pen ? `${d}H${X(b)}` : d;
  }
  _bands(list, a, b, cls) { return list.map(([x, y]) => `<rect class="${cls}" x="${(((x - a) / (b - a)) * 1000).toFixed(1)}" y="0" width="${Math.max(3, ((y - x) / (b - a)) * 1000).toFixed(1)}" height="100"/>`).join(""); }
  _scale(series, pad, least) { const v = series.flatMap((s) => s.map((p) => p[1])).filter((x) => x != null); if (!v.length) return null; let lo = Math.min(...v) - pad, hi = Math.max(...v) + pad; if (hi - lo < least) { const c = (hi + lo) / 2; lo = c - least / 2; hi = c + least / 2; } return [lo, hi]; }
  _spark(p) {
    const { start: a, end: b } = p, temp = thin(p.temp, a, b, 120), target = between(wanted(p.target), a, b), r = this._scale([temp, target], 0.3, 3); if (!r) return "";
    return `<svg class="p" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${this._bands(p.stats.heating, a, b, "b-heat")}<path class="l-target" d="${this._path(target, a, b, ...r, true)}"/><path class="l-temp" d="${this._path(temp, a, b, ...r)}"/></svg>`;
  }
  _system(m) {
    const t = this.t, rows = [];
    for (const d of m.circuits) { const s = this._state(d.r.climate), set = d.r.settings || [], v = (k) => this._value(set.find((id) => this._hass.entities[id].translation_key === k)); const eco = v("setpointeco"), com = v("setpointcomfort");
      rows.push([d.r.climate, d.name, [t.circuit, eco != null && `${t.ecoT} ${this._deg(eco)}`, com != null && `${t.comfortT} ${this._deg(com)}`].filter(Boolean).join(" · "), gone(s) ? t.st.offline : `${this._deg(num(s.attributes.temperature))}<br>${s.attributes.hvac_action === "heating" ? t.st.heating : t.st.idle}`]); }
    for (const d of m.dhw) rows.push([d.r.dhw_tank_temperature || d.r.dhw_operation_mode, d.name, t.dhw, `${this._deg(this._value(d.r.dhw_tank_temperature))}${d.r.dhw_operation_mode ? `<br>${esc(this._text(d.r.dhw_operation_mode))}` : ""}`]);
    return `${this._sec("system", t.system, { count: rows.length })}<ul class="list">${rows.map(([id, name, sub, val]) => `<li><button class="row" data-info="${esc(id)}"><span><b>${esc(name)}</b><small>${esc(sub)}</small></span><em>${val}</em>${icon("chevron")}</button></li>`).join("")}</ul></section>`;
  }

  _rangeSeg() { const t = this.t; return `<div class="seg" role="group" aria-label="${t.range}">${[[24, t.day], [168, t.week]].map(([k, l]) => `<button data-range="${k}" data-key="g-${k}" aria-pressed="${this._range === k}">${l}</button>`).join("")}</div>`; }
  _historyState() { const s = this._history[this._range], t = this.t; return s?.error ? t.historyError : s?.loaded ? t.noHistory : t.loadingHistory; }

  _drawRoom(room) {
    const t = this.t, v = this._live(room), p = this._past(room), [cls, text, ico] = this._status(room, v), parts = [], next = this._nextText(v), notes = this._sorted(this._notes(room, v));
    const presets = [["boost", t.boost], ["eco", t.eco]].filter(([k]) => v.presets.includes(k)), lock = v.mode === "off" ? t.lockedOff : v.preset === "boost" ? t.lockedBoost : "";
    parts.push(["rhead", `${this._config.entity ? "" : `<button class="crumb" data-act="back" data-key="back">${icon("back")}${t.back}</button>`}<h2>${esc(room.name)}</h2><p class="rstate ${cls}">${ico ? icon(ico) : ""}${esc([text, next, v.vent && t.vent].filter(Boolean).join(" · "))}</p>
      <div class="control"><div class="big">${v.cur == null ? "–" : this._n(v.cur, 1)}<small> °C</small></div>${room.climate ? this._stepper(room, v) : ""}</div>
      ${room.climate && !v.off ? `<div class="modes"><div class="seg" role="group" aria-label="${t.mode}">${v.modes.map((k) => `<button data-mode="${esc(k)}" data-key="mode-${esc(k)}" aria-pressed="${v.mode === k}">${esc(t.modes[k] || k)}</button>`).join("")}</div>${presets.map(([k, l]) => `<button class="toggle" data-preset="${k}" data-key="pre-${k}" aria-pressed="${v.preset === k}" ${v.mode === "off" ? "disabled" : ""}>${l}</button>`).join("")}</div>${lock ? `<p class="hint">${lock}</p>` : ""}` : ""}`]);
    parts.push(["rnotes", notes.length ? `${this._sec("room_notes", t.notes, { count: notes.length, tone: `s-${notes[0].level}` })}${this._notesHtml(notes, { withRoom: false })}</section>` : ""]);
    const owner = this._rangeOwner(["history", ...(p && room.climate ? ["behaviour"] : []), ...(p && room.contacts.length ? ["room_airing"] : [])]);
    parts.push(["chart", this._charts(room, p, v)]);
    const cols = [];
    if (room.twin) {
      const r = room.twin.r, says = this._state(r.air_quality_description)?.state ?? this._state(r.air_quality)?.attributes.rating_description, rate = (k, val) => `<dd><span class="rate"><i class="dot ${k || ""}"></i>${t[k] || t.unknown}</span>${val ? ` <small>${val}</small>` : ""}</dd>`;
      cols.push(`${this._sec("air", t.air, { sub: t.airHint })}<dl><div><dt>${t.temperature}</dt>${rate(v.air.temp, this._deg(this._value(r.temp)))}</div><div><dt>${t.humidity}</dt>${rate(v.air.hum, this._pct(this._value(r.hum)))}</div><div><dt>${t.purity}</dt>${rate(v.air.pur, v.purity == null ? "" : `${this._n(v.purity)} ppm`)}</div>${typeof says === "string" && !["OK", "unknown", "unavailable", ""].includes(says) ? `<div><dt>${t.says}</dt><dd>${esc(says.charAt(0) + says.slice(1).replace(/_/g, " ").toLowerCase())}</dd></div>` : ""}</dl></section>`);
    }
    if (v.moist) cols.push(`${this._sec("moisture", t.moisture)}<dl><div><dt>${t.abs}</dt><dd>${this._n(v.moist.abs, 1)} g/m³</dd></div><div><dt>${t.dew}</dt><dd>${this._deg(v.moist.dew)}</dd></div><div><dt>${t.wall}</dt><dd>${this._deg(v.moist.wall)}</dd></div>${v.floor != null ? `<div><dt>${t.floor}</dt><dd>${this._deg(v.floor)}</dd></div>` : ""}</dl><p class="hint">${t.wallText(this._deg(v.moist.wall))}</p></section>`);
    if (p && room.climate) { const s = p.stats, rate = (x, sign) => (x == null ? `<small>${t.noRate}</small>` : `${sign}${this._rate(x)} ${t.perHour}`);
      const hold = `<div><dt>${t.avg}</dt><dd>${this._deg(s.temp)}</dd></div>${s.dev != null ? `<div><dt>${t.dev}</dt><dd>${this._signed(s.dev)} °C</dd></div>` : ""}${s.swing != null ? `<div><dt>${t.swing}</dt><dd>${this._deg(s.swing)}</dd></div>` : ""}<div><dt>${t.reached}</dt><dd>${this._pct(s.reached == null ? null : s.reached * 100)}</dd></div>`;
      cols.push(room.floor ? `${this._sec("behaviour", t.behaviour, { range: owner === "behaviour" })}<dl>${hold}</dl></section>` : `${this._sec("behaviour", t.behaviour, { range: owner === "behaviour" })}<dl>${hold}<div><dt>${t.heatShare}</dt><dd>${s.share == null ? "–" : this._share(s.share)}</dd></div>${s.valve != null ? `<div><dt>${t.valveAvg}</dt><dd>${this._pct(s.valve)}</dd></div>` : ""}<div><dt>${t.warmUp}</dt><dd>${rate(s.up, "+")}</dd></div><div><dt>${t.coolDown}</dt><dd>${rate(s.down, "−")}</dd></div></dl></section>`); }
    if (p && room.contacts.length) cols.push(`${this._sec("room_airing", t.airing, { count: p.stats.airing.length, range: owner === "room_airing" })}${this._airing(p.stats.airing)}</section>`);
    parts.push(["cols", `<div class="cols">${cols.join("")}</div>`]);
    parts.push(["devs", this._devices(room)]);
    return parts;
  }
  _airing(list, limit = 5) {
    const t = this.t; if (!list.length) return `<p class="sub">${t.airingNone}</p>`;
    return `<ul class="list">${list.slice(0, limit).map((e) => `<li><div class="row"><span>${e.room ? `<b>${esc(e.room)}</b>` : ""}${e.room ? "<small>" : "<b>"}${esc(this._time(e.start, true))}, ${t.dur(Math.max(1, Math.round((e.end - e.start) / MIN)))}${e.room ? "</small>" : "</b>"}${e.water != null ? `<small>${e.water <= -1 ? t.airGood : e.water <= -0.3 ? t.airOk : t.airBad}</small>` : ""}</span>${e.water != null || e.cooled != null ? `<em>${e.water != null ? `${this._signed(e.water)} g/m³` : ""}${e.cooled != null ? `<small>${this._signed(e.cooled)} °C</small>` : ""}</em>` : ""}</div></li>`).join("")}</ul>`;
  }
  _devices(room) {
    const t = this.t, all = [...room.devices, ...(room.main ? [room.main] : [])];
    const rows = room.devices.map((d) => {
      const r = d.r, pos = this._value(r.valve_tappet) ?? num(this._state(r.valve)?.attributes.current_position), temp = this._value(r.temp), motor = norm(this._state(r.valve_tappet_state)?.state), radio = this._state(r.communication_quality) && !gone(this._state(r.communication_quality)) ? r.communication_quality : r.zigbee_routing_quality;
      const low = this._state(r.battery)?.state === "on" || LOW_BATTERY.has(norm(this._state(r.battery_level)?.state));
      const sub = [pos != null && `${t.valve} ${this._pct(pos)}`, motor && !["unknown", "unavailable", "not_available", "valve_adaption_successful"].includes(motor) && this._text(r.valve_tappet_state), radio && !gone(this._state(radio)) && `${t.signal}: ${this._text(radio)}`, low && t.batteryLow].filter(Boolean).join(" · ");
      const val = r.contact ? this._text(r.contact) : temp != null ? this._deg(temp) : "";
      return `<li><button class="row" data-info="${esc(r.contact || r.temp || r.valve_tappet || r.valve || r.air_quality || d.list[0].id)}"><span><b>${esc(d.name)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span><em>${esc(val)}</em>${icon("chevron")}</button></li>`;
    });
    const set = all.flatMap((d) => (d.r.settings || []).map((id) => [d, id])).filter(([, id]) => this._state(id)?.state !== "unavailable").map(([d, id]) => {
      const name = `<span><b>${esc(this._label(id, d))}</b>${d === room.main ? "" : `<small>${esc(d.name)}</small>`}</span>`, on = this._state(id).state === "on";
      return `<li>${id.startsWith("switch.") ? `<button class="row" role="switch" aria-checked="${on}" data-toggle="${esc(id)}" data-key="t-${esc(id)}">${name}<i class="sw"></i></button>` : `<button class="row" data-info="${esc(id)}">${name}<em>${esc(this._text(id))}</em>${icon("chevron")}</button>`}</li>`;
    });
    return `<div class="cols">${rows.length ? `${this._sec("devices", t.devices, { count: rows.length })}<ul class="list">${rows.join("")}</ul></section>` : ""}${set.length ? `${this._sec("settings", t.settings, { count: set.length })}<ul class="list">${set.join("")}</ul></section>` : ""}</div>`;
  }

  _charts(room, p, v) {
    const t = this.t, head = this._sec("history", t.history, { range: true });
    const none = () => `${head}<p class="sub">${this._historyState()}</p></section>`; if (!p) return none();
    const { start: a, end: b } = p, n = 360, plots = [];
    const plot = (title, unit, height, range, ticks, inner) => plots.push(`<div class="plot"><h4>${title} <span>${unit}</span></h4><div class="area" style="height:${height}px"><svg class="p" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${ticks.map((y) => { const q = 100 - ((y - range[0]) / (range[1] - range[0])) * 100; return `<path class="gridl" d="M0 ${q}H1000"/>`; }).join("")}${inner}</svg>${ticks.map((y) => `<span class="y" style="top:${100 - ((y - range[0]) / (range[1] - range[0])) * 100}%">${this._n(y)}</span>`).join("")}<div class="cross" hidden></div></div></div>`);
    const win = this._bands(p.stats.spans, a, b, "b-win");
    const temp = thin(p.temp, a, b, n), target = between(wanted(p.target), a, b), tr = this._scale([temp, target], 0.5, 4), ticks = (r, s) => { const out = []; for (let y = Math.ceil(r[0] / s) * s; y <= r[1]; y += s) out.push(y); return out; };
    const filled = (s) => between(s, a, b).some((x) => x[1] != null); // only what lies in the selected period counts
    if (tr) plot(t.temperature, "°C", 170, tr, ticks(tr, tr[1] - tr[0] > 8 ? 4 : tr[1] - tr[0] > 5 ? 2 : 1), `${this._bands(p.stats.heating, a, b, "b-heat")}${win}<path class="l-target" d="${this._path(target, a, b, ...tr, true)}"/><path class="l-temp" d="${this._path(temp, a, b, ...tr)}"/>`);
    if (filled(p.valve)) plot(t.valve, "%", 70, [0, 100], [0, 50, 100], `<path class="l-valve" d="${this._path(this._range > 24 ? thin(p.valve, a, b, n) : between(p.valve, a, b), a, b, 0, 100, true)}"/>`);
    if (filled(p.hum)) { const s = thin(p.hum, a, b, n), r = this._scale([s, [[a, v.lim.h0], [a, v.lim.h1]]], 4, 30); const top = 100 - ((v.lim.h1 - r[0]) / (r[1] - r[0])) * 100, hgt = ((v.lim.h1 - v.lim.h0) / (r[1] - r[0])) * 100;
      plot(t.humidity, `% · ${t.comfort} ${this._n(v.lim.h0)}–${this._n(v.lim.h1)}`, 110, r, [v.lim.h0, v.lim.h1], `<rect class="b-ok" x="0" y="${top}" width="1000" height="${hgt}"/>${win}<path class="l-hum" d="${this._path(s, a, b, ...r)}"/>`); }
    if (filled(p.purity)) { const s = thin(p.purity, a, b, n), r = this._scale([s], 50, 600); r[0] = Math.max(0, r[0]); plot(t.purity, "ppm", 90, r, ticks(r, r[1] - r[0] > 1500 ? 1000 : 500), `${win}<path class="l-pur" d="${this._path(s, a, b, ...r)}"/>`); }
    if (!plots.length) return none();
    const xs = [], d = new Date(a); d.setMinutes(0, 0, 0); d.setHours(0); const step = this._range > 24 ? 24 : 6;
    for (; d < b; d.setHours(d.getHours() + step)) { const q = (d - a) / (b - a); if (q > 0.05 && q < 0.96) xs.push(`<span style="left:${q * 100}%">${step === 24 ? new Intl.DateTimeFormat(this._lang, { weekday: "short" }).format(d) : this._time(d)}</span>`); }
    return `${head}<div class="legend"><span><i class="k"></i>${t.actual}</span>${target.length ? `<span><i class="k t"></i>${t.target}</span>${p.stats.heating.length ? `<span><i class="k h"></i>${t.legendHeat}</span>` : ""}` : ""}${room.contacts.length ? `<span><i class="k w"></i>${t.legendWindow}</span>` : ""}</div><div class="charts" data-chart="${esc(room.id)}"><p class="read">${this._summary(p)}</p>${plots.join("")}<div class="xs">${xs.join("")}</div></div></section>`;
  }
  _summary(p) { return `${this.t.avg} <b>${this._deg(p.stats.temp)}</b>, min. <b>${this._deg(p.stats.min)}</b>, max. <b>${this._deg(p.stats.max)}</b>`; }
  _hover(e) {
    const box = e?.composedPath().find((x) => x.classList?.contains("charts")), area = box?.querySelector(".area");
    if (!area) { if (this._lit) { this._lit = false; this._wrap.querySelectorAll(".cross").forEach((x) => { x.hidden = true; }); const room = this._registry?.rooms.find((r) => r.id === this._room), p = room && this._past(room), read = this._wrap.querySelector(".read"); if (p && read) read.innerHTML = this._summary(p); } return; }
    const room = this._registry.rooms.find((r) => r.id === box.dataset.chart), p = room && this._past(room); if (!p) return;
    const rect = area.getBoundingClientRect(), q = clamp((e.clientX - rect.left) / rect.width, 0, 1), when = p.start + q * (p.end - p.start), t = this.t, bit = (s, l, f) => { const v = at(s, when); return v == null ? "" : `${l} <b>${f(v)}</b>`; };
    this._lit = true; box.querySelectorAll(".cross").forEach((x) => { x.hidden = false; x.style.left = `${q * 100}%`; });
    box.querySelector(".read").innerHTML = [`<b>${this._time(when, true)}</b>`, bit(p.temp, t.actual, (x) => this._deg(x)), bit(p.target, t.target, (x) => this._deg(x)), bit(p.valve, t.valve, (x) => this._pct(x)), bit(p.hum, t.humidity, (x) => this._pct(x)), bit(p.purity, t.airQ, (x) => `${this._n(x)} ppm`)].filter(Boolean).join(" · ");
  }

  _drawAnalysis(live) {
    const t = this.t, parts = [["comfort", this._comfort(live)]], heated = live.filter(([r]) => r.climate).map(([r]) => [r, this._past(r)]).filter(([, p]) => p), any = heated.length;
    if (!any) { parts.push(["rank", `${this._sec("rank", t.rank, { range: true })}<p class="sub">${this._historyState()}</p></section>`]); return parts; }
    const table = (rows, all) => { const cols = all.filter(([, get]) => rows.some(([, p]) => get(p.stats) != null)); return `<div class="scroll"><table><thead><tr><th scope="col">${t.room}</th>${cols.map(([h]) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(([r, p]) => `<tr><td>${esc(r.name)}</td>${cols.map(([, get, show]) => { const x = get(p.stats); return `<td>${x == null ? "<small>–</small>" : show(x)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`; };
    const rads = heated.filter(([r]) => !r.floor), floors = heated.filter(([r]) => r.floor).map(([r]) => r.name), shares = rads.filter(([, p]) => p.stats.share != null).sort((a, b) => b[1].stats.share - a[1].stats.share), top = Math.max(0.1, ...shares.map(([, p]) => p.stats.share));
    const rated = rads.filter(([, p]) => p.stats.up != null || p.stats.down != null), contacts = live.some(([r]) => r.contacts.length), idle = shares.length && shares[0][1].stats.share < 0.0005, floorHint = floors.length ? `<p class="hint">${esc(t.floorInfo(floors.join(", ")))}</p>` : "";
    const owner = this._rangeOwner(["compare", ...(shares.length ? ["rank"] : []), ...(rated.length ? ["rates"] : []), ...(contacts ? ["airing"] : [])]);
    parts.push(["compare", `${this._sec("compare", t.compare, { sub: t.compareInfo, range: owner === "compare" })}${table(heated, [[`${t.avg}<br>°C`, (s) => s.temp, (x) => this._n(x, 1)], [`${t.dev}<br>°C`, (s) => s.dev, (x) => this._signed(x)], [`${t.swing}<br>°C`, (s) => s.swing, (x) => this._n(x, 1)], [`${t.humidity}<br>%`, (s) => s.hum, (x) => this._n(x)]])}${shares.length ? "" : floorHint}</section>`]);
    if (shares.length) parts.push(["rank", `${this._sec("rank", t.rank, { sub: idle ? esc(t.noHeat(shares.map(([r]) => r.name).join(", "))) : t.rankSub, range: owner === "rank" })}${idle ? "" : shares.map(([r, p]) => `<button class="bar" data-room="${esc(r.id)}"><span>${esc(r.name)}</span><i style="width:${(p.stats.share / top) * 100}%"></i><b>${this._share(p.stats.share)}</b></button>`).join("")}${floorHint}</section>`]);
    if (rated.length) parts.push(["rates", `${this._sec("rates", t.rates, { sub: t.compareSub, range: owner === "rates" })}${table(rated, [[`${t.warmUp}<br>${t.perHour}`, (s) => s.up, (x) => `+${this._rate(x)}`], [`${t.coolDown}<br>${t.perHour}`, (s) => s.down, (x) => `−${this._rate(x)}`]])}</section>`]);
    if (contacts) { const all = live.flatMap(([r]) => (this._past(r)?.stats.airing || []).map((e) => ({ ...e, room: r.name }))).sort((a, b) => b.start - a.start); parts.push(["airing", `${this._sec("airing", t.airing, { count: all.length, range: owner === "airing" })}${this._airing(all, 8)}</section>`]); }
    return parts;
  }
  _comfort(live) {
    const t = this.t, lim = this._lim(), pts = live.filter(([, v]) => v.cur != null && v.hum != null), head = this._sec("comfort", t.comfortTitle);
    if (!pts.length) return `${head}<p class="sub">${t.comfortNone}</p></section>`;
    const T = pts.map(([, v]) => v.cur), H = pts.map(([, v]) => v.hum), x0 = Math.floor(Math.min(lim.t0, ...T) * 2 - 1) / 2, x1 = Math.ceil(Math.max(lim.t1, ...T) * 2 + 1) / 2, y0 = Math.max(0, Math.floor((Math.min(lim.h0, ...H) - 2) / 5) * 5), y1 = Math.min(100, Math.ceil((Math.max(lim.h1, ...H) + 2) / 5) * 5);
    const X = (x) => ((x - x0) / (x1 - x0)) * 100, Y = (y) => 100 - ((y - y0) / (y1 - y0)) * 100, xs = [], ys = [], width = Math.max(200, (this._wrap.clientWidth || 360) - 82), height = 340;
    const sx = x1 - x0 > 8 ? 2 : x1 - x0 > 4 ? 1 : 0.5, sy = y1 - y0 > 45 ? 10 : 5;
    for (let x = Math.ceil(x0 / sx) * sx; x <= x1; x += sx) xs.push(x); for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) ys.push(y);
    // The dot marks the exact value. Its number sits beside it, wherever nothing is covered.
    const marks = pts.map(([r, v], i) => ({ r, v, no: i + 1, x: (X(v.cur) / 100) * width, y: (Y(v.hum) / 100) * height, out: v.cur < lim.t0 || v.cur > lim.t1 || v.hum < lim.h0 || v.hum > lim.h1 }));
    const crowd = (m) => marks.filter((o) => Math.hypot(o.x - m.x, o.y - m.y) < 45).length, placed = [];
    for (const m of [...marks].sort((a, b) => crowd(b) - crowd(a))) {
      let best = null;
      for (const radius of [19, 26, 34, 44, 56]) for (let k = 0; k < 16; k++) {
        const w = (k * Math.PI) / 8 - Math.PI / 4, lx = m.x + Math.cos(w) * radius, ly = m.y + Math.sin(w) * radius; if (lx < 12 || ly < 12 || lx > width - 12 || ly > height - 12) continue;
        let cost = radius;
        for (const o of marks) if (Math.hypot(o.x - lx, o.y - ly) < 18) cost += 200;
        for (const q of placed) { if (Math.hypot(q.lx - lx, q.ly - ly) < 24) cost += 300; if (crosses(m.x, m.y, lx, ly, q.x, q.y, q.lx, q.ly)) cost += 120; }
        for (const o of marks) if (o !== m && Math.hypot(o.x - m.x, o.y - m.y) > 3 && nearLine(o.x, o.y, m.x, m.y, lx, ly) < 6) cost += 80;
        if (!best || cost < best.cost) best = { cost, lx, ly };
      }
      Object.assign(m, best || { lx: m.x, ly: m.y }); placed.push(m);
    }
    const pc = (v, all) => `${((v / all) * 100).toFixed(2)}%`, sel = marks.find((m) => m.r.id === this._pick);
    const guides = sel ? `<i class="gx" style="left:${pc(sel.x, width)};top:${pc(sel.y, height)}"></i><i class="gy" style="top:${pc(sel.y, height)};width:${pc(sel.x, width)}"></i><span class="gv x" style="left:${pc(sel.x, width)}">${this._n(sel.v.cur, 1)}°</span><span class="gv y" style="top:${pc(sel.y, height)}">${this._pct(sel.v.hum)}</span>` : "";
    const dots = `<svg class="lead p" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">${xs.map((x) => `<path class="gridl" d="M${(X(x) / 100) * width} 0V${height}"/>`).join("")}${ys.map((y) => `<path class="gridl" d="M0 ${(Y(y) / 100) * height}H${width}"/>`).join("")}${marks.map((m) => `<path class="to" d="M${m.x.toFixed(1)} ${m.y.toFixed(1)}L${m.lx.toFixed(1)} ${m.ly.toFixed(1)}"/>`).join("")}</svg>${guides}${marks.map((m) => `<i class="exact ${m.out ? "out" : ""} ${m === sel ? "sel" : ""}" style="left:${pc(m.x, width)};top:${pc(m.y, height)}"></i>`).join("")}${marks.map((m) => `<button class="pt" style="left:${pc(m.lx, width)};top:${pc(m.ly, height)}" data-pick="${esc(m.r.id)}" data-key="pt-${m.no}" aria-pressed="${m === sel}" aria-label="${esc(`${m.r.name}: ${this._deg(m.v.cur)}, ${this._pct(m.v.hum)}`)}"><b>${m.no}</b></button>`).join("")}`;
    const key = `<ul class="key">${marks.map((m) => `<li class="${m === sel ? "sel" : ""}"><button data-room="${esc(m.r.id)}"><b class="no ${m.out ? "out" : ""}">${m.no}</b><span>${esc(m.r.name)}</span><em>${this._deg(m.v.cur)} · ${this._pct(m.v.hum)}</em></button></li>`).join("")}</ul>`;
    const missing = live.filter(([, v]) => v.hum == null).map(([r]) => r.name);
    return `${head}<p class="sub">${t.comfortSub}</p><div class="field"><div class="zone" style="left:${X(lim.t0)}%;right:${100 - X(lim.t1)}%;top:${Y(lim.h1)}%;bottom:${100 - Y(lim.h0)}%"></div>${ys.map((y) => `<span class="y" style="top:${Y(y)}%">${y} %</span>`).join("")}${xs.filter((x) => sx >= 1 || Number.isInteger(x)).map((x) => `<span class="x" style="left:${X(x)}%">${x}°</span>`).join("")}${dots}</div>${key}${missing.length ? `<p class="hint">${esc(t.comfortMissing(missing.join(", ")))}</p>` : ""}</section>`;
  }

  /* ---------- actions ---------- */
  _click(e) {
    const el = e.target.closest?.("button"); if (!el || el.disabled) return; const d = el.dataset;
    if (d.fold) { this._fold[d.fold] = !this._isShut(d.fold); try { localStorage.setItem(FOLD_KEY, JSON.stringify(this._fold)); } catch { /* not stored */ } this._draw(); }
    else if (d.view) { this._view = d.view; this._draw(); }
    else if (d.range) { this._range = Number(d.range); this._loadHistory(); this._draw(); }
    else if (d.act === "notes") { this._allNotes = !this._allNotes; this._draw(); }
    else if (d.act === "back") { const id = this._room; this._room = null; this._draw(); this._wrap.querySelector(`[data-key="r-${CSS.escape(id)}"]`)?.focus({ preventScroll: true }); this._wrap.querySelector(`[data-key="r-${CSS.escape(id)}"]`)?.scrollIntoView({ block: "nearest" }); }
    else if (d.pick) { this._pick = this._pick === d.pick ? null : d.pick; this._draw(); }
    else if (d.room) { this._room = d.room; this._draw(); if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: "start" }); this._wrap.querySelector("[data-act=back]")?.focus({ preventScroll: true }); }
    else if (d.step) this._setTarget(d.id, Number(d.step));
    else if (d.mode) this._call("climate", "set_hvac_mode", { entity_id: this._room, hvac_mode: d.mode });
    else if (d.preset) this._call("climate", "set_preset_mode", { entity_id: this._room, preset_mode: this._state(this._room)?.attributes.preset_mode === d.preset ? "none" : d.preset });
    else if (d.toggle) this._call("switch", "toggle", { entity_id: d.toggle });
    else if (d.info) this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: d.info } }));
  }
  /** Collects quick taps and sends one value, because every write is a radio message to the thermostat. */
  _setTarget(id, dir) {
    const a = this._state(id)?.attributes || {}, step = num(a.target_temp_step) || 0.5, old = this._pending.get(id), base = old?.value ?? num(a.temperature); if (base == null) return;
    clearTimeout(old?.timer); const value = clamp(Math.round((base + dir * step) / step) * step, num(a.min_temp) ?? 5, num(a.max_temp) ?? 30), entry = { value };
    const release = () => { if (this._pending.get(id) === entry) { this._pending.delete(id); this._schedule(); } };
    entry.timer = setTimeout(async () => { const ok = await this._call("climate", "set_temperature", { entity_id: id, temperature: value }); setTimeout(release, ok ? 3000 : 0); }, 900);
    this._pending.set(id, entry); this._draw();
  }
  async _call(domain, service, data) {
    try { await this._hass.callService(domain, service, data); return true; }
    catch (error) { console.warn(`${CARD_TYPE}:`, error); this._toastEl.textContent = this.t.failed; this._toastEl.hidden = false; clearTimeout(this._toastTimer); this._toastTimer = setTimeout(() => { this._toastEl.hidden = true; }, 5000); return false; }
  }
}

if (globalThis.customElements && !customElements.get(CARD_TYPE)) {
  customElements.define(CARD_TYPE, BoschSmartHomeClimateCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: CARD_TYPE, name: "Bosch Smart Home Climate Card", description: "Heizung, Feuchte und Luftqualität für Bosch Smart Home / Heating, humidity and air quality for Bosch Smart Home", preview: true, documentationURL: `https://github.com/M-Rapske/${CARD_TYPE}` });
  console.info(`%c ${CARD_TYPE} ${VERSION}`, "font-weight:bold");
}
