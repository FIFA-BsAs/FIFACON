// Approved reference: FIFACON XXVI abstract book, printed pp. 1–7, 11–12, 37–39.
// Biographies: congress spreadsheet, Charlas plenaextraestelares, column D (2026-12-08).
// Incomplete/absent biographies are deliberately not substituted.
import type { Content } from './content';
import { finalDecemberSchedule } from './finalDecemberSchedule';

type Session = Content['days'][number]['sessions'][number];
type Contribution = NonNullable<Session['contributions']>[number];
type WorkText = Pick<Session,'title'|'author'|'description'>;
const sourceWorks = finalDecemberSchedule.flatMap(day => day.sessions.flatMap<WorkText>(session =>
  session.contributions?.length ? session.contributions : [session]));
const work = (author: string): Contribution => {
  const found = sourceWorks.find(item => item.author === author);
  if (!found) throw new Error(`Missing book contribution: ${author}`);
  return {title:found.title, author:found.author || '', description:found.description, time:''};
};
const entry = (author: string, time = ''): Contribution => ({...work(author), time});
const talk = (author: string, time: string): Session => ({...entry(author,time), type:'Charla invitada'});
const event = (time: string,title: string,description: string,type: string): Session => ({time,title,description,type});
const coffee = (time: string) => event(time,'Coffee break','Pausa para el café.','Pausa');
const lunch = (time = '12:00') => event(time,'Almuerzo','Pausa para el almuerzo.','Pausa');
const close = () => event('18:00','Cierre','Cierre de la jornada.','Cierre');
const students = (time: string,contributions: Contribution[]): Session => ({time,title:'Presentaciones de estudiantes',description:'',type:'Bloque de charlas',contributions});
const posters = (day: number,time: string): Session => {
  const source = finalDecemberSchedule[day].sessions.find(session=>session.type==='Pósteres')!;
  return {...structuredClone(source),time,title:'Sesión de pósteres'};
};
const charles: Contribution = {
  "title": "¿Cómo atrapar una partícula cargada?",
  "author": "Lara Charles, Dana Cohen",
  "description": "¿Se puede encerrar una partícula cargada usando solo campos eléctricos? Con un potencial estático, no: si atrae en una dirección, repele en la perpendicular. La trampa de Paul propone un truco: sumarle a ese potencial uno igual que oscila en el tiempo. En esta charla vamos a ver cómo funciona. Nos preguntamos cuándo la partícula queda atrapada y cuándo escapa, qué trayectorias describe y que frecuencias caracterizan la dinámica del sistema. Para eso, planteamos el problema desde su Lagrangiano, lo llevamos a la ecuación de Mathieu y exploramos los parámetros que separan estabilidad de inestabilidad.",
  "time": "15:30"
};
const zaidan: Contribution = {
  "title": "Estudio de EEC en colisiones de iones pesados en el LHC para CMS",
  "author": "Zoe Zaidan",
  "description": "El energy-energy correlator (EEC) de dos puntos constituye un observable, estudiado también teóricamente, de la estructura angular de los jets. Este póster presenta una medición del EEC entre las componentes cargadas de dos hadrones B contenidos en un mismo jet anti-kT de parámetro $R = 0{,}4$. La medición es sensible al splitting colineal $g \\to b\\bar{b}$ y a la posterior fragmentation de los quarks pesados. Complementariamente, estudiamos la asimetría de $p_T$ de ambos componentes.\n\nEl trabajo se realizó con datos de colisiones protón-protón registrados por el experimento CMS con una energía de centro de masa de $\\sqrt{s} = 5{,}36\\,\\mathrm{TeV}$. Se seleccionan jets con $p_T > 100\\,\\mathrm{GeV}$ y $|\\eta| < 2$.\n\nEn este trabajo, las componentes cargadas de los dos hadrones B se reconstruyen parcialmente en b-tagged jets, usando vértices secundarios como punto de partida para la reconstrucción y una NN para identificar los productos cargados de los decaimientos. La contribución de los jets que contienen al menos dos hadrones B se extrae mediante un template fit en la suma de las masas invariantes de los dos candidatos reconstruidos. Las distribuciones de señal ponderadas por el EEC resultantes se someten a unfolding en el $p_T$ del jet y en el observable. La distribución corregida permite poner a prueba la QCD perturbtiva y el modelado de la producción de sabores pesados en las lluvias partonicas generadas, y sirve además como referencia para futuros estudios en colisiones plomo-plomo a la misma energía de centro de masa nucleon-nucleon.",
  "time": "13:40"
};
const rosenbaum: Session = {
  "title": "El Ser del Investigador Científico: Física y Trabajo Social",
  "author": "Marcos Rosenbaum",
  "description": "¿Qué relación existe entre lo que investigamos y quiénes somos? ¿Cuánto influye nuestra personalidad, nuestros intereses y nuestras convicciones en el camino académico y profesional que elegimos? ¿Es la pasión una necesidad al momento de investigar?\n\nA partir de su experiencia y reflexiones sobre estos temas, el Doctor en Física y Licenciado en Trabajo Social Marcos Rosenbaum propone abrir un espacio de intercambio y debate alrededor de estas preguntas. La idea es reflexionar sobre la relación entre la investigación y la identidad personal, las motivaciones que nos llevan a elegir determinados caminos y la posibilidad de explorar otros intereses más allá de nuestra formación.",
  "time": "16:05",
  "type": "Conversatorio"
};

