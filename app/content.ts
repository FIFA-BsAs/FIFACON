import { sectionStyleSchema } from './sectionStyle';
import { defaultCopy, pageCopySchema } from './pageCopy';
import { z } from 'zod';
import { decemberSchedule } from './decemberSchedule';
import { fontIds, defaultTypography } from './typography';
import { sectionKinds, builtInSections } from './sections';
import { blocksSchema } from './blocks';
const text = z.string().max(5000);
const short = z.string().max(250);
const scheduledAuthors = new Map(decemberSchedule.flatMap(day => day.sessions
  .filter(session => session.type === 'Charla')
  .map(session => [session.title, session.description] as const)));

const sessionSchema = z.object({
  time: short, title: short, type: short, description: text,
  contributions: z.array(z.object({
    time: short, title: short, author: z.string().max(1500), description: z.string().max(12000),
  })).max(40).optional(),
  author: short.optional(), summaryFont: z.enum(fontIds).optional(),
  summarySize: z.number().int().min(14).max(32).optional(),
}).transform(session => {
  if (session.author !== undefined) return session;
  const credit = scheduledAuthors.get(session.title.trim());
  if (!credit) return session;
  const [firstLine, ...body] = session.description.trimStart().split(/\r\n?|\n/);
  const name = firstLine.trim();
  const match = credit.match(/^(.+) (\p{L})\.$/u);
  const fullName = match && name.startsWith(match[2]) && name.endsWith(' ' + match[1])
    && /^[\p{L}’' -]+$/u.test(name);
  if (name !== credit && !fullName) return session;
  return {...session, author: name, description: body.join('\n').trimStart()};
});
const link = z.string().max(2000).refine(v=>{if(!v)return true;try{return new URL(v).protocol==='https:'}catch{return false}}, 'Usá una dirección que empiece con https://');
const pageSectionSchema=z.object({id:z.string().max(60).regex(/^(portada|datos|encuentro|programa|expositores|participar|informacion|custom-[a-z0-9-]+)$/),kind:z.enum(sectionKinds),visible:z.boolean(),showLabel:z.boolean().optional(),navLabel:z.string().max(40),title:short,body:text,linkUrl:link,linkLabel:short,blocks:blocksSchema.optional(),blocksPosition:z.enum(['before','after']).optional(),appearance:sectionStyleSchema.optional(),typography:z.object({headings:z.enum(fontIds).optional(),body:z.enum(fontIds).optional(),labels:z.enum(fontIds).optional()}).optional(),layout:z.enum(['original','stack','columns2','columns3']).optional(),blockGap:z.number().min(0).max(120).optional(),nativeLayout:z.enum(['original','stack','columns']).optional()});
const frameSchema = z.object({
  brand: short.default('FIFA'),
  model: short.default('/ SCOPE 03'),
  header: short.default('OSCILOSCOPIO DEL ENCUENTRO'),
  footerLeft: short.default('FÍSICA / COMUNIDAD / NUEVAS PREGUNTAS'),
  footerRight: short.default('DSO / {canales}'),
  channels: short.default('CANALES · JORNADAS'),
  activities: short.default('ACTIVIDADES'),
});
const defaultFrame = frameSchema.parse({});

const storedContentSchema = z.object({
  copy: pageCopySchema,
  textLogo: z.boolean().default(false),
  scopeFrame: frameSchema.default(defaultFrame),
  showScheduleTimes:z.boolean().default(false),
  scheduleSummaryFont:z.enum(fontIds).optional(),
  particlesEnabled:z.boolean().default(true),
  pageSections:z.array(pageSectionSchema).max(25).superRefine((sections,ctx)=>{const ids=new Set<string>();for(const section of sections){if(ids.has(section.id)||(section.kind==='custom'?!section.id.startsWith('custom-'):section.id!==section.kind)){ctx.addIssue({code:z.ZodIssueCode.custom,message:'Secciones duplicadas o inválidas'});}ids.add(section.id);}}).default(builtInSections),
  typography: z.object({headings:z.enum(fontIds).default('original'),body:z.enum(fontIds).default('original'),labels:z.enum(fontIds).default('original')}).default(defaultTypography),
  name:short.min(1), edition:short, tagline:short, headline:text, date:short, eventTime:short.optional(), flyerUrl:link.optional(), flyerFile:z.object({id:z.string().regex(/^[a-f0-9]{64}$/),ext:z.enum(['pdf','jpg','png','webp'])}).optional(), venue:short, address:short, modality:short,
  aboutTitle:short, about:text, activities:short, registrationTitle:short, registrationText:text, registrationLabel:short,
  instagramUrl:link.optional(), registrationUrl:link, email:z.union([z.literal(''),z.string().email().max(250)]), mapUrl:link, mapLocation:short.optional(),
  agendaTitle:short.default('Ideas en movimiento.'), agendaNote:short, speakersNote:short,
  days:z.array(z.object({label:short.min(1),sessions:z.array(sessionSchema).max(40)})).min(1).max(10),
  speakers:z.array(z.object({
    name:short, affiliation:short, talk:text,
    bioTitle:short.optional(), bio:text.optional(), abstract:text.optional(), caption:short.optional(),
    align:z.enum(['left','center','right']).optional(),
    photo:z.object({
      id:z.string().regex(/^[a-f0-9]{64}$/), alt:short,
      x:z.number().min(0).max(100), y:z.number().min(0).max(100),
      zoom:z.number().min(1).max(3),
    }).optional(),
  })).max(30),
  faqs:z.array(z.object({question:short,answer:text})).max(20),
});
export const contentSchema = z.preprocess(value => {
  // Older records used this stored value to display “NUEVA EDICIÓN”.
  if (value && typeof value === 'object' && !('copy' in value) &&
      'edition' in value && value.edition === '3RA EDICIÓN') {
    return {...value, edition:'NUEVA EDICIÓN'};
  }
  return value;
}, storedContentSchema);
export type Content = z.infer<typeof contentSchema>;
export const initialContent:Content={
 copy:defaultCopy,textLogo:false,scopeFrame:defaultFrame,
 showScheduleTimes:false,particlesEnabled:true,pageSections:structuredClone(builtInSections),
 typography:{...defaultTypography},
 name:'FIFA CON',edition:'NUEVA EDICIÓN',tagline:'De estudiantes para estudiantes',headline:'Vuelve el congreso de estudiantes de Física después de 7 años.',date:'Diciembre de 2026',venue:'Sede por confirmar',address:'Facultad, edificio y dirección a confirmar',modality:'Modalidad por confirmar',
 aboutTitle:'Las preguntas nos vuelven a encontrar.',about:'Vuelve FIFA CON: un encuentro de estudiantes para estudiantes, para compartir física, intercambiar ideas y darle lugar a nuevas preguntas.\n\nEn esta tercera edición nos encontramos alrededor de charlas estelares e investigaciones independientes. Pronto vamos a compartir el programa y todos los detalles para participar.',activities:'Charlas estelares · Investigaciones independientes',
 registrationTitle:'Tu próxima pregunta empieza acá.',registrationText:'Próximamente vamos a anunciar cómo participar, las fechas de inscripción y la convocatoria de trabajos.',registrationLabel:'Inscribirme',registrationUrl:'',email:'',mapUrl:'',agendaTitle:'Ideas en movimiento.',agendaNote:'Programa ilustrativo · actividades y horarios por confirmar',speakersNote:'Expositores por anunciar',
 days:[{label:'Jornada 01',sessions:[{time:'09:00',title:'Acreditación y bienvenida',description:'Recepción de participantes.',type:'Apertura'},{time:'10:00',title:'Charla estelar',description:'Tema y expositor/a por confirmar.',type:'Conferencia'},{time:'11:30',title:'Preguntas en común',description:'Un espacio de intercambio entre estudiantes.',type:'Conversación'},{time:'14:00',title:'Investigaciones independientes',description:'Presentaciones de trabajos de estudiantes.',type:'Presentaciones'}]},{label:'Jornada 02',sessions:[{time:'09:30',title:'Ideas en construcción',description:'Tema y coordinación por confirmar.',type:'Taller'},{time:'11:00',title:'Cruces entre disciplinas',description:'Invitados/as por confirmar.',type:'Conversación'},{time:'14:00',title:'Nuevas preguntas',description:'Presentación y discusión de trabajos.',type:'Presentaciones'},{time:'16:00',title:'Lo que nos llevamos',description:'Puesta en común y cierre del encuentro.',type:'Cierre'}]}],
 speakers:[{name:'Próximamente',affiliation:'Expositor/a por confirmar',talk:'Charla estelar'},{name:'Próximamente',affiliation:'Expositor/a por confirmar',talk:'Investigaciones independientes'},{name:'Próximamente',affiliation:'Expositor/a por confirmar',talk:'Nuevas perspectivas'}],
 faqs:[{question:'¿Quiénes pueden participar?',answer:'El encuentro está pensado de estudiantes para estudiantes. Pronto compartiremos los requisitos de participación.'},{question:'¿La inscripción tiene costo?',answer:'Las condiciones de inscripción se anunciarán próximamente.'},{question:'¿Puedo presentar mi investigación?',answer:'Próximamente publicaremos la convocatoria, los formatos y las fechas para presentar trabajos.'},{question:'¿Se entregan certificados?',answer:'Las condiciones de asistencia y certificación están por confirmar.'}],
};
