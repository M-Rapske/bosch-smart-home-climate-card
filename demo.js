// Example home for the preview. All values are simulated.
const MIN = 60e3, HOUR = 3600e3, STEP = 10 * MIN;
const ROOMS = [
  { n: "Wohnzimmer", k: "wohnzimmer", day: 21.5, night: 18, loss: 0.024, power: 1.5, hum: 50, wall: 1, trv: 2, contact: "Terrassentür", dc: "door" },
  { n: "Bad", k: "bad", day: 22.5, night: 20, loss: 0.03, power: 2.4, hum: 64, wall: 1, trv: 1, contact: "Fenster Bad", floor: 23.4 },
  { n: "Schlafzimmer", k: "schlafzimmer", day: 18.5, night: 17, loss: 0.026, power: 1.4, hum: 56, twin: 1, trv: 1, contact: "Fenster Schlafzimmer", openNow: 42 },
  { n: "Kinderzimmer", k: "kinderzimmer", day: 21, night: 18.5, loss: 0.025, power: 1.5, hum: 54, twin: 1, stale: 1, trv: 1, contact: "Fenster Kinderzimmer" },
  { n: "Büro", k: "buero", day: 21, night: 17, loss: 0.052, power: 0.95, hum: 44, wall: 1, trv: 1, contact: "Fenster Büro", weak: 1 },
  { n: "Küche", k: "kueche", day: 20, night: 18, loss: 0.022, power: 1.3, trv: 1, contact: "Fenster Küche", low: 1 },
];
const lang = new URLSearchParams(location.search).get("lang") || "de", de = lang === "de";

if (!de) { const names = { wohnzimmer: ["Living room", "Patio door"], bad: ["Bathroom", "Bathroom window"], schlafzimmer: ["Bedroom", "Bedroom window"], kinderzimmer: ["Kids room", "Kids room window"], buero: ["Office", "Office window"], kueche: ["Kitchen", "Kitchen window"] }; for (const r of ROOMS) [r.n, r.contact] = names[r.k]; }

