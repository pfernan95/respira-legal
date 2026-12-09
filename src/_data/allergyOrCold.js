/**
 * «¿Alergia o resfriado?» / «Allergies or a cold?» / 「花粉症か風邪か」:
 * a seven-question symptom check, one page per language
 * (src/allergy-or-cold.njk, script src/assets/js/allergy-or-cold.js).
 *
 * Every statement about symptoms comes from the sources below, read on
 * 9 Dec 2026:
 * - NHS, «Hay fever» (page last reviewed 21 Mar 2024) and «Common cold»
 *   (22 Mar 2024): the symptom lists, that a cold comes on over 2 to 3 days
 *   and gets better in 1 to 2 weeks, that hay fever can last weeks or months
 *   and is worse when it is warm, humid and windy, and the see-a-GP list.
 * - Japan's Ministry of the Environment, 花粉症環境保健マニュアル (January
 *   2014 revision), chapter III-4 「花粉症の症状が出たら」, p. 33: hay fever
 *   season overlaps the cold season and early symptoms look alike, hay fever
 *   often brings itchy eyes, and unlike a cold the temperature does not get
 *   high; severe symptoms → ENT or eye doctor, also internal medicine,
 *   paediatrics or an allergy clinic.
 * - Texas A&M AgriLife (cedar fever): the same two articles as
 *   usPollenInfo.js → juniper, including «some people also run a slight
 *   fever». Never write that cedar fever causes no fever.
 * - Comunidad de Madrid (cypress in winter): the same press release as
 *   pollenInfo.js → cypress.
 * The NIH's «Cold, Flu, or Allergy?» table refuses automated fetches (403),
 * so it is not cited.
 *
 * The scoring is a rough guide built on those differences, not a validated
 * instrument, and every page says so. allergyAt / coldAt are the thresholds
 * on (allergy points − cold points).
 */

const APP_CT = "https://apps.apple.com/app/apple-store/id6759206565?pt=128525298&ct=web-allergy-or-cold&mt=8";

const URLS = {
  es: "/alergia-o-resfriado",
  en: "/en/allergy-or-cold",
  ja: "/ja/kafunsho-kaze",
};

const SRC = {
  nhsHay: "https://www.nhs.uk/conditions/hay-fever/",
  nhsCold: "https://www.nhs.uk/conditions/common-cold/",
  moe: "https://www.env.go.jp/chemi/anzen/kafun/manual.html",
  agri2024: "https://agrilifetoday.tamu.edu/2024/12/11/cedar-fever-season-begins-in-texas-2/",
  agri2020: "https://agrilifetoday.tamu.edu/2020/12/28/what-is-cedar-fever-experts-explain-texas-winter-irritant/",
  madrid: "https://www.comunidad.madrid/node/68045",
};

// Points per answer. Shared by the three languages; only the words differ.
// a = points towards an allergy, c = towards a cold.
const SCORING = {
  allergyAt: 3,
  coldAt: -2,
  questions: [
    { id: "eyes", options: [{ v: "yes", a: 2 }, { v: "no" }] },
    { id: "itch", options: [{ v: "yes", a: 1 }, { v: "no" }] },
    { id: "fever", options: [{ v: "no", a: 1 }, { v: "low", c: 1 }, { v: "high", c: 3, flag: "fever" }] },
    { id: "aches", options: [{ v: "yes", c: 2 }, { v: "no", a: 1 }] },
    { id: "days", options: [{ v: "short", c: 1 }, { v: "mid" }, { v: "long", a: 2, flag: "long" }] },
    { id: "outdoors", options: [{ v: "yes", a: 2 }, { v: "no" }] },
    { id: "yearly", options: [{ v: "yes", a: 2 }, { v: "no" }] },
  ],
};

/** Merges the shared points into one language's question texts. */
function questions(texts) {
  return SCORING.questions.map((q) => ({
    id: q.id,
    q: texts[q.id].q,
    options: q.options.map((o) => ({ ...o, label: texts[q.id][o.v], why: (texts[q.id].why || {})[o.v] })),
  }));
}

