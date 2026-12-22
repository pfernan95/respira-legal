/**
 * Apps de polen que se pueden instalar en España, para /mejores-apps-alergia-espana.
 *
 * MISMA REGLA EDITORIAL que competitors.js y auPollenApps.js: cada dato de otra
 * app sale de su propia ficha de la App Store española, consultada el FECHA
 * (itunes.apple.com/lookup?country=es, y la página apps.apple.com/es para las
 * compras dentro de la app). Si la ficha no dice algo, la página escribe «no lo
 * indica»; nunca «no lo tiene».
 *
 * Respira va primero y marcada como nuestra; las demás, por orden alfabético.
 * La página lo dice. Lo que en Respira es de pago (alertas por nivel, PDF) se
 * dice siempre.
 *
 * Fuera a propósito: PollenSignal (ficha en neerlandés y sin valoraciones en
 * España) y las apps que solo están en Android.
 *
 * Las valoraciones son una foto de ese día. Al actualizar, cambiar TODAS a la vez.
 */

const FECHA = "2026-12-22";
const ficha = (id) => `https://apps.apple.com/es/app/id${id}`;

const respira = {
  nombre: "Respira",
  fuente: "Modelo europeo CAMS y Red Española de Aerobiología",
  diario: "Sí, con medicación",
  avisos: "Recordatorio diario gratis; por nivel de cada polen, en Pro",
  precio: "Gratis con anuncios; Pro opcional",
  nota: "4,9 (21)",
};

const otras = [
  {
    nombre: "AirCare",
    url: ficha("1190987663"),
    autor: "AirCare Data, Inc.",
    fuente: "No detalla la del polen",
    diario: "No lo indica",
    avisos: "En Pro",
    precio: "Gratis; Pro opcional",
    nota: "4,3 (8)",
    texto:
      "Junta calidad del aire y polen, y añade índice UV y focos de incendio vistos por satélite. Declara cinco tipos de polen: abedul, gramíneas, ambrosía, olivo y aliso. No incluye el ciprés, el plátano de sombra ni la parietaria. Los widgets y el Apple Watch son de la versión Pro.",
    cuando: "te importa más el aire que el polen y tu alergia está entre esas cinco.",
  },
  {
    nombre: "Alergia España: Polen hoy",
    url: ficha("6765734473"),
    autor: "Ignacio De Navascues",
    fuente: "Redes aerobiológicas españolas y CAMS",
    diario: "No lo indica",
    avisos: "No lo indica",
    precio: "Gratis",
    nota: "5,0 (5)",
    texto:
      "Muestra el polen de hoy en 53 ciudades con la red que lo midió y la fecha de la medición: Palinocam, la Xarxa Aerobiològica de Catalunya, la SEAIC y otras. Donde no hay red, usa el modelo CAMS y lo dice. Añade el tiempo, el radar de lluvia, el índice UV y los árboles alergénicos por barrio en seis ciudades. No pide registro.",
    cuando: "quieres ver la última medición de la red oficial de tu ciudad, con su fecha, y solo necesitas España.",
  },
  {
    nombre: "Alerta Polen: Nivel y Alergia",
    url: ficha("1610856212"),
    autor: "kevin penture",
    fuente: "No la indica",
    diario: "No lo indica",
    avisos: "Sí, programables",
    precio: "Gratis; suscripción o pago único opcional",
    nota: "4,4 (39)",
    texto:
      "Se centra en los avisos: añades tus ciudades favoritas y programas alertas cuando suben los niveles. También muestra el tiempo. Los widgets son una opción de pago. Es la que más valoraciones tiene de esta lista en España.",
    cuando: "lo que quieres sobre todo son avisos para varias ciudades y no necesitas saber de dónde sale el dato.",
  },
  {
    nombre: "MASK-air",
    url: ficha("983596216"),
    autor: "MASK-AIR",
    fuente: "No da niveles de polen",
    diario: "Sí, con medicación",
    avisos: "No lo indica",
    precio: "Gratis",
    nota: "5,0 (4)",
    texto:
      "Es un diario de síntomas ligado a una investigación internacional sobre la rinitis alérgica. Registras cómo estás y qué has tomado, ves tu evolución y puedes exportar un resumen. Participar en la investigación es opcional.",
    cuando: "solo quieres llevar un registro de síntomas, sin niveles de polen.",
  },
  {
    nombre: "Pollen+",
    url: ficha("515301928"),
    autor: "screencode GmbH",
    fuente: "Servicio Austriaco de Información sobre Polen",
    diario: "Sí",
    avisos: "Sí",
    precio: "Gratis",
    nota: "3,1 (9)",
    texto:
      "La app del servicio austriaco de polen, disponible en 17 países, España incluida. Da una previsión de tres días, un diario que ajusta la previsión a tus síntomas e información sobre plantas alergénicas. Su ficha avisa de que las funciones varían según la región.",
    cuando: "viajas por Europa central, que es donde nació el servicio.",
  },
  {
    nombre: "Polen Control",
    url: ficha("586584120"),
    autor: "Almirall, con la SEAIC",
    fuente: "No la indica",
    diario: "Sí, con medicación",
    avisos: "De artículos",
    precio: "Gratis",
    nota: "2,0 (22)",
    texto:
      "La hacen Almirall y la Sociedad Española de Alergología e Inmunología Clínica (SEAIC). Contempla 22 pólenes, da un índice de riesgo según tu zona y tus alergias, y puedes registrar síntomas y medicación y descargar un informe gratis para el médico. Su punto débil es la nota que le ponen los usuarios.",
    cuando: "das más importancia al respaldo de una sociedad médica, o quieres el informe para el médico sin pagar.",
  },
  {
    nombre: "Polen REA",
    url: ficha("1111710676"),
    autor: "Antonio Fernandez Herruzo",
    fuente: "Red Española de Aerobiología",
    diario: "No lo indica",
    avisos: "No lo indica",
    precio: "Gratis",
    nota: "2,5 (19)",
    texto:
      "Difunde la información de la Red Española de Aerobiología, coordinada desde la Universidad de Córdoba: mapas de España con el nivel de cada planta en una escala de colores, y previsión. La información es semanal, no diaria, y la app no se actualiza desde febrero de 2020.",
    cuando: "quieres la información semanal de la red en su propia app.",
  },
  {
    nombre: "Puedo respirar? (canIbreathe)",
    url: ficha("6764886469"),
    autor: "Arnau Tresserras",
    fuente: "Xarxa d'Aerobiologia de Catalunya, Open-Meteo y Google Pollen",
    diario: "No lo indica",
    avisos: "Sí, por nivel",
    precio: "Gratis",
    nota: "4,7 (6)",
    texto:
      "Eliges entre 29 alérgenos y recibes un aviso por la mañana cuando superan el nivel que marques. En Cataluña y Baleares usa datos de estaciones de medición; en el resto, previsiones de modelos. No pide cuenta.",
    cuando: "vives en Cataluña o Baleares, o quieres avisos por nivel sin pagar.",
  },
];

export default { fecha: FECHA, respira, otras };
