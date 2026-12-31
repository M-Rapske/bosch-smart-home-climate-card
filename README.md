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

[Deutsch](https://github.com/M-Rapske/bosch-smart-home-climate-card/blob/main/README.de.md) · **English**

# Bosch Smart Home Climate Card

Heating, humidity and air quality for **Bosch Smart Home** in one card. Made for the **[boschshc-hass](https://github.com/tschamm/boschshc-hass)** integration by tschamm and mosandlt. The card only uses values provided by Bosch.

> Unofficial community project, not affiliated with or endorsed by Bosch.

![Rooms](images/en/rooms.png)

![Analysis](images/en/analysis.png)

![Room details](images/en/room.png)

All images show made-up sample data.

## Installation with HACS

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=M-Rapske&repository=bosch-smart-home-climate-card&category=plugin)

1. Open **HACS** and search for **Bosch Smart Home Climate Card**.
2. Open the entry and select **Download**.
3. Reload the page.

Not in the search results yet? Reload the HACS data, or add `https://github.com/M-Rapske/bosch-smart-home-climate-card` under **HACS → ⋮ → Custom repositories** with type **Dashboard**.

If HACS does not register the resource itself, add it under **Settings → Dashboards → ⋮ → Resources** as a **JavaScript module**:

```text
/hacsfiles/bosch-smart-home-climate-card/bosch-smart-home-climate-card.js
```

### Without HACS

Copy `bosch-smart-home-climate-card.js` to `/config/www/` and add `/local/bosch-smart-home-climate-card.js` as a **JavaScript module**. If you switch to HACS later, remove that entry. Otherwise the old version may stay active.

## Requirements

- Home Assistant 2024.8 or later, set to °C
- A current version of [boschshc-hass](https://github.com/tschamm/boschshc-hass). The Bosch integration built into Home Assistant is not sufficient.
- For history and analysis the recorder must record the Bosch entities (default).

## Features

- **Rooms:** actual and target temperature, humidity, valve, air quality, next scheduled change and a 24-hour history. The target can be changed directly.
- **Worth a look:** window open while heating, room not warming up, too humid for a while, stale air, valve faults, low batteries and more. The most urgent comes first.
- **Room details:** mode, boost, history over 24 hours or 7 days, Twinguard rating, dew point and mould limit, airings with their effect, devices and settings.
- **Analysis:** comfort, difference from target and variation of all rooms. For radiators also heating share, warming up and cooling down.
- Floor heating, heating circuits and hot water where available
- Sections fold by tapping their title to save space. The card remembers this per browser.
- Light and dark, visual editor
- English, German, Dutch, French, Italian, Spanish and Polish, following the language of your Home Assistant profile. Other languages see English.

## Configuration

```yaml
type: custom:bosch-smart-home-climate-card
```

| Option | Default | Meaning |
|---|---|---|
| `title` | `Room climate` | Heading |
| `view` | `rooms` | Start view: `rooms` or `analysis` |
| `entity` | – | Show only this room, e.g. `climate.living_room` |
| `exclude` | – | List of `climate` entities to hide |
| `ignore_contacts` | – | List of contacts that do not count as windows, e.g. interior doors |
| `collapsed` | – | List of sections that start folded: `notes`, `rooms`, `system`, `comfort`, `compare`, `rank`, `rates`, `airing`, `history`, `air`, `moisture`, `behaviour`, `devices`, `settings` |
| `temp_min`, `temp_max` | `19`, `23` | Target range for temperature in °C |
| `humidity_min`, `humidity_max` | `40`, `60` | Target range for humidity in % |

If a Twinguard provides its own comfort range, that range applies to the hints and the humidity chart of its room.

### Entities used

| Area | Entities of the integration |
|---|---|
| Heating | Room climate, call for heat, next target temperature, schedule override, sustained ventilation, valve, valve position, valve motor state |
| Climate | Temperature, humidity, floor temperature |
| Twinguard | Air purity, air quality, ratings, description, comfort range |
| Windows | Door and window contacts, open doors and windows |
| Devices | Battery, battery level, signal strength, Zigbee routing quality |
| Settings | Offset, temperature drop, regulation algorithm, child lock, silent mode, humidity warning, display, heater and valve type, eco and comfort |
| System | Heating circuits, hot water |

Battery level and signal strength are disabled by default in the integration. The temperature drop has to be switched on in its options.

## Good to know

- **Assign rooms:** give window contacts, thermostats and Twinguards an area in Home Assistant. Otherwise the card can only match them by the room name in the device name.
- **Mould limit:** calculated from temperature and humidity. On surfaces below this value the air reaches 80 % relative humidity. Bosch does not measure the wall temperature.
- **Heating share is not consumption:** it shows how long a room called for heat, not how much energy it used. It only appears for rooms with a radiator valve.
- **Floor heating:** Bosch does not reliably report whether it is heating. The card shows how well the room holds its target instead.
- **Cooling down** also depends on the weather. Compare rooms over the same period.
- **Air purity** is a Bosch value, not a CO₂ reading.
- **Target temperature:** several quick taps are combined into one command. Bosch accepts no value while heating is off or boosting.

## Preview without Home Assistant

`index.html` shows the card with simulated data (`python3 -m http.server`).

## Translations

All texts are in `TEXT` in `bosch-smart-home-climate-card.js`. German is the original and English is maintained alongside it. The other languages were translated with AI assistance. Corrections are welcome.

## License

[MIT](LICENSE)