const es = {
  lang: "es",
  permalink: "alergia-o-resfriado.html",
  url: URLS.es,
  title: "¿Alergia o resfriado? Cómo saberlo en 7 preguntas — Respira",
  ogTitle: "¿Alergia o resfriado? Cómo saberlo en 7 preguntas",
  description: "Siete preguntas sobre picor de ojos, fiebre, dolores y duración para ver si tus síntomas se parecen más a una alergia o a un resfriado. Con fuentes médicas.",
  home: "/",
  homeLabel: "Inicio",
  crumbAria: "Migas de pan",
  crumb: "¿Alergia o resfriado?",
  h1: "¿Alergia o resfriado?",
  lead: "Los estornudos y la nariz tapada son iguales en los dos, pero hay síntomas que los distinguen: el picor de ojos, la fiebre, los dolores y cuánto dura. Contesta siete preguntas y te decimos a cuál se parecen más tus síntomas.",
  notice: [
    "<strong>No es un diagnóstico.</strong> El test solo compara tus respuestas con los síntomas que describen el NHS británico y el Ministerio de Medio Ambiente de Japón. Solo un médico puede decirte qué tienes.",
    "Ve al médico si tienes fiebre alta durante más de 3 días, si los síntomas empeoran o no mejoran en 10 días, o si te falta el aire o te duele el pecho. Si te cuesta mucho respirar, llama al 112.",
  ],
  quiz: {
    h2: "El test: siete preguntas",
    noJs: "El test necesita JavaScript. Sin él, la tabla de abajo compara los síntomas de la alergia y del resfriado.",
    submit: "Ver el resultado",
    missing: "Contesta las siete preguntas para ver el resultado.",
    whyH: "Lo que ha pesado en el resultado",
    again: "Volver a empezar",
  },
  questions: questions({
    eyes: { q: "¿Te pican los ojos, o los tienes rojos o llorosos?", yes: "Sí", no: "No",
      why: { yes: "Te pican los ojos: es frecuente en la alergia al polen y no figura entre los síntomas del resfriado." } },
    itch: { q: "¿Te pica la nariz, la garganta, la boca o los oídos?", yes: "Sí", no: "No",
      why: { yes: "Te pica la nariz, la garganta o los oídos: es un síntoma de la alergia al polen." } },
    fever: { q: "¿Tienes fiebre?", no: "No", low: "Unas décimas (menos de 38 °C)", high: "Sí, 38 °C o más",
      why: { no: "No tienes fiebre, y con una alergia al polen la fiebre no sube alta.", low: "Tienes algo de fiebre: puede ser de un resfriado.", high: "Tienes 38 °C o más: con una alergia al polen la fiebre no sube así." } },
    aches: { q: "¿Te duelen los músculos o la garganta (dolor, no picor)?", yes: "Sí", no: "No",
      why: { yes: "Te duelen los músculos o la garganta: son síntomas del resfriado.", no: "No tienes dolores musculares ni de garganta, que son propios del resfriado." } },
    days: { q: "¿Cuánto tiempo llevas con síntomas?", short: "Menos de una semana", mid: "Entre una y dos semanas", long: "Más de dos semanas",
      why: { short: "Llevas menos de una semana: un resfriado suele mejorar en una o dos semanas.", long: "Llevas más de dos semanas: la alergia al polen puede durar semanas o meses, y un resfriado suele irse en una o dos." } },
    outdoors: { q: "¿Empeora al aire libre, o en días de calor y viento?", yes: "Sí", no: "No, o no lo sé",
      why: { yes: "Empeora al aire libre o con viento: la alergia al polen empeora en días cálidos, húmedos y con viento, cuando hay más polen." } },
    yearly: { q: "¿Te pasa en la misma época cada año?", yes: "Sí", no: "No, o no lo sé",
      why: { yes: "Te pasa cada año en la misma época: así se comporta una alergia al polen, que llega con la temporada de su planta." } },
  }),
  results: {
    allergy: { h: "Se parece más a una alergia al polen", p: [
      "Tus respuestas encajan más con una alergia que con un resfriado. Mira qué polen hay ahora donde vives: en invierno, según la Comunidad de Madrid, el más frecuente es el <a href=\"/alergia-cipres\">de las cupresáceas (ciprés y arizónica)</a>; el resto del año, consulta <a href=\"/mapa-polen-espana\">el mapa del polen</a> o <a href=\"/calendario-polen\">el calendario de tu ciudad</a>.",
      "Para confirmarlo, habla con tu médico: un alergólogo puede hacerte pruebas para saber a qué eres alérgico.",
    ] },
    cold: { h: "Se parece más a un resfriado", p: [
      "Tus respuestas encajan más con un resfriado que con una alergia. Según el NHS, un resfriado empieza poco a poco, en 2 o 3 días, y suele mejorar en una o dos semanas.",
      "Ve al médico si la fiebre alta dura más de 3 días, si no mejoras en 10 días o si te falta el aire o te duele el pecho.",
    ] },
    mixed: { h: "No está claro", p: [
      "Tus respuestas apuntan a los dos lados. La temporada del polen coincide con la de los resfriados, y los primeros síntomas, como los estornudos y la mucosidad, se parecen.",
      "Fíjate unos días en si te pican los ojos y si tienes fiebre. Si no mejoras, consulta a tu médico.",
    ] },
  },
  flags: {
    fever: "<strong>Tienes 38 °C o más.</strong> Ve al médico si la fiebre dura más de 3 días, si es muy alta o si tienes escalofríos.",
    long: "<strong>Llevas más de dos semanas con síntomas.</strong> Pide cita con tu médico para saber qué es: si es una alergia, puede confirmarla con pruebas y tratarla.",
  },
  compare: {
    h2: "Alergia al polen o resfriado: los síntomas, uno a uno",
    caption: "Síntomas de la alergia al polen y del resfriado según el NHS y el Ministerio de Medio Ambiente de Japón.",
    cols: ["Síntoma", "Alergia al polen", "Resfriado"],
    rows: [
      ["Estornudos, mucosidad o nariz tapada", "Sí", "Sí"],
      ["Picor de ojos, ojos rojos o llorosos", "Frecuente", "No figura entre sus síntomas"],
      ["Picor de nariz, garganta, boca u oídos", "Sí", "No figura; sí el dolor de garganta"],
      ["Fiebre", "No sube alta", "Puede haberla"],
      ["Dolor muscular", "No figura; puede doler la cabeza o la frente", "Puede haberlo"],
      ["Cómo empieza", "Con la temporada de su polen", "Poco a poco, en 2 o 3 días"],
      ["Cuánto dura", "Semanas o meses", "Una o dos semanas"],
      ["Cuándo empeora", "En días cálidos, húmedos y con viento", "—"],
    ],
    note: "Según el Ministerio de Medio Ambiente de Japón, la temporada del polen coincide con la de los resfriados y los primeros síntomas, como los estornudos y la mucosidad, se parecen; la alergia, en cambio, suele traer picor de ojos y no sube la fiebre.",
  },
  season: {
    h2: "En invierno, en España: el ciprés",
    p: [
      "Si los estornudos y el picor de ojos te llegan entre diciembre y marzo, puede ser polen de cupresáceas, la familia del ciprés y la arizónica. Según la Comunidad de Madrid, en invierno es el polen más frecuente en el aire y «prácticamente el único en esta estación que causa alergias». Más en <a href=\"/alergia-cipres\">alergia a las cupresáceas: temporada y síntomas</a>.",
      "Nivel de polen de hoy: <a href=\"/polen-madrid\">Madrid</a> · <a href=\"/polen-barcelona\">Barcelona</a> · <a href=\"/polen-sevilla\">Sevilla</a> · <a href=\"/mapa-polen-espana\">todas las ciudades</a>.",
      "¿Vives en Texas? Allí la llaman «cedar fever»: es la alergia al polen del cedro de montaña (el enebro Ashe), que empieza a mediados de diciembre, llega al máximo a mediados de enero y se apaga a principios de marzo. Según Texas A&amp;M AgriLife, algunas personas tienen algo de fiebre leve con ella. <a href=\"/en/allergy-juniper\" hreflang=\"en\" lang=\"en\">Cedar fever</a> (en inglés).",
    ],
  },
  faq: [
    { q: "¿Cómo sé si es alergia o resfriado?", a: "Fíjate en tres cosas. El picor de ojos es frecuente en la alergia al polen y no en el resfriado. La fiebre y los dolores musculares apuntan a un resfriado. Y un resfriado suele mejorar en una o dos semanas, mientras que la alergia al polen puede durar semanas o meses. Solo un médico puede confirmarlo." },
    { q: "¿La alergia al polen da fiebre?", a: "No da fiebre alta. Según el Ministerio de Medio Ambiente de Japón, a diferencia del resfriado, con la alergia al polen la fiebre no sube alta. Si tienes 38 °C o más, ve al médico si dura más de 3 días." },
    { q: "¿Cuánto dura un resfriado y cuánto una alergia?", a: "Según el NHS, un resfriado empieza poco a poco, en 2 o 3 días, y suele mejorar en una o dos semanas. La alergia al polen puede durar semanas o meses: mientras dura la temporada de la planta a la que eres alérgico." },
    { q: "¿Cuándo tengo que ir al médico?", a: "El NHS aconseja ir al médico si la fiebre alta dura más de 3 días, si es muy alta o tienes escalofríos, si te falta el aire o te duele el pecho, si los síntomas empeoran o no mejoran en 10 días, o si la tos dura más de 3 semanas. Si es alergia y los síntomas son fuertes, el Ministerio de Medio Ambiente de Japón recomienda el otorrino o el oftalmólogo; también te atienden el médico de cabecera, el pediatra o el alergólogo." },
    { q: "¿Por qué tengo alergia en invierno?", a: "En España, en invierno el polen más frecuente es el de las cupresáceas, el ciprés y la arizónica. Según la Comunidad de Madrid, es «prácticamente el único en esta estación que causa alergias». En el calendario de Respira, el ciprés y la arizónica están altos en enero y febrero." },
  ],
  sourcesH: "Fuentes",
  sources: [
    { t: "NHS: «Hay fever» (fiebre del heno), revisada el 21 de marzo de 2024", url: SRC.nhsHay },
    { t: "NHS: «Common cold» (resfriado común), revisada el 22 de marzo de 2024", url: SRC.nhsCold },
    { t: "Ministerio de Medio Ambiente de Japón: 花粉症環境保健マニュアル (manual de salud ambiental sobre la polinosis), revisión de enero de 2014, capítulo III-4", url: SRC.moe },
    { t: "Comunidad de Madrid: «La Comunidad de Madrid activa su sistema de información diaria sobre el polen invernal en la atmósfera» (27 de enero de 2024)", url: SRC.madrid },
    { t: "Texas A&amp;M AgriLife Today: «Cedar fever season begins in Texas» (11 de diciembre de 2024)", url: SRC.agri2024 },
  ],
  moreH: "Más herramientas",
  more: [
    { href: "/calendario-polen", t: "Calendario polínico de tu ciudad" },
    { href: "/alergia-cruzada-polen-alimentos", t: "Alergia cruzada entre polen y alimentos" },
    { href: "/alergia-cipres", t: "Alergia a las cupresáceas (ciprés y arizónica)" },
    { href: "/mapa-polen-espana", t: "Mapa del polen en España" },
  ],
  cta: { h: "Mira tu polen cada día", text: "Respira te muestra el nivel de hoy de cada uno de tus pólenes donde estás, la previsión de los próximos días y un diario de síntomas para llevar a tu médico. Gratis para iPhone.", href: APP_CT },
};

