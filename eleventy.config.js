import { MONTH_NAMES_FULL, MONTHLY_POLLEN_INTENSITY } from "./src/_data/constants/seasonalCalendar.js";
import { POLLEN_TYPES } from "./src/_data/constants/pollen.js";

const LEVEL_WORDS = { none: "nulo", low: "bajo", moderate: "moderado", high: "alto", very_high: "muy alto", extreme: "extremo" };
const RANK = { none: 0, low: 1, moderate: 2, high: 3, very_high: 4, extreme: 5 };
const MONTHS_LOWER = MONTH_NAMES_FULL.map((m) => m.toLowerCase());

/**
 * "de abril a julio", "en mayo", "de diciembre a marzo": the months of a
 * 12-month level series at moderate or above, as runs that may wrap the year.
 * null when no month reaches moderate.
 */
function seasonSpan(series) {
  const on = series.map((l) => RANK[l] >= 2);
  if (!on.some(Boolean)) return null;
  if (on.every(Boolean)) return "todo el año";
  // Start just after an "off" month so a December-March run stays whole.
  const start = (on.lastIndexOf(false) + 1) % 12;
  const runs = [];
  for (let k = 0; k < 12; k++) {
    const i = (start + k) % 12;
    if (!on[i]) continue;
    const last = runs[runs.length - 1];
    if (last && (last.end + 1) % 12 === i) last.end = i;
    else runs.push({ from: i, end: i });
  }
  const words = runs.map((r) => (r.from === r.end ? `en ${MONTHS_LOWER[r.from]}` : `de ${MONTHS_LOWER[r.from]} a ${MONTHS_LOWER[r.end]}`));
  return words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} y ${words[words.length - 1]}`;
}

const MONTHS_EN = ["January","February","March","April","May","June",
                   "July","August","September","October","November","December"];
const LEVEL_EN = { none: "None", low: "Low", moderate: "Moderate", high: "High", very_high: "Very high", extreme: "Extreme" };

/** English seasonSpan: "from April to July", "in June", "from December to March". */
function seasonSpanEn(series) {
  const on = series.map((l) => RANK[l] >= 2);
  if (!on.some(Boolean)) return null;
  if (on.every(Boolean)) return "all year";
  const start = (on.lastIndexOf(false) + 1) % 12;
  const runs = [];
  for (let k = 0; k < 12; k++) {
    const i = (start + k) % 12;
    if (!on[i]) continue;
    const last = runs[runs.length - 1];
    if (last && (last.end + 1) % 12 === i) last.end = i;
    else runs.push({ from: i, end: i });
  }
  const words = runs.map((r) => (r.from === r.end ? `in ${MONTHS_EN[r.from]}` : `from ${MONTHS_EN[r.from]} to ${MONTHS_EN[r.end]}`));
  return words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

function fechaLarga(isoDate) {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  return `${d} de ${MONTHS_LOWER[m - 1]} de ${y}`;
}

const WEEKDAYS_SHORT = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

export default function (eleventyConfig) {
  // Static assets copied as-is to the output root
  eleventyConfig.addPassthroughCopy("src/*.{png,txt,svg}");
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  eleventyConfig.addPassthroughCopy("src/assets/fonts");
  eleventyConfig.addPassthroughCopy("src/assets/*.svg");
  eleventyConfig.addPassthroughCopy("src/assets/img");
  eleventyConfig.addPassthroughCopy("src/assets/js");

  // "de abril a julio" / "from April to July": the months of a 12-level
  // series at moderate or above (the calendar tools' static summaries).
  eleventyConfig.addFilter("temporadaEs", (series) => seasonSpan(series));
  eleventyConfig.addFilter("seasonSpanEn", (series) => seasonSpanEn(series));
  // The peak of a season, only when it says something: the series reaches
  // high or more, and in fewer months than the season lasts. Otherwise null
  // ("moderate from April to October, peaking April to October" says nothing).
  // Months come in season order, so a December-February run reads that way.
  eleventyConfig.addFilter("seasonPeak", (series, lang = "es") => {
    const r = series.map((l) => RANK[l] ?? 0);
    const top = Math.max(...r);
    const on = r.filter((x) => x >= 2).length;
    const hits = r.filter((x) => x === top).length;
    if (top < 3 || hits >= on) return null;
    const start = (r.findIndex((x, i) => x < 2 && r[(i + 1) % 12] >= 2) + 1) % 12;
    const names = lang === "en" ? MONTHS_EN : MONTHS_LOWER;
    const months = [];
    for (let k = 0; k < 12; k++) { const i = (start + k) % 12; if (r[i] === top) months.push(names[i]); }
    const and = lang === "en" ? " and " : " y ";
    return months.length < 2 ? months.join("") : `${months.slice(0, -1).join(", ")}${and}${months[months.length - 1]}`;
  });

  // ["Gramíneas", "Olivo", "Abedul"] -> "Gramíneas, olivo y abedul": a list
  // that opens a sentence, the way the calendar tool writes its sources.
  eleventyConfig.addFilter("sentenceList", (names, and) => {
    const n = names.map((x, i) => (i ? x.toLowerCase() : x));
    return n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")}${and}${n[n.length - 1]}`;
  });
  // A calendarTool.js row ("0012332100-0") back to level words, for the
  // filters above. "-" (no data) counts as off: it never makes a season.
  eleventyConfig.addFilter("rowLevels", (row) =>
    [...row].map((c) => ({ 1: "low", 2: "moderate", 3: "high", 4: "very_high" })[c] ?? "none"));

  // "/polen-madrid.html" -> "/polen-madrid", "/index.html" -> "/"
  eleventyConfig.addFilter("extensionless", (url) =>
    url.replace(/index\.html$/, "").replace(/\.html$/, ""),
  );

  // "2026-08-03" -> "3 de agosto de 2026"
  eleventyConfig.addFilter("fechaEs", (isoDate) => {
    const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
    return `${d} de ${MONTH_NAMES_FULL[m - 1].toLowerCase()} de ${y}`;
  });

  // "2026-08-03" -> "lun"
  eleventyConfig.addFilter("diaSemana", (isoDate) => {
    return WEEKDAYS_SHORT[new Date(`${isoDate.slice(0, 10)}T12:00:00Z`).getUTCDay()];
  });

  // "2026-08-03" -> "3 ago"
  eleventyConfig.addFilter("diaMes", (isoDate) => {
    const [, m, d] = isoDate.slice(0, 10).split("-").map(Number);
    return `${d} ${MONTH_NAMES_FULL[m - 1].slice(0, 3).toLowerCase()}`;
  });

  // ISO timestamp -> "07:02" in Europe/Madrid
  eleventyConfig.addFilter("horaMadrid", (iso) =>
    new Intl.DateTimeFormat("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(new Date(iso)),
  );

  // Per-city FAQ: unique by city name + predominant pollens. No medical
  // claims, no unsourced figures (brief Parte 5). Returns [{q, a}] where `a`
  // is plain text (safe for both HTML and JSON-LD).
  eleventyConfig.addFilter("cityFaq", (cityName, predomNames) => {
    const predomList = predomNames?.length
      ? predomNames.join(", ")
      : "las gramíneas, el olivo y las cupresáceas";
    return [
      {
        q: `¿Qué pólenes predominan en ${cityName}?`,
        a: `Los de mayor relevancia local son ${predomList}. El calendario polínico de esta página muestra la intensidad orientativa mes a mes para cada tipo.`,
      },
      {
        q: `¿Cada cuánto se actualizan los datos de polen en ${cityName}?`,
        a: "Una vez al día, por la mañana. El valor mostrado es el máximo previsto para el día por tipo de polen, no una medición en tiempo real. La fecha y hora exactas de la última actualización aparecen junto al dato.",
      },
      {
        q: `¿De dónde salen los datos de polen de ${cityName}?`,
        a: "Los niveles de gramíneas, olivo, abedul, aliso, artemisa y ambrosía proceden del modelo CAMS de Copernicus a través de Open-Meteo. Para los tipos sin dato del modelo (ciprés, plátano de sombra, parietaria, arizónicas y alternaria) se muestra una estimación estacional basada en los calendarios de la Red Española de Aerobiología, siempre etiquetada como tal.",
      },
      {
        q: `¿Cuántos días de previsión hay para ${cityName}?`,
        a: "Los días con dato disponible del modelo de polen, incluido hoy — normalmente en torno a cinco. La página nunca muestra días para los que el modelo no ofrece dato.",
      },
    ];
  });

  // The week's worst day by overall level (first one on a tie), and whether
  // every day with data shares today's level. Days with no model value skip.
  eleventyConfig.addFilter("weekPeak", (days) => {
    let peak = null;
    let same = true;
    const first = days.find((d) => d.overallLevel)?.overallLevel;
    for (const d of days) {
      if (!d.overallLevel) continue;
      if (!peak || RANK[d.overallLevel] > RANK[peak.overallLevel]) peak = d;
      if (d.overallLevel !== first) same = false;
    }
    return { peak, same };
  });

  /**
   * The two questions people actually search for a city ("niveles de polen en
   * X hoy", "temporada de polen en X"), answered from this build's data. They
   * lead the city FAQ and its FAQPage markup, which both read this filter, so
   * the visible text and the structured data cannot drift apart.
   *
   * `hoy` is today's aggregated day (null levels when the model has no pollen
   * there). `climatology`, when the city has one, is the CAMS month-by-month
   * table shown on its page, and wins over the national calendar for the six
   * modelled types, because it is about this city and not about Spain.
   */
  eleventyConfig.addFilter("cityFaqHead", (cityName, hoy, predomIds, climatology) => {
    let today;
    if (!hoy || hoy.overallLevel == null) {
      today = `El modelo de polen de Open-Meteo (CAMS) no ofrece previsión para ${cityName}, así que hoy no hay un nivel que mostrar. La página lo indica en lugar de dar un valor que no existe.`;
    } else {
      const porTipo = Object.entries(hoy.pollen)
        .filter(([, p]) => p.level)
        .map(([id, p]) => `${POLLEN_TYPES[id].nameEs.toLowerCase()} ${LEVEL_WORDS[p.level]}`);
      const dom = hoy.dominant
        ? `, con ${POLLEN_TYPES[hoy.dominant].nameEs.toLowerCase()} como tipo dominante`
        : ", sin un tipo dominante: el modelo prevé valores nulos o casi nulos para todos";
      today = `Hoy, ${fechaLarga(hoy.date)}, el nivel general de polen previsto en ${cityName} es ${LEVEL_WORDS[hoy.overallLevel]}${dom}. Por tipo: ${porTipo.join(", ")}. Es el máximo diario previsto por el modelo CAMS de Copernicus a través de Open-Meteo, actualizado cada mañana.`;
    }

    const ids = predomIds?.length ? predomIds : ["grass", "olive", "cypress"];
    const parts = [];
    for (const id of ids) {
      const local = climatology?.[id];
      const series = local
        ? local.map((c) => (c && c.value >= 1 ? c.level : "none"))
        : MONTHLY_POLLEN_INTENSITY[id];
      const span = series && seasonSpan(series);
      if (span) parts.push(`${POLLEN_TYPES[id].nameEs.toLowerCase()} ${span}`);
    }
    const fuente = climatology
      ? `según el modelo CAMS para ${cityName} (media 2023-2025) y, para los demás tipos, el calendario polínico orientativo de España`
      : "según el calendario polínico orientativo de España (Red Española de Aerobiología)";
    const season = parts.length
      ? `Los pólenes con más peso en ${cityName} alcanzan niveles moderados o altos en estos meses, ${fuente}: ${parts.join("; ")}. Fuera de esos meses los niveles suelen ser bajos, y cada año la temporada se adelanta o se retrasa según la meteorología.`
      // Nothing reached moderate: the sentence is about Spain, so it names
      // Spain's calendar even when this city has a model table.
      : "La temporada principal en España va de febrero a julio, con las gramíneas y el olivo como protagonistas de la primavera, según el calendario polínico orientativo de España (Red Española de Aerobiología).";

    return [
      { q: `¿Cuáles son los niveles de polen en ${cityName} hoy?`, a: today },
      { q: `¿Cuándo es la temporada de polen en ${cityName}?`, a: season },
    ];
  });

  /**
   * "March and April" from a 12-month intensity series: the months at the
   * series' own maximum, written out. Used by the /en/ city pages, where a
   * species' peak is the one fact a reader actually wants from the calendar.
   */
  eleventyConfig.addFilter("peakMonthsEn", (series) => {
    const RANK = { none: 0, low: 1, moderate: 2, high: 3, very_high: 4 };
    const NAMES = ["January","February","March","April","May","June",
                   "July","August","September","October","November","December"];
    const top = Math.max(...series.map((l) => RANK[l] ?? 0));
    if (top === 0) return "no month in particular";
    const hits = series.map((l, i) => [l, i]).filter(([l]) => (RANK[l] ?? 0) === top).map(([, i]) => NAMES[i]);
    if (hits.length === 1) return hits[0];
    if (hits.length === 2) return `${hits[0]} and ${hits[1]}`;
    return `${hits.slice(0, -1).join(", ")} and ${hits[hits.length - 1]}`;
  });

  /**
   * Spanish counterpart of peakMonthsEn: "mayo y junio" from a 12-month
   * intensity series. Used by the /alergia-* pages, which unlike the city
   * pages have no free-text season field in pollenInfo.js — the calendar
   * array is the only source for "when", so the FAQ answer derives it here
   * instead of duplicating it by hand per allergen.
   */
  eleventyConfig.addFilter("peakMonths", (series) => {
    const RANK = { none: 0, low: 1, moderate: 2, high: 3, very_high: 4 };
    const NAMES = ["enero","febrero","marzo","abril","mayo","junio",
                   "julio","agosto","septiembre","octubre","noviembre","diciembre"];
    const top = Math.max(...series.map((l) => RANK[l] ?? 0));
    if (top === 0) return "ningún mes en particular";
    const hits = series.map((l, i) => [l, i]).filter(([l]) => (RANK[l] ?? 0) === top).map(([, i]) => NAMES[i]);
    if (hits.length === 1) return hits[0];
    if (hits.length === 2) return `${hits[0]} y ${hits[1]}`;
    return `${hits.slice(0, -1).join(", ")} y ${hits[hits.length - 1]}`;
  });

  // "2026-10-02" -> "Fri" / "Oct 2" (the /en/ forecast table)
  eleventyConfig.addFilter("weekdayEn", (isoDate) =>
    ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(`${isoDate.slice(0, 10)}T12:00:00Z`).getUTCDay()],
  );
  eleventyConfig.addFilter("dayMonthEn", (isoDate) => {
    const [, m, d] = isoDate.slice(0, 10).split("-").map(Number);
    return `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m - 1]} ${d}`;
  });
  // "2026-10-02" -> "Friday, October 2, 2026"
  eleventyConfig.addFilter("longDateEn", (isoDate) =>
    new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
      .format(new Date(`${isoDate.slice(0, 10)}T12:00:00Z`)),
  );
  // ISO timestamp -> "Oct 2, 2026, 05:12 UTC"
  eleventyConfig.addFilter("stampUtcEn", (iso) =>
    new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" })
      .format(new Date(iso)) + " UTC",
  );

  // British date forms for the UK and Ireland pages: "4 Oct", "Sunday 4
  // October 2026", "4 October 2026 at 06:12" (UK time; Ireland shares it).
  eleventyConfig.addFilter("dayMonthGb", (isoDate) => {
    const [, m, d] = isoDate.slice(0, 10).split("-").map(Number);
    return `${d} ${MONTHS_EN[m - 1].slice(0, 3)}`;
  });
  eleventyConfig.addFilter("longDateGb", (isoDate) =>
    new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
      .format(new Date(`${isoDate.slice(0, 10)}T12:00:00Z`)),
  );
  eleventyConfig.addFilter("stampGb", (iso) => {
    const d = new Date(iso);
    const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" }).format(d);
    const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }).format(d);
    return `${day} at ${time}`;
  });

  // 2 -> "2nd", 13 -> "13th"
  eleventyConfig.addFilter("ordinalEn", (n) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  });

  // The week's worst day, as for the Spanish pages.
  eleventyConfig.addFilter("weekPeakEn", (days) => {
    let peak = null;
    let same = true;
    const first = days.find((d) => d.overallLevel)?.overallLevel;
    for (const d of days) {
      if (!d.overallLevel) continue;
      if (!peak || RANK[d.overallLevel] > RANK[peak.overallLevel]) peak = d;
      if (d.overallLevel !== first) same = false;
    }
    return { peak, same };
  });

  /**
   * Everything a UK or Ireland city page says in words, computed from its own
   * data so the visible text and the FAQPage markup cannot drift apart:
   *   - `faq`: [{q, a}] (today, season, grass, source)
   *   - `ranks`: per type, where this city's peak month sits among all the
   *     UK and Ireland cities on the site ("the 3rd highest of 19").
   * `clima` is this city's CAMS 2023-2025 monthly table, `all` every city's,
   * keyed like cityClimatology.json.
   */
  // The UK and Ireland hub answers "is the pollen count high today" for the whole of both countries: the long
  // queries with no city in them (Search Console, Sep–Dec 2026) land on single city pages at positions 15–28.
  // Built from the same CAMS forecast as the city pages; a city with no forecast is left out and counted.
  eleventyConfig.addFilter("ukHubToday", (cities, data, types) => {
    const name = (id) => POLLEN_TYPES[id].nameEn.toLowerCase();
    const ORDER = ["low", "moderate", "high", "very_high", "extreme"];
    const rows = cities
      .map((c) => ({ c, d: data.cities[c.key]?.days?.[0] }))
      .filter((r) => r.d && r.d.overallLevel != null);
    const missing = cities.length - rows.length;
    if (!rows.length) {
      return { answer: `There is no pollen forecast for the ${cities.length} cities today, so this page cannot say. It shows no level rather than a zero.`, date: null };
    }
    const top = rows.reduce((m, r) => Math.max(m, ORDER.indexOf(r.d.overallLevel)), 0);
    const lv = ORDER[top];
    const atTop = rows.filter((r) => r.d.overallLevel === lv);
    const date = rows[0].d.date;
    const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
    const doms = [...new Set(atTop.map((r) => r.d.dominant).filter(Boolean))].filter((id) => types.includes(id));
    const domText = doms.length ? `, led by ${doms.map(name).join(" and ")}` : "";
    const list = (arr) => (arr.length <= 1 ? arr.join("") : `${arr.slice(0, -1).join(", ")} and ${arr[arr.length - 1]}`);
    const names = atTop.map((r) => r.c.name);
    const shown = names.length > 6 ? `${names.slice(0, 6).join(", ")} and ${names.length - 6} more` : list(names);
    const all = atTop.length === rows.length;
    const lead = top >= 2 ? (all ? "Yes." : "Yes, in places.") : top === 1 ? (all ? "Not high: moderate." : "Not high: moderate at most.") : "No.";
    const noData = missing ? ` ${missing} ${missing === 1 ? "city has" : "cities have"} no forecast today.` : "";
    let answer;
    if (all) {
      answer = `${lead} For ${day}, the overall pollen level forecast is ${LEVEL_EN[lv].toLowerCase()} in all ${rows.length} cities${domText}.${noData}`;
    } else {
      answer = `${lead} For ${day}, the highest overall pollen level forecast in the UK and Ireland is ${LEVEL_EN[lv].toLowerCase()}, in ${shown}${domText}. The other ${rows.length - atTop.length} ${rows.length - atTop.length === 1 ? "city is" : "cities are"} lower.${noData}`;
    }
    answer += " This is the highest level the Copernicus CAMS model forecasts for any pollen type during the day; each city's page has the level by type.";
    return { answer, date };
  });

  eleventyConfig.addFilter("ukCityText", (city, today, clima, all, types) => {
    const name = (id) => POLLEN_TYPES[id].nameEn.toLowerCase();
    const peakOf = (series) => Math.max(...series.map((c) => (c ? c.value : 0)));
    const levelSeries = (series) => series.map((c) => (c && c.value >= 1 ? c.level : "none"));
    const peakMonthsOf = (series) => {
      const top = peakOf(series);
      return series.map((c, i) => [c ? c.value : 0, i]).filter(([v]) => top > 0 && v === top).map(([, i]) => MONTHS_EN[i]);
    };

    let todayA;
    if (!today || today.overallLevel == null) {
      todayA = `The CAMS model has no pollen forecast for ${city.name} today, so there is no level to show. The page says so rather than showing a zero.`;
    } else {
      const parts = types
        .filter((id) => today.pollen[id]?.level)
        .map((id) => `${name(id)} ${LEVEL_EN[today.pollen[id].level].toLowerCase()} (${today.pollen[id].value} grains/m³)`);
      const dom = today.dominant ? `, led by ${name(today.dominant)}` : "";
      todayA = `For ${new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${today.date}T12:00:00Z`))}, the overall pollen level forecast for ${city.name} is ${LEVEL_EN[today.overallLevel].toLowerCase()}${dom}. By type: ${parts.join(", ")}. These are the highest hourly values the Copernicus CAMS model forecasts for the day, updated every morning.`;
    }

    // "is pollen high today" and its variants are the largest question cluster on the UK and Ireland
    // pages (Search Console, Aug–Nov 2026), so the first answer is a yes or no.
    let highA;
    if (!today || today.overallLevel == null) {
      highA = `There is no pollen forecast for ${city.name} today, so this page cannot say. It shows no level rather than a zero.`;
    } else {
      const lv = today.overallLevel;
      const word = LEVEL_EN[lv].toLowerCase();
      const dom = today.dominant ? `, led by ${name(today.dominant)}` : "";
      const lead = lv === "high" || lv === "very_high" || lv === "extreme"
        ? "Yes."
        : lv === "moderate"
          ? "Not high: moderate."
          : "No.";
      const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${today.date}T12:00:00Z`));
      highA = `${lead} For ${day}, the overall pollen level forecast for ${city.name} is ${word}${dom}, the highest level the Copernicus CAMS model forecasts for any pollen type during the day. The levels by type and the next days are at the top of this page.`;
    }

    const spans = [];
    for (const id of types) {
      const span = seasonSpanEn(levelSeries(clima[id]));
      if (span) spans.push(`${name(id)} ${span}`);
    }
    const seasonA = spans.length
      ? `On the 2023-2025 average of the Copernicus CAMS model, these reach moderate or higher in ${city.name}: ${spans.join("; ")}. Outside those months levels are usually low, and each year the season comes earlier or later with the weather.`
      : `On the 2023-2025 average of the Copernicus CAMS model, no pollen type reaches a moderate monthly level in ${city.name}. Single days can still be higher than the average.`;

    const grass = clima.grass;
    const firstGrass = grass.findIndex((c) => c && c.value >= 1);
    const grassSpan = seasonSpanEn(levelSeries(grass));
    const grassA = firstGrass < 0
      ? `Grass pollen barely registers in ${city.name} on the model's 2023-2025 average.`
      : `Grass pollen starts to register in ${city.name} in ${MONTHS_EN[firstGrass]} and peaks in ${peakMonthsOf(grass).join(" and ")}, on the 2023-2025 average of the Copernicus CAMS model.${grassSpan ? ` It is at moderate or higher ${grassSpan}.` : ""} Grass is the main hay fever trigger in Britain and Ireland.`;

    const sourceA = `Today's levels, the forecast and the calendar on this page all come from the Copernicus Atmosphere Monitoring Service (CAMS) model, through Open-Meteo. It is a model of what is in the air at ${city.name}'s coordinates, not a count from a pollen trap, so it can differ from a station reading. The page is rebuilt every morning and shows when its data was last updated.`;

    const ranks = {};
    const keys = Object.keys(all).filter((k) => k.includes("/"));
    for (const id of types) {
      const mine = peakOf(clima[id]);
      const sorted = keys.map((k) => peakOf(all[k][id])).sort((a, b) => b - a);
      ranks[id] = { rank: sorted.indexOf(mine) + 1, of: keys.length, peak: mine, months: peakMonthsOf(clima[id]) };
    }

    return {
      faq: [
        { q: `Is the pollen count high in ${city.name} today?`, a: highA },
        { q: `What is the pollen count in ${city.name} today?`, a: todayA },
        { q: `When is pollen season in ${city.name}?`, a: seasonA },
        { q: `When does grass pollen season start in ${city.name}?`, a: grassA },
        { q: `Where does the pollen data for ${city.name} come from?`, a: sourceA },
      ],
      ranks,
    };
  });

  // ISO timestamp -> "2026-08-03" in Europe/Madrid
  eleventyConfig.addFilter("fechaMadrid", (iso) =>
    new Intl.DateTimeFormat("en-CA", { dateStyle: "short", timeZone: "Europe/Madrid" }).format(
      new Date(iso),
    ),
  );

  return {
    dir: {
      input: "src",
      output: "_site",
    },
    htmlTemplateEngine: "liquid",
  };
}
