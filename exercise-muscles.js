export const normalizeExercise = value => value.toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '')

// The catalog has no anatomical tags. Match movement families as well as explicit
// muscle names, allowing a compound exercise to appear under multiple regions.
const lower = /sentadilla|zancada|bajar escalon|subir escalon|^bicicleta|^burpee|prensa de pierna|^prensa\b|press vertical de piernas|^step\b|subida a (banco|cajon)/
const push = /press (de )?banca|press pectoral|flexiones\b|flexion de brazos|^fondos en paralelas/
const pull = /dominadas?|^jalon|^remo(?! al cuello)| y remo\b/
const overhead = /press (militar|arnold|tras|.*hombro)/
const rules = {
  neck: [/cervical|de(l)? cuello|el cuello|de (la )?cabeza|escalenos|esternocleidomastoideo/],
  traps: [/trapecio|encogimientos? de hombro|remo al cuello|elevacion de hombros/],
  shoulders: [overhead, /deltoides|\bhombro|pajaros|scaption|remo al cuello|aperturas? (invers|invert)|cruces invers|elevacion frontal|elevacion lateral (?!de (pierna|la pelvis))/],
  chest: [push, /pectoral|^aperturas? (con|en|horizontal)|^cruces (con|en)|contractor/],
  biceps: [pull, /\bbiceps(?! femoral)|flexion de antebrazo|curl martillo/],
  triceps: [push, overhead, /triceps|press frances|extension de brazos|extension de codo/],
  forearms: [/muneca|antebrazo|pronacion|supinacion|agarre de mano|apretar una pelota/],
  abs: [/abdominal|plancha|encogimiento(?!s? de hombro)|dead bug|mountain|hipopresivo|press pallof|flexion de tronco|elevacion .*piernas|flexion de caderas|crunch/],
  obliques: [/oblicuo|plancha lateral|giro.*(cintura|tronco)|rotacion de (cintura|tronco)|lateral de (tronco|la pelvis)|encogimientos laterales|press pallof/],
  back: [pull, /dorsal(?!flex)|pullover|pull over|espalda|romboide|escapul/],
  lumbar: [/lumbar|multifidus|paravertebral|extension de tronco|hiperextension|superman|buenos dias|peso muerto/],
  glutes: [lower, /gluteo|empuje de cadera|extension de pierna atras|extensores de (la )?cadera|piramidal|peso muerto|puente|hip thrust|press de cadera|extension de (una )?cadera|elevacion de (la )?(pelvis|cadera)|patada atras|almeja/],
  abductors: [/abductor|abduccion.*(cadera|pierna)|almeja|lateral de pierna|pierna tumbado de lado/],
  adductors: [/ad+uctor|ad+uc+ion.*(cadera|pierna)|sumo/],
  quads: [lower, /cuadriceps|extension de (una )?(pierna(?! atras| y brazo)|rodilla)|curl nordico invertido|extension femoral/],
  hamstrings: [/isquio|estiramiento (de )?femoral|contraccion isometrica de femoral|biceps femoral|curl femoral|peso muerto|buenos dias|flexion de rodilla|flexion de piernas|curl nordico(?! invertido)/],
  calves: [/gemelo|pantor+illa|soleo|elevacion de talon|flexion plantar|saltar a la comba/]
}

export function muscleGroups(name) {
  const text = normalizeExercise(name)
  return Object.keys(rules).filter(key => rules[key].some(pattern => pattern.test(text)))
}

export function filterExercises(catalog, query, group) {
  const words = normalizeExercise(query).trim().split(/\s+/).filter(Boolean)
  return catalog.filter(item => (!group || item.groups.includes(group)) &&
    words.every(word => item.searchName.includes(word)))
}