const en = {
  lang: "en",
  permalink: "en/allergy-or-cold.html",
  url: URLS.en,
  title: "Allergies or a Cold? A 7-Question Symptom Check — Respira",
  ogTitle: "Allergies or a cold? A 7-question symptom check",
  description: "Seven questions on itchy eyes, fever, aches and how long it has lasted show whether it looks more like allergies or a cold, with cedar fever in Texas.",
  home: "/en/",
  homeLabel: "Home",
  crumbAria: "Breadcrumb",
  crumb: "Allergies or a cold?",
  h1: "Allergies or a cold?",
  lead: "Sneezing and a stuffy nose come with both, but some symptoms tell them apart: itchy eyes, fever, aches and how long it lasts. Answer seven questions to see which one your symptoms look more like.",
  notice: [
    "<strong>This is not a diagnosis.</strong> The check only compares your answers with the symptoms described by the NHS and Japan’s Ministry of the Environment. Only a doctor can tell you what you have.",
    "See a doctor if you have a high temperature for more than 3 days, if your symptoms get worse or don’t improve after 10 days, or if you feel short of breath or have chest pain. If you are struggling to breathe, call 911 in the US, 999 in the UK or 000 in Australia.",
  ],
  quiz: {
    h2: "The check: seven questions",
    noJs: "The check needs JavaScript. Without it, the table below compares allergy and cold symptoms.",
    submit: "See the result",
    missing: "Answer all seven questions to see the result.",
    whyH: "What weighed in the result",
    again: "Start again",
  },
  questions: questions({
    eyes: { q: "Are your eyes itchy, red or watery?", yes: "Yes", no: "No",
      why: { yes: "Itchy eyes: common with pollen allergy, and not listed among the symptoms of a cold." } },
    itch: { q: "Do your nose, throat, mouth or ears itch?", yes: "Yes", no: "No",
      why: { yes: "An itchy nose, throat or ears: a symptom of hay fever." } },
    fever: { q: "Do you have a fever?", no: "No", low: "Slightly, under 100.4 °F (38 °C)", high: "Yes, 100.4 °F (38 °C) or more",
      why: { no: "No fever, and pollen allergy doesn’t bring a high temperature.", low: "A slight fever: it can come with a cold. With cedar fever in Texas, some people run a slight fever too.", high: "100.4 °F (38 °C) or more: pollen allergy doesn’t raise your temperature that high." } },
    aches: { q: "Do your muscles or throat ache (pain, not itch)?", yes: "Yes", no: "No",
      why: { yes: "Aching muscles or a sore throat: symptoms of a cold.", no: "No aching muscles or sore throat, which come with a cold." } },
    days: { q: "How long have you had symptoms?", short: "Less than a week", mid: "One to two weeks", long: "More than two weeks",
      why: { short: "Less than a week: a cold usually gets better in one to two weeks.", long: "More than two weeks: hay fever can last for weeks or months, while a cold usually goes away in one to two." } },
    outdoors: { q: "Is it worse outdoors, or on warm, windy days?", yes: "Yes", no: "No, or not sure",
      why: { yes: "Worse outdoors or on windy days: hay fever is worse when it is warm, humid and windy, when there is more pollen." } },
    yearly: { q: "Does it come back at the same time every year?", yes: "Yes", no: "No, or not sure",
      why: { yes: "It comes back at the same time every year: that is how a pollen allergy behaves, arriving with its plant’s season." } },
  }),
  results: {
    allergy: { h: "This looks more like a pollen allergy", p: [
      "Your answers fit an allergy better than a cold. Check what is in the air where you live: in central Texas from December to February that is mountain cedar (<a href=\"/en/allergy-juniper\">cedar fever</a>); otherwise see <a href=\"/en/pollen-map-usa\">the US pollen map</a>, <a href=\"/en/pollen-map-uk-ireland\">the UK and Ireland map</a> or <a href=\"/en/pollen-calendar\">your city’s pollen calendar</a>.",
      "To be sure, talk to your doctor: an allergist can test what you are allergic to.",
    ] },
    cold: { h: "This looks more like a cold", p: [
      "Your answers fit a cold better than an allergy. The NHS says cold symptoms come on gradually over 2 to 3 days and usually get better in one to two weeks.",
      "See a doctor if a high temperature lasts more than 3 days, if you don’t improve after 10 days, or if you feel short of breath or have chest pain.",
    ] },
    mixed: { h: "It’s not clear", p: [
      "Your answers point both ways. Pollen season overlaps with cold season, and early symptoms such as sneezing and a runny nose look alike.",
      "Watch for a few days whether your eyes itch and whether you have a fever. If you don’t get better, see your doctor.",
    ] },
  },
  flags: {
    fever: "<strong>You have 100.4 °F (38 °C) or more.</strong> See a doctor if the fever lasts more than 3 days, is very high, or you feel hot, cold or shivery.",
    long: "<strong>You’ve had symptoms for more than two weeks.</strong> See your doctor to find out what it is: if it is an allergy, they can confirm it with tests and treat it.",
  },
  compare: {
    h2: "Allergies vs a cold: the symptoms side by side",
    caption: "Pollen allergy and cold symptoms, as described by the NHS and Japan’s Ministry of the Environment.",
    cols: ["Symptom", "Pollen allergy", "Cold"],
    rows: [
      ["Sneezing, runny or blocked nose", "Yes", "Yes"],
      ["Itchy, red or watery eyes", "Common", "Not listed among its symptoms"],
      ["Itchy nose, throat, mouth or ears", "Yes", "Not listed; a sore throat instead"],
      ["Fever", "Doesn’t run high", "Can happen"],
      ["Aching muscles", "Not listed; head or forehead pain can happen", "Can happen"],
      ["How it starts", "With its pollen’s season", "Gradually, over 2 to 3 days"],
      ["How long it lasts", "Weeks or months", "One to two weeks"],
      ["When it’s worse", "Warm, humid, windy days", "—"],
    ],
    note: "Japan’s Ministry of the Environment notes that pollen season overlaps with cold season and that early symptoms such as sneezing and a runny nose look alike, but hay fever more often brings itchy eyes and, unlike a cold, no high temperature.",
  },
  season: {
    h2: "Cedar fever in Texas: December to February",
    p: [
      "In central Texas, sneezing and itchy eyes in December or January are often cedar fever: the allergic reaction to the pollen of mountain cedar, which in Texas is the Ashe juniper. Despite the name, it isn’t a virus. According to Texas A&amp;M AgriLife, the trees start releasing pollen in mid-December, peak in mid-January and taper off toward early March, and it is worst in the Hill Country west of Interstate 35.",
      "The symptoms AgriLife lists overlap with a cold’s: fatigue, a sore throat, a runny nose, itchy and watery eyes and sneezing, and some people run a slight fever. So a slight fever alone doesn’t rule cedar fever out; a high one points away from an allergy.",
      "Today’s pollen: <a href=\"/en/pollen-austin\">Austin</a> · <a href=\"/en/pollen-san-antonio\">San Antonio</a> · <a href=\"/en/pollen-dallas\">Dallas</a> · <a href=\"/en/pollen-houston\">Houston</a> · <a href=\"/en/allergy-juniper\">mountain cedar and juniper pollen</a>.",
      "Elsewhere, in the UK the NHS says hay fever is usually worse between late March and September, and in southern Australia grass pollen runs from October to January (<a href=\"/en/pollen-australia\">the Australian season</a>).",
    ],
  },
  faq: [
    { q: "How can I tell allergies from a cold?", a: "Look at three things. Itchy eyes are common with pollen allergy and not with a cold. A fever and aching muscles point to a cold. And a cold usually gets better in one to two weeks, while a pollen allergy can last for weeks or months. Only a doctor can confirm it." },
    { q: "Do allergies cause a fever?", a: "Not a high one. Japan’s Ministry of the Environment notes that, unlike a cold, hay fever doesn’t raise your temperature high. With cedar fever in Texas, Texas A&M AgriLife says some people run a slight fever. With 100.4 °F (38 °C) or more, see a doctor if it lasts more than 3 days." },
    { q: "How long does a cold last compared with allergies?", a: "The NHS says cold symptoms come on gradually over 2 to 3 days and usually get better in one to two weeks. Hay fever can last for weeks or months: as long as the season of the plant you are allergic to." },
    { q: "When should I see a doctor?", a: "The NHS advises seeing a doctor if you have a high temperature for more than 3 days, a very high temperature or feel hot, cold or shivery, feel short of breath or have chest pain, if symptoms get worse or don’t improve after 10 days, or if a cough lasts more than 3 weeks." },
    { q: "Is cedar fever a cold?", a: "No. Cedar fever is the allergic reaction to the pollen of mountain cedar, the Ashe juniper, in central Texas. It isn’t a virus. The trees release pollen from mid-December, peak in mid-January and taper off toward early March, and some people run a slight fever with it, according to Texas A&M AgriLife." },
  ],
  sourcesH: "Sources",
  sources: [
    { t: "NHS: “Hay fever”, page last reviewed 21 March 2024", url: SRC.nhsHay },
    { t: "NHS: “Common cold”, page last reviewed 22 March 2024", url: SRC.nhsCold },
    { t: "Japan Ministry of the Environment: 花粉症環境保健マニュアル (Pollinosis environmental health manual), January 2014 revision, chapter III-4", url: SRC.moe },
    { t: "Texas A&amp;M AgriLife Today: “Cedar fever season begins in Texas” (11 December 2024)", url: SRC.agri2024 },
    { t: "Texas A&amp;M AgriLife Today: “What is cedar fever?” (28 December 2020)", url: SRC.agri2020 },
  ],
  moreH: "More tools",
  more: [
    { href: "/en/pollen-calendar", t: "Pollen calendar for your city" },
    { href: "/en/pollen-food-allergy", t: "Pollen food allergy: which foods to watch" },
    { href: "/en/allergy-juniper", t: "Cedar fever: mountain cedar and juniper pollen" },
    { href: "/en/pollen-map-usa", t: "US pollen map" },
    { href: "/en/pollen-map-uk-ireland", t: "UK and Ireland pollen map" },
  ],
  cta: { h: "Check your pollen every day", text: "Respira shows today’s level for each of your pollens where you are, a multi-day forecast and a symptom diary you can take to your doctor. Free for iPhone.", href: APP_CT },
};