export const completeSpeakerBios: Record<string,string> = {
  "Juan Roederer": "Juan Gualterio Roederer nació en 1929 en Trieste, Italia. Realizó su formación inicial en Viena y, a los 10 años, emigró a la Argentina. En 1952 se doctoró en Ciencias Fisicomatemáticas en la Universidad de Buenos Aires (UBA), incorporándose ese mismo año a la Comisión Nacional de Energía Atómica (CNEA). Entre 1953 y 1955 fue becario en el Max Planck Institut für Physik bajo la dirección de Werner Heisenberg, tras lo cual regresó al país para desempeñarse como Director del Laboratorio Nacional de Radiación Cósmica. En 1958 concursó y ganó el cargo de Profesor Titular de la FCEN-UBA. Dentro de sus múltiples aportes a nuestra facultad, Juan fue uno de los cuatro miembros de la llamada Comisión Babini que desarrolló el Reglamento del nombramiento de profesores de dedicación exclusiva, hito fundamental para unificar la investigación con la enseñanza universitaria.\n\nTras la lamentable Noche de los Bastones Largos y el éxodo masivo de docentes e investigadores, continuó su carrera en el exterior como Profesor en la University of Denver desde 1966 hasta 1977, para luego desempeñar el cargo en la University of Alaska, donde ejerció desde 1977 hasta 2014 y fue nombrado Profesor Emérito en 1993. Allí fue director del renombrado Instituto de Geofísica de Alaska, y, nombrado dos veces por el Presidente Reagan, presidió la Comisión Nacional de Estudios Árticos de los EEUU. Asimismo, desde 2016 hasta el presente se desempeña como Profesor Afiliado en la University of Colorado, Boulder.\n\nRoederer es miembro de las Academias de Ciencias de Argentina (Buenos Aires y Córdoba), de Austria y de la World Academy of Sciences (Trieste), además de autor de 10 libros de texto y alrededor de 200 trabajos de investigación en distintas ramas de la ciencia, tales como física del espacio, psicoacústica, política de la ciencia y teoría de la información.",
  "Galo Soler Illia": "El primer contacto de Galo Soler Illia con la ciencia fue cuando quemó la mesa del comedor de sus padres con su primer juego de química. Luego recapacitó y estudió Química en Exactas UBA. Es Investigador Superior del CONICET en el Instituto de Nanosistemas de la UNSAM que fundó y dirige desde 2015. Es Profesor Titular en Exactas, y en la Escuela de Bio y Nanotecnologías, UNSAM. Ha publicado numerosos artículos científicos, y libros de divulgación. Ha registrado patentes, fundado la empresa Hybridon, y ha coordinado proyectos nacionales e internacionales, en conjunto con instituciones y empresas. Ha formado una nueva generación de becarios en química, ciencia de materiales y nanotecnología. Fue distinguido con diversos premios, entre los que se destacan el Konex de Platino (2013), Gran Premio INNOVAR y Bunge y Born (2022). Es miembro de la Academia Nacional de Ciencias, y vicepresidente y de la Academia Nacional de Ciencias Físicas Exactas, y Naturales.\n\nSe dedica a diseñar y producir nuevos materiales inteligentes utilizando métodos químicos inspirados en la Naturaleza, con aplicaciones en salud, ambiente y energías renovables. Su trabajo se desarrolla en la frontera de la química, la física y la nanotecnología. En su tiempo libre, disfruta de la lectura, el fútbol y la Naturaleza.",
  "Sergio Paron": "Doctor en Física UBA. Investigador Principal de CONICET. Miembro del Grupo Medio Interestelar y Astroquímica (MIAs)",
  "Carla Pallavicini": "Carla Pallavicini es Licenciada y Doctora en Física por la Universidad de Buenos Aires (UBA). Realizó su doctorado en el área de biofísica y posteriormente orientó su investigación hacia la neurociencia cognitiva y el estudio de la conciencia. Realizó estancias posdoctorales en FLENI y en la Université Paris Cité, esta última como becaria Marie Skłodowska-Curie de la Unión Europea.\n\nActualmente es Investigadora Adjunta del CONICET en el Instituto de Física Interdisciplinaria y Aplicada (INFINA, UBA–CONICET) e integrante del Laboratorio de Neurociencia Cognitiva Computacional (COCUCO). Su investigación combina herramientas de la física de sistemas complejos, el aprendizaje automático, la neuroimagen y la experimentación para estudiar las bases neurobiológicas de la experiencia consciente. En particular, se interesa por comprender cómo la organización y la dinámica cerebral dan lugar a diferentes estados y cualidades de la conciencia, con especial énfasis en el estudio de la experiencia humana en contextos naturalistas.",
  "Emiliano Marachlian": "Emiliano Marachlian estudió Física en el Departamento de Física de la FCEN-UBA. Su paso por la carrera coincidió con la crisis de 2001 y, con ella, la necesidad de involucrarse: fue docente, representante estudiantil en el CODEP y parte de las primeras ediciones de la FIFA.\nSus intereses académicos lo llevaron hacia la biología. Realizó su tesis de licenciatura en el laboratorio de Gabriel Mindlin y luego su doctorado en Biología en el laboratorio de Fernando Locatelli, ya dedicado de lleno a la neurociencia, estudiando cómo el cerebro codifica estímulos y cómo la experiencia modifica esa codificación.\nRealizó un posdoctorado con una beca Marie Curie en la École Normale Supérieure de París, Francia, en el laboratorio de Germán Sumbre, donde estudió el flujo de información a través de todo el cerebro mediante imágenes de cerebro completo en larvas de pez cebra. Desde su regreso en 2025 es docente con dedicación exclusiva en el Departamento de Física y dirige un grupo con sede en el IFIByNE, enfocado en entender cómo el cerebro de estos animales integra su estado interno con la información del mundo exterior para tomar decisiones adaptativas.",
  "Paula Villar": "Doctora y Licenciada en Ciencias Físicas por la Universidad de Buenos\nAires (UBA), Paula Inés Villar es profesora adjunta del Departamento\nde Física de la UBA, investigadora independiente del CONICET en el\nInstituto de Física de Buenos Aires (IFIBA) y codirectora de QuFiPhi\n(Quantum Field Phenomena and Information Theory).\n\nSu investigación se centra en los sistemas cuánticos abiertos y las\nfluctuaciones cuánticas, con especial interés en la interacción entre\nsistemas cuánticos y campos cuánticos, tanto en equilibrio como fuera\ndel equilibrio. Sus investigaciones abarcan fenómenos asociados a las\nfluctuaciones del vacío, como el efecto Casimir y la generación de\npartículas, así como aspectos geométricos y de información de la\ndinámica de sistemas cuánticos abiertos. Utiliza circuitos\nsuperconductores como plataformas para emular y explorar la\ninteracción luz-materia en sistemas disipativos.",
  "Pablo Mininni": "Licenciado en 1999 y doctorado en 2003, Pablo Mininni es físico en la Universidad de Buenos Aires. Desde 2004 hasta 2007 realizó una estancia posdoctoral y más tarde como científico en el National Center for Atmospheric Research (NCAR) en Estados Unidos. Desde 2007 es profesor en el Departamento de Física de la UBA, donde también fue director entre 2011 y 2015. Recibió el premio Houssay (2010) y el premio ICTP (2012). Desde 2022, es el director de INFINA, un instituto CONICET-UBA dedicado a la física interdisciplinaria y aplicada. Su trabajo se centra en la turbulencia multi-escala, la magnetohidrodinámica, los flujos geofísicos y atmosféricos, y los fluidos cuánticos, combinando simulaciones numéricas, métodos estadísticos, análisis espectral y experimentos de dinámica de fluidos.",
  "Andrea Bragas": "Andrea Bragas es doctora en Física por la Universidad de Buenos Aires, profesora titular en Exactas UBA, investigadora principal del CONICET y directora del Laboratorio de Electrónica Cuántica. Su investigación se centra en la interacción entre luz y materia en la nanoescala."
};