export function createDemo(card, dark) {
  const now = Date.now(), start = now - 7 * 24 * HOUR, history = {}, states = {}, entities = {}, devices = {}, areas = {};
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  const iso = (t) => new Date(t).toISOString();
  const add = (id, device, state, attributes = {}, translation_key, changed = now - HOUR) => { states[id] = { entity_id: id, state: String(state), attributes, last_changed: iso(changed), last_updated: iso(changed) }; entities[id] = { entity_id: id, platform: "bosch_shc", device_id: device, translation_key }; };
  const dev = (id, name, model, area_id) => { devices[id] = { id, name, model, area_id }; return id; };
  const log = (id, t, s, a) => { const l = (history[id] ||= []), p = l.at(-1); if (!p || p.s !== String(s) || a) l.push({ s: String(s), lu: t / 1000, ...(a ? { a } : {}) }); };
  const sensor = (id, d, v, unit, dc, tk, name) => add(id, d, v, { unit_of_measurement: unit, device_class: dc, friendly_name: `${devices[d].name} ${name}` }, tk);

  for (const r of ROOMS) {
    areas[r.k] = { area_id: r.k, name: r.n };
    const c = `climate.${r.k}`, main = dev(`rcc_${r.k}`, r.n, "ROOM_CLIMATE_CONTROL", r.k), at = (t) => { const h = new Date(t).getHours(); return h >= 6 && h < 22 ? r.day : r.night; };
    let temp = r.day - 0.4, hum = r.hum || 50, pur = 700, valve = 0, target, heat, open = false;
    for (let t = start; t <= now; t += STEP) {
      const d = new Date(t), h = d.getHours() + d.getMinutes() / 60, outside = 3 + 3 * Math.sin(((h - 9) / 24) * 2 * Math.PI);
      const aired = (h >= 7.5 && h < 7.8) || (r.k !== "buero" && h >= 19.2 && h < 19.5 && now - t > 3 * HOUR), was = open;
      open = r.openNow ? aired || now - t < r.openNow * MIN : aired; target = at(t);
      heat = !open && temp < target + (heat ? 0.2 : -0.2); valve = heat ? Math.round(Math.min(100, Math.max(15, r.weak && target === r.day ? 100 : (target - temp) * 55 + 22)) / 5) * 5 : 0;
      temp += ((heat ? (valve / 100) * r.power * 1.6 : 0) - r.loss * (temp - outside)) / 6 - (open ? (r.openNow && now - t < HOUR ? 0.55 : 0.9) : 0) + rnd() * 0.04;
      if (r.weak && temp > 18.4) temp = 18.4 + rnd() * 0.06;
      hum += (((r.hum || 50) - hum) * 0.09) + rnd() * 0.8 - (open ? (hum - 39) * 0.35 : 0) + (r.k === "bad" && ((h >= 6.6 && h < 7) || (h >= 18 && h < 18.4)) ? 9 : 0);
      pur += open ? -(pur - 480) * 0.7 : r.stale ? 26 : (720 - pur) * 0.05; pur = Math.min(pur, 1850);
      const T = Math.round(temp * 10) / 10, H = Math.round(hum), a = { current_temperature: T, temperature: target, hvac_action: heat ? "heating" : "idle" };
      const last = history[c]?.at(-1)?.a; if (!last || last.current_temperature !== T || last.temperature !== target || last.hvac_action !== a.hvac_action) log(c, t, "auto", a);
      log(`sensor.${r.k}_temp`, t, T); log(`sensor.${r.k}_hum`, t, H); log(`sensor.${r.k}_valve`, t, valve); log(`sensor.${r.k}_pur`, t, Math.round(pur / 10) * 10);
      if (open !== was || t === start) log(`binary_sensor.${r.k}_contact`, t, open ? "on" : "off");
    }
    const a = history[c].at(-1).a, H = Number(history[`sensor.${r.k}_hum`].at(-1).s), P = Number(history[`sensor.${r.k}_pur`].at(-1).s), next = new Date(now); next.setMinutes(0, 0, 0);
    do next.setHours(next.getHours() + 1); while (at(next.getTime()) === at(now));
    add(c, main, "auto", { friendly_name: r.n, ...a, hvac_modes: ["auto", "heat", "off"], preset_modes: ["none", "boost"], preset_mode: "none", min_temp: 5, max_temp: 30, target_temp_step: 0.5 }, "room_climate_control");
    add(`binary_sensor.${r.k}_demand`, main, a.hvac_action === "heating" ? "on" : "off", {}, "call_for_heat");
    add(`binary_sensor.${r.k}_override`, main, r.k === "wohnzimmer" ? "on" : "off", {}, "schedule_override_active");
    sensor(`sensor.${r.k}_next`, main, at(next.getTime()), "°C", "temperature", "next_setpoint_temperature", "Nächste Solltemperatur"); states[`sensor.${r.k}_next`].attributes.next_change_at = next.toISOString();
    for (let i = 1; i <= r.trv; i++) {
      const d = dev(`trv_${r.k}_${i}`, `${de ? "Heizkörperthermostat" : "Radiator thermostat"} ${r.n}${r.trv > 1 ? ` ${i}` : ""}`, "TRV_GEN2", r.k), v = i > 1 ? `sensor.${r.k}_valve_${i}` : `sensor.${r.k}_valve`;
      if (i > 1) history[v] = history[`sensor.${r.k}_valve`];
      sensor(v, d, history[`sensor.${r.k}_valve`].at(-1).s, "%", undefined, "valve_tappet", "Ventilposition"); sensor(`sensor.${r.k}_trv_temp_${i}`, d, a.current_temperature + 0.6, "°C", "temperature", undefined, "Temperatur");
      add(`sensor.${r.k}_motor_${i}`, d, "valve_adaption_successful", {}, "valve_tappet_state"); add(`binary_sensor.${r.k}_batt_${i}`, d, r.low ? "on" : "off", { device_class: "battery" });
      add(`sensor.${r.k}_signal_${i}`, d, "good", {}, "communication_quality");
      add(`number.${r.k}_offset_${i}`, d, -0.5, { friendly_name: `${devices[d].name} Offset`, unit_of_measurement: "°C" }, "offset"); add(`switch.${r.k}_lock_${i}`, d, r.k === "kinderzimmer" ? "on" : "off", { friendly_name: `${devices[d].name} ${de ? "Kindersicherung" : "Child lock"}` }, "child_lock");
    }
    if (r.wall) { const d = dev(`wall_${r.k}`, `${de ? "Raumthermostat" : "Room thermostat"} ${r.n}`, "RTH2_230", r.k); sensor(`sensor.${r.k}_temp`, d, a.current_temperature, "°C", "temperature", undefined, "Temperatur"); sensor(`sensor.${r.k}_hum`, d, H, "%", "humidity", undefined, "Luftfeuchtigkeit"); if (r.floor) sensor(`sensor.${r.k}_floor`, d, r.floor, "°C", "temperature", "floor_temperature", "Fußbodentemperatur"); }
    if (r.twin) {
      const d = dev(`twin_${r.k}`, `Twinguard ${r.n}`, "TWINGUARD", r.k), pr = P > 1500 ? "BAD" : P > 1000 ? "MEDIUM" : "GOOD";
      sensor(`sensor.${r.k}_temp`, d, a.current_temperature + 0.4, "°C", "temperature", undefined, "Temperatur"); sensor(`sensor.${r.k}_hum`, d, H, "%", "humidity", undefined, "Luftfeuchtigkeit"); sensor(`sensor.${r.k}_pur`, d, P, "ppm", undefined, "purity", "Luftreinheit");
      add(`sensor.${r.k}_air`, d, pr, { rating_description: pr === "GOOD" ? "OK" : "STUFFY" }, "air_quality"); add(`sensor.${r.k}_purr`, d, pr, {}, "purity_rating"); add(`sensor.${r.k}_tr`, d, a.current_temperature < 17 ? "MEDIUM" : "GOOD", {}, "temperature_rating"); add(`sensor.${r.k}_hr`, d, "GOOD", {}, "humidity_rating");
    }
    const d = dev(`swd_${r.k}`, r.contact, "SWD2", r.k); add(`binary_sensor.${r.k}_contact`, d, open ? "on" : "off", { device_class: r.dc || "window", friendly_name: r.contact }, undefined, open ? now - (r.openNow || 5) * MIN : now - 3 * HOUR);
  }
  const words = de ? { on: "Offen", off: "Geschlossen", good: "Gut" } : { on: "Open", off: "Closed", good: "Good" };
  const make = () => ({
    states: { ...states }, entities, devices, areas, language: lang, locale: { language: lang }, themes: { darkMode: dark() },
    formatEntityState: (s) => (Number.isFinite(Number(s.state)) ? `${new Intl.NumberFormat(lang).format(Number(s.state))} ${s.attributes.unit_of_measurement || ""}` : words[s.state] || s.state),
    callWS: async ({ start_time, entity_ids }) => { await new Promise((r) => setTimeout(r, 150)); const from = Date.parse(start_time) / 1000; return Object.fromEntries(entity_ids.map((id) => { const l = history[id] || [], i = l.findLastIndex((p) => p.lu <= from); return [id, l.slice(Math.max(0, i))]; })); },
    callService: async (domain, service, data) => {
      const s = states[data.entity_id], a = { ...s.attributes }; let { state } = s;
      if (service === "set_temperature") a.temperature = data.temperature; if (service === "set_hvac_mode") { state = data.hvac_mode; if (state === "off") a.hvac_action = "off"; } if (service === "set_preset_mode") a.preset_mode = data.preset_mode; if (service === "toggle") state = state === "on" ? "off" : "on";
      if (domain === "climate" && state !== "off") a.hvac_action = a.preset_mode === "boost" || a.temperature > a.current_temperature ? "heating" : "idle";
      states[data.entity_id] = { ...s, state, attributes: a }; card.hass = make();
    },
  });
  card.hass = make(); return () => { card.hass = make(); };
}