const ja = {
  lang: "ja",
  permalink: "ja/kafunsho-kaze.html",
  url: URLS.ja,
  title: "花粉症か風邪か？見分け方と違いを7つの質問でチェック｜Respira",
  ogTitle: "花粉症か風邪か？7つの質問でチェック",
  description: "目のかゆみ、熱、のどや筋肉の痛み、症状が続いている期間など7つの質問に答えると、症状が花粉症と風邪のどちらに近いかがわかります。環境省と英国NHSの資料をもとにした目安で、診断ではありません。",
  home: "/ja/",
  homeLabel: "ホーム",
  crumbAria: "パンくずリスト",
  crumb: "花粉症か風邪か",
  h1Phrases: ["花粉症か", "風邪か", "7つの質問でチェック"],
  h1: "花粉症か風邪か　7つの質問でチェック",
  lead: "くしゃみや鼻水は、花粉症でも風邪でも出ます。見分ける手がかりになるのは、目のかゆみ、熱、痛み、そして症状が続く期間です。7つの質問に答えると、症状がどちらに近いかがわかります。",
  notice: [
    "<strong>診断ではありません。</strong>回答を、英国の国民保健サービス（NHS）と環境省の資料にある症状と照らし合わせるだけの目安です。何が原因かを判断できるのは医師だけです。",
    "高い熱が3日以上続くとき、症状が悪くなるときや10日たっても良くならないとき、息苦しさや胸の痛みがあるときは、医療機関を受診してください。呼吸がとても苦しいときは119番に電話してください。",
  ],
  quiz: {
    h2: "7つの質問",
    noJs: "チェックにはJavaScriptが必要です。下の表で、花粉症と風邪の症状を比べられます。",
    submit: "結果を見る",
    missing: "7つの質問すべてに答えると、結果が表示されます。",
    whyH: "結果の決め手になった回答",
    again: "もう一度チェックする",
  },
  questions: questions({
    eyes: { q: "目がかゆい、または目が赤い・涙が出ますか？", yes: "はい", no: "いいえ",
      why: { yes: "目がかゆい：花粉症によくある症状で、風邪の症状には含まれません。" } },
    itch: { q: "鼻・のど・口・耳がかゆいですか？", yes: "はい", no: "いいえ",
      why: { yes: "鼻やのど、耳がかゆい：花粉症の症状のひとつです。" } },
    fever: { q: "熱はありますか？", no: "ない", low: "少しある（38℃未満）", high: "38℃以上ある",
      why: { no: "熱がない：花粉症では、熱が高くなることはありません。", low: "少し熱がある：風邪のときに出ることがあります。", high: "38℃以上：花粉症では、ここまで熱が上がることはありません。" } },
    aches: { q: "筋肉やのどが痛みますか？（かゆみではなく痛み）", yes: "はい", no: "いいえ",
      why: { yes: "筋肉やのどが痛い：風邪の症状です。", no: "筋肉やのどの痛みがない：どちらも風邪に多い症状です。" } },
    days: { q: "症状が出てから、どのくらいたちますか？", short: "1週間未満", mid: "1〜2週間", long: "2週間以上",
      why: { short: "1週間未満：風邪はふつう1〜2週間で良くなります。", long: "2週間以上：花粉症は数週間から数か月続くことがあり、風邪はふつう1〜2週間で治まります。" } },
    outdoors: { q: "外にいるときや、暖かく風の強い日にひどくなりますか？", yes: "はい", no: "いいえ・わからない",
      why: { yes: "外や風の強い日にひどくなる：花粉症は、花粉の多い暖かく湿った風の強い日にひどくなります。" } },
    yearly: { q: "毎年、同じ時期に症状が出ますか？", yes: "はい", no: "いいえ・わからない",
      why: { yes: "毎年同じ時期に出る：原因の植物が花粉を飛ばす季節にあわせて症状が出るのが、花粉症の特徴です。" } },
  }),
  results: {
    allergy: { h: "花粉症に近い症状です", p: [
      "回答は、風邪より花粉症によく当てはまります。Respiraの花粉カレンダーでは、関東から九州でスギは2月に増え始め、3月にピークを迎えます。<a href=\"/ja/\">お住まいの地域の花粉シーズンと飛散予報</a>を確認してください。",
      "はっきりさせるには、医師に相談してください。症状が重いときは、耳鼻咽喉科や眼科の受診が勧められています。内科や小児科、アレルギー科でも診てもらえます。",
    ] },
    cold: { h: "風邪に近い症状です", p: [
      "回答は、花粉症より風邪によく当てはまります。英国NHSによると、風邪の症状は2〜3日かけて少しずつ出て、ふつう1〜2週間で良くなります。",
      "高い熱が3日以上続くとき、10日たっても良くならないとき、息苦しさや胸の痛みがあるときは、医療機関を受診してください。",
    ] },
    mixed: { h: "どちらとも言えません", p: [
      "回答は、花粉症と風邪の両方に当てはまります。花粉症の季節は風邪がはやる時期と重なり、くしゃみや鼻水といった初めの症状もよく似ています。",
      "目のかゆみと熱があるかどうかを、数日ようすを見てください。良くならないときは、医師に相談してください。",
    ] },
  },
  flags: {
    fever: "<strong>38℃以上の熱があります。</strong>熱が3日以上続くとき、とても高いとき、寒気がするときは、医療機関を受診してください。",
    long: "<strong>症状が2週間以上続いています。</strong>原因を確かめるために、医師に相談してください。花粉症であれば、検査で確かめて治療を受けられます。",
  },
  compare: {
    h2: "花粉症と風邪の違い",
    caption: "英国NHSと環境省の資料にもとづく、花粉症と風邪の症状の比較です。",
    cols: ["症状", "花粉症", "風邪"],
    rows: [
      ["くしゃみ・鼻水・鼻づまり", "出る", "出る"],
      ["目のかゆみ・充血・涙", "多い", "症状には含まれない"],
      ["鼻・のど・口・耳のかゆみ", "出る", "症状には含まれない（のどの痛みは出る）"],
      ["熱", "高くならない", "出ることがある"],
      ["筋肉の痛み", "症状には含まれない（頭や額が痛むことはある）", "出ることがある"],
      ["始まり方", "原因の花粉の季節にあわせて", "2〜3日かけて少しずつ"],
      ["続く期間", "数週間から数か月", "1〜2週間"],
      ["ひどくなる日", "暖かく湿った風の強い日", "—"],
    ],
    note: "環境省の「花粉症環境保健マニュアル」には、「花粉症の季節は風邪が流行する時期と重なっており、初期の症状もくしゃみや鼻水と似ています」とあります。一方で、花粉症では目のかゆみを伴うことが多く、風邪と違って熱が高くなることはないとしています。",
  },
  season: {
    h2: "スギ・ヒノキの季節は、風邪の季節と重なります",
    p: [
      "Respiraの花粉カレンダーでは、関東から九州で、スギは2月に増え始めて3月にピークを迎えます。ヒノキは3月から増え、4月が多い時期です。この時期に鼻水やくしゃみが続くときは、目のかゆみと熱の有無を手がかりにしてください。",
      "<a href=\"/ja/\">地域ごとの花粉シーズンと、スギ・ヒノキの飛散予報</a>",
    ],
  },
  faq: [
    { q: "花粉症と風邪の見分け方は？", a: "手がかりは3つあります。目のかゆみは花粉症によくあり、風邪にはありません。熱や筋肉の痛みは風邪の症状です。そして、風邪はふつう1〜2週間で良くなりますが、花粉症は数週間から数か月続くことがあります。はっきりさせられるのは医師だけです。" },
    { q: "花粉症で熱は出ますか？", a: "環境省の「花粉症環境保健マニュアル」には、花粉症では「風邪と違って熱が高くなることはありません」とあります。38℃以上の熱が3日以上続くときは、医療機関を受診してください。" },
    { q: "風邪と花粉症、症状はどのくらい続きますか？", a: "英国NHSによると、風邪の症状は2〜3日かけて少しずつ出て、ふつう1〜2週間で良くなります。花粉症は、原因の植物の花粉が飛ぶ季節のあいだ、数週間から数か月続くことがあります。" },
    { q: "何科を受診すればいいですか？", a: "環境省のマニュアルは、花粉症の症状が重い場合は耳鼻咽喉科や眼科での受診を勧めています。内科や小児科、アレルギー科でも診療を受けられます。" },
    { q: "スギやヒノキの花粉はいつ飛びますか？", a: "Respiraの花粉カレンダーでは、関東から九州で、スギは2月に増え始めて3月にピークを迎えます。ヒノキは3月から増え、4月が多い時期です。" },
  ],
  sourcesH: "出典",
  sources: [
    { t: "環境省「花粉症環境保健マニュアル」2014年1月改訂版、III-4「花粉症の症状が出たら」", url: SRC.moe },
    { t: "NHS（英国国民保健サービス）“Hay fever”（2024年3月21日更新）", url: SRC.nhsHay },
    { t: "NHS（英国国民保健サービス）“Common cold”（2024年3月22日更新）", url: SRC.nhsCold },
  ],
  moreH: "関連ページ",
  more: [
    { href: "/ja/", t: "Respira：スギ・ヒノキの飛散予報と花粉カレンダー" },
  ],
  cta: { h: "花粉の飛散を毎日チェック", text: "Respiraは、登録した花粉の今日の飛散の多さと数日先までの予報を、住んでいる地域ごとに表示します。症状と薬も記録できます。基本無料、iPhone対応です。", href: APP_CT },
};

export default {
  urls: URLS,
  scoring: SCORING,
  pages: [es, en, ja],
};