export const bookSchedule: Content['days'] = [
  {label:'Miércoles 9',sessions:[
    event('09:00','Apertura','Apertura del congreso.','Apertura'),
    talk('Emiliano Marachlian','09:30'),coffee('10:15'),talk('Susana Landau','10:30'),talk('Carla Pallavicini','11:15'),lunch(),
    students('13:00–14:30',[entry('Federico Winkel','13:00'),entry('Candelaria Rico','13:20'),entry('Mora Gocalves, Denisse Sciamarella, Rodrigo Castro','13:40'),entry('Tomás Ciccarella','14:00')]),
    talk('Pablo Mininni','14:30'),
    students('15:15–16:05',[entry('Franco Tecchi','15:15'),charles,entry('Mariano Solis, Valentín Ferrería, Martín Dolinsky, Francisco Apolo, Mariano Pereira Paz, Marina Meira, Ignacio Dau, Victor Tambornino y Martina Folgado','15:45')]),
    rosenbaum,coffee('16:45'),posters(0,'17:00–18:00'),close(),
  ]},
  {label:'Jueves 10',sessions:[
    talk('Andrea Bragas','09:15'),coffee('10:00'),talk('Galo Juan De Ávila Arturo Soler Illia','10:15'),
    {...structuredClone(finalDecemberSchedule[1].sessions.find(s=>s.type==='Panel')!),time:'11:00'},lunch('11:45'),
    students('13:00–14:30',[entry('Mateo Barnes','13:00'),entry('Maia Curti Pérez, Facundo Drocco, Valentina Russo','13:20'),entry('Juan Bautista Giordano, Pablo Mininni','13:40'),entry('Mateo Eljatib','14:00')]),
    talk('Juan G. Roederer','14:30'),
    students('15:15–16:45',[entry('Nicolas Arcuschin Moreno','15:15'),entry('Mateo Koifman','15:35'),entry('Valentin E. Salari','15:55'),entry('Sebastián Francisquez','16:15')]),
    coffee('16:45'),posters(1,'17:00–18:00'),close(),
  ]},
  {label:'Viernes 11',sessions:[
    talk('Laura Estrada','09:30'),coffee('10:15'),talk('Sergio Paron','10:30'),talk('Estefanía Coluccio Leskow','11:15'),lunch(),
    students('13:00–14:30',[entry('Joaquín Iturriza Ramirez','13:00'),entry('María del Pilar Aguiar, Demian Mandara, Rocco Fodaro','13:20'),zaidan,entry('Teodoro Ibar Jalil','14:00')]),
    talk('Paula Villar','14:30'),
    students('15:15–16:05',[entry('Ailen Zeron, Santiago Salvador Mayorga','15:15'),entry('Martina Ivana Farias, Axel Joaquin Schinder','15:30'),entry('Tomás Gold','15:45')]),
    posters(2,'16:05–16:45'),coffee('16:45'),
    {...structuredClone(finalDecemberSchedule[2].sessions.find(s=>s.type==='Visita')!)},close(),
  ]},
];

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const personKey = (name: string) => {
  const key=fold(name);
  return key === 'juan g roederer' ? 'juan roederer' : key === 'pablo minnini' ? 'pablo mininni' : key;
};

