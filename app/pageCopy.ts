import { z } from 'zod';

export const copyFields = {
  customMark: ["Secciones personalizadas", "Rótulo sin nombre de navegación", "FIFA CON"],
  customTitle: ["Secciones personalizadas", "Título por defecto", "Nueva sección"],
  customLink: ["Secciones personalizadas", "Enlace por defecto", "Más información"],
  tabTitle: ["Encabezado y pie","Título de la pestaña","FIFA CON · Congreso de estudiantes de Física"],
  siteDescription: ["Encabezado y pie","Descripción del sitio","Tercera edición. Diciembre de 2026. De estudiantes para estudiantes."],
  suffix: ["Encabezado y pie","Edición junto al nombre","/ XXVI"],
  menu: ["Encabezado y pie","Botón del menú móvil","Menú"],
  login: ["Encabezado y pie","Acceso al editor","Acceso de edición ↗"],
  on: ["Encabezado y pie","Activar modo claro","Crear un fotón"],
  off: ["Encabezado y pie","Activar modo oscuro","Absorber un fotón"],
  back: ["Encabezado y pie","Enlace al inicio","Volver arriba ↑"],
  flyer: ["Encabezado y pie","Enlace al flyer","Ver flyer ↗"],
  pause: ["Encabezado y pie","Pausar animación","Pausar partículas"],
  resume: ["Encabezado y pie","Reanudar animación","Reanudar partículas"],
  soon: ["Portada y datos","Estado de la portada","Próximamente"],
  heroButton: ["Portada y datos","Botón de la portada","Conocé el encuentro"],
  heroFoot: ["Portada y datos","Leyenda inferior izquierda","FÍSICA / COMUNIDAD / NUEVAS PREGUNTAS"],
  explore: ["Portada y datos","Leyenda inferior derecha","SEGUÍ EXPLORANDO ↓"],
  when: ["Portada y datos","Etiqueta de fecha","CUÁNDO"],
  where: ["Portada y datos","Etiqueta de sede","DÓNDE"],
  mode: ["Portada y datos","Etiqueta de modalidad","MODALIDAD"],
  aboutLabel: ["Encuentro, programa y expositores","Rótulo del encuentro","EL ENCUENTRO"],
  studentsA: ["Encuentro, programa y expositores","Lema, primera línea","De estudiantes."],
  studentsB: ["Encuentro, programa y expositores","Lema, segunda línea","Para estudiantes."],
  agendaLabel: ["Encuentro, programa y expositores","Rótulo del programa","PROGRAMA"],
  speakersLabel: ["Encuentro, programa y expositores","Rótulo de expositores","EXPOSITORES"],
  speakersTitle: ["Encuentro, programa y expositores","Título de expositores","Voces que expanden\nel universo."],
  speakerBioTemplate: ["Encuentro, programa y expositores","Título por defecto del desplegable ({nombre} se reemplaza automáticamente)","Más información sobre {nombre}"],
  speakerMark: ["Encuentro, programa y expositores","Leyenda de las tarjetas","FIFA CON"],
  joinLabel: ["Participación e información","Rótulo de participación","PARTICIPAR"],
  pending: ["Participación e información","Inscripción sin enlace","Inscripción próximamente"],
  infoLabel: ["Participación e información","Rótulo de información","NOS ENCONTRAMOS"],
  infoTitle: ["Participación e información","Título de información","Las coordenadas."],
  campusMap: ["Participación e información","Acceso al plano interactivo del campus","Explorar el mapa de Ciudad Universitaria en Mi Exactas"],
  map: ["Participación e información","Enlace al mapa","Cómo llegar ↗"],
  faq: ["Participación e información","Título de preguntas frecuentes","Antes de venir"],
  act: ["Cronograma · actividades","Etiqueta de actividad","ACTIVIDAD"],
  wait: ["Cronograma · actividades","Estado de espera","EN ESPERA"],
  noTime: ["Cronograma · actividades","Leyenda sin horario","FIFA CON"],
  noKind: ["Cronograma · actividades","Tipo por defecto","Encuentro"],
  noTitle: ["Cronograma · actividades","Título por defecto","Actividad por anunciar"],
  noDesc: ["Cronograma · actividades","Descripción por defecto","Pronto compartiremos más información sobre esta actividad."],
  emptyTitle: ["Cronograma · actividades","Título de jornada vacía","Próxima señal."],
  emptyDesc: ["Cronograma · actividades","Descripción de jornada vacía","Las actividades de esta jornada se anunciarán próximamente."],
  countOf: ["Cronograma · actividades","Separador del contador","DE"],
  noActivities: ["Cronograma · actividades","Contador vacío","SIN ACTIVIDADES"],
  prev: ["Cronograma · actividades","Botón anterior","← Anterior"],
  next: ["Cronograma · actividades","Botón siguiente","Siguiente →"],
  emptyList: ["Cronograma · actividades","Lista vacía","Sin actividades cargadas."],
  channel: ["Osciloscopio · display","Prefijo del canal","CH"],
  run: ["Osciloscopio · display","Estado del display","▶ RUN"],
  base: ["Osciloscopio · display","Base de tiempo y muestreo","M 40.0 ns / 2.50 GS/s"],
  trigger: ["Osciloscopio · display","Estado del disparo","T ↗ Trig’d"],
  overview: ["Osciloscopio · display","Escala de la vista general","M 200 ns"],
  marker: ["Osciloscopio · display","Marcador de disparo","T"],
  vdiv: ["Osciloscopio · display","División vertical","2.50 V/div"],
  tdiv: ["Osciloscopio · display","División horizontal","40.0 ns/div"],
  freq: ["Osciloscopio · display","Etiqueta de frecuencia","Freq"],
  unit: ["Osciloscopio · display","Unidad de frecuencia","MHz"],
  vpp: ["Osciloscopio · display","Lectura pico a pico","Vpp 10.0 V"],
  zero: ["Osciloscopio · display","Lectura de tiempo","T → 0.00000 s"],
  level: ["Osciloscopio · display","Nivel de disparo","↗ 0.00 V"],
  sim: ["Osciloscopio · display","Leyenda de simulación","SIMULATION / SEÑALES ILUSTRATIVAS"],
} as const;
export type CopyKey = keyof typeof copyFields;
export type PageCopy = Record<CopyKey, string>;
export const copyKeys = Object.keys(copyFields) as CopyKey[];
export const defaultCopy = Object.fromEntries(copyKeys.map(key => [key, copyFields[key][2]])) as PageCopy;
const shape = Object.fromEntries(copyKeys.map(key => [key, z.string().max(500).default(defaultCopy[key])])) as Record<CopyKey, z.ZodDefault<z.ZodString>>;
export const pageCopySchema = z.preprocess(value => {
  if (value && typeof value === 'object' && !('speakerBioTemplate' in value) && 'speakerBioLabel' in value) {
    const previous = value.speakerBioLabel;
    if (typeof previous === 'string' && previous.trim() && previous !== 'Biografía') {
      return { ...value, speakerBioTemplate: previous };
    }
  }
  return value;
}, z.object(shape).default(defaultCopy));

export function speakerBioTitle(name: string, template: string) {
  return (template.trim() || defaultCopy.speakerBioTemplate).replaceAll('{nombre}', () => name.trim() || 'el charlista');
}