export function applyBookCorrections(draft: Content): Pick<Content,'days'|'speakers'|'eventTime'> {
  const days=structuredClone(bookSchedule);
  const previousWorks=draft.days.flatMap(day=>day.sessions.flatMap<WorkText>(s=>s.contributions?.length?s.contributions:[s]));
  for (const day of days) {
    const prior=draft.days.find(d=>d.label===day.label);
    for (const session of day.sessions) {
      const priorSession=prior?.sessions.find(s=>s.title===session.title && s.time.slice(0,5)===session.time.slice(0,5))
        ?? prior?.sessions.find(s=>s.title===session.title);
      if(priorSession?.summaryFont)session.summaryFont=priorSession.summaryFont;
      if(priorSession?.summarySize)session.summarySize=priorSession.summarySize;
      // Retain equivalent edited abstract text (including the LaTeX correction), never old scheduling.
      for (const item of session.contributions || [session]) {
        const priorWork=previousWorks.find(w=>w.title===item.title);
        if(priorWork?.description && !['Bloque de charlas','Pausa','Pósteres','Cierre'].includes(session.type || ''))item.description=priorWork.description;
        else if(session.contributions && session.type==='Bloque de charlas' && priorWork?.description)item.description=priorWork.description;
        // The form and the existing oral entry use Goncalves; the book's Gocalves is a typo.
        if(item.author?.startsWith('Mora Gocalves,')) item.author=item.author.replace('Mora Gocalves,','Mora Goncalves,');
      }
    }
  }
  const speakers=structuredClone(draft.speakers);
  const bios=new Map(Object.entries(completeSpeakerBios).map(([name,bio])=>[personKey(name),bio]));
  for (const speaker of speakers) {
    if (personKey(speaker.name)==='pablo mininni')speaker.name='Pablo Mininni';
    const bio=bios.get(personKey(speaker.name));
    if(bio)speaker.bio=bio;
  }
  for (const name of ['Andrea Bragas','Laura Estrada']) {
    if(speakers.some(s=>personKey(s.name)===personKey(name)))continue;
    const session=days.flatMap(d=>d.sessions).find(s=>s.author===name)!;
    speakers.push({name,affiliation:'',talk:session.title,bioTitle:`Más información sobre ${name.split(' ')[0]}`,bio:bios.get(personKey(name)) || ''});
  }
  return {days,speakers,eventTime:'Miércoles: 9 a 18 h · Jueves: 9:15 a 18 h · Viernes: 9:30 a 18 h'};
}
