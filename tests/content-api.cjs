const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const ts=require('typescript');
const sqlite=new DatabaseSync(':memory:');
sqlite.exec(fs.readFileSync('drizzle/0000_gray_killraven.sql','utf8'));
const DB = {
 prepare(sql) {
  const statement = sqlite.prepare(sql);
  return {
   bind(...values) {
    return {
     async first() { return statement.get(...values) || null; },
     async run() { const result = statement.run(...values); return {meta:{changes:Number(result.changes)}}; }
    };
   }
  };
 }
};
let identity=null;
const cache=new Map();
function load(filename){filename=path.resolve(filename);if(cache.has(filename))return cache.get(filename).exports;const m={exports:{}};cache.set(filename,m);const code=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const localRequire=name=>{if(name==='cloudflare:workers')return {env:{DB,EDITOR_EMAILS:'editor@example.test'}};if(name==='next/headers')return {headers:async()=>new Headers(identity?{'oai-authenticated-user-id':identity.id,'oai-authenticated-user-email':identity.email}:{})};if(name==='next/navigation')return {redirect:()=>{throw new Error('Unexpected redirect')}};if(name.startsWith('.'))return load(path.resolve(path.dirname(filename),name)+'.ts');return require(name)};
 new Function('require','module','exports',code)(localRequire,m,m.exports);return m.exports;
}
(async()=>{
 const api=load('app/api/content/route.ts'),{initialContent,contentSchema}=load('app/content.ts');
 const legacy=structuredClone(initialContent);delete legacy.typography;delete legacy.pageSections;delete legacy.showScheduleTimes;delete legacy.particlesEnabled;
 const migrated=contentSchema.parse(legacy);assert.equal(migrated.showScheduleTimes,false);assert.equal(migrated.particlesEnabled,true);assert.equal(migrated.pageSections.length,7);assert.deepEqual(migrated.days,legacy.days);
 assert.deepEqual(contentSchema.parse(legacy).typography,{headings:'original',body:'original',labels:'original'});
 assert.equal((await api.GET()).status,403);
 const payload={content:structuredClone(initialContent),version:0};
 const put=(data=payload,origin='https://congress.test')=>api.PUT(new Request('https://congress.test/api/content',{method:'PUT',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(data)}));
 assert.equal((await put()).status,403);
 identity={id:'unlisted-id',email:'unlisted@example.test'};assert.equal((await put()).status,403);
 identity={id:'editor-site-id',email:'editor@example.test'};
 assert.equal((await put(payload,'https://other.test')).status,403);
 assert.equal((await put(null)).status,400);
 const bad=structuredClone(payload);bad.content.registrationUrl='javascript:alert(1)';assert.equal((await put(bad)).status,400);
 bad.content.registrationUrl='https://';assert.equal((await put(bad)).status,400);
 const invalidFont=structuredClone(payload);invalidFont.content.typography.body='unknown-font';assert.equal((await put(invalidFont)).status,400);
 payload.content.typography={headings:'palatino',body:'palatino',labels:'courier'};
 payload.content.venue='Sede de prueba';
 const duplicate=structuredClone(payload);duplicate.content.pageSections.push(duplicate.content.pageSections[0]);assert.equal((await put(duplicate)).status,400);
 const custom={id:'custom-test',kind:'custom',visible:true,navLabel:'Novedades',title:'Novedades',body:'Texto nuevo',linkUrl:'https://example.com',linkLabel:'Ver más'};
 const invalidLink=structuredClone(payload);invalidLink.content.pageSections.push({...custom,linkUrl:'javascript:alert(1)'});assert.equal((await put(invalidLink)).status,400);
 payload.content.pageSections=payload.content.pageSections.filter(s=>s.kind!=='expositores').reverse();
 payload.content.pageSections.find(s=>s.kind==='encuentro').visible=false;payload.content.pageSections.unshift(custom);
 payload.content.showScheduleTimes=true;payload.content.particlesEnabled=false;
 const {newBlock}=load('app/blocks.ts');
 payload.content.pageSections[0].blocks=[{...newBlock('text'),text:'Bloque persistente',width:'half'}, {...newBlock('button'),text:'Abrir',url:'https://example.com'}, {...newBlock('image'),imageId:'a'.repeat(64),alt:'Prueba'}];
 payload.content.pageSections[0].blocksPosition='before';
 const invalidBlock=structuredClone(payload);invalidBlock.content.pageSections[0].blocks[1].url='javascript:alert(1)';assert.equal((await put(invalidBlock)).status,400);
 const duplicateBlock=structuredClone(payload);duplicateBlock.content.pageSections[0].blocks.push(duplicateBlock.content.pageSections[0].blocks[0]);assert.equal((await put(duplicateBlock)).status,400);
 const invalidImage=structuredClone(payload);invalidImage.content.pageSections[0].blocks[2].imageId='../private';assert.equal((await put(invalidImage)).status,400);
 const tooMany=structuredClone(payload);tooMany.content.pageSections[0].blocks=Array.from({length:41},()=>newBlock('text'));assert.equal((await put(tooMany)).status,400);
 const {defaultSectionStyle}=load('app/sectionStyle.ts');
 payload.content.pageSections[0].appearance={...structuredClone(defaultSectionStyle),skin:'custom',radius:18};
 const invalidStyle=structuredClone(payload);invalidStyle.content.pageSections[0].appearance.dark.background='url(https://example.com)';assert.equal((await put(invalidStyle)).status,400);
 const saved=await put();assert.equal(saved.status,200);assert.equal((await saved.json()).version,1);
 const read=await (await api.GET()).json();assert.equal(read.content.venue,'Sede de prueba');assert.equal(read.version,1);assert.deepEqual(read.content.pageSections,payload.content.pageSections);assert.equal(read.content.showScheduleTimes,true);assert.equal(read.content.particlesEnabled,false);assert.deepEqual(read.content.typography,payload.content.typography);
 assert.equal((await put()).status,409);
 const concurrent={content:structuredClone(initialContent),version:1};
 const responses=await Promise.all([put(concurrent),put(concurrent)]);assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);
 const row=sqlite.prepare('SELECT updated_by FROM site_content').get();assert.equal(row.updated_by,'editor-site-id');
 const publication=load('app/api/publication/route.ts');
 const post=(version,origin='https://congress.test')=>publication.POST(new Request('https://congress.test/api/publication',{method:'POST',headers:{Origin:origin},body:JSON.stringify({version})}));
 assert.equal((await publication.GET()).status,404);
 identity=null;assert.equal((await post(2)).status,403);
 identity={id:'editor-site-id',email:'editor@example.test'};
 assert.equal((await post(2,'https://evil.test')).status,403);
 assert.equal((await post(1)).status,409);
 assert.equal((await post(2)).status,200);
 const frozen=await (await publication.GET()).json();assert.equal(frozen.version,2);
 const updated=structuredClone(initialContent);updated.venue='Borrador privado';
 assert.equal((await put({content:updated,version:2})).status,200);
 assert.deepEqual(await (await publication.GET()).json(),frozen);
 assert.equal((await post(3)).status,200);
 assert.equal((await (await publication.GET()).json()).content.venue,'Borrador privado');
 identity=null;assert.equal((await api.GET()).status,403);
 // The final import upgrades only the observed draft, once, and preserves the published snapshot.
 identity={id:'editor-site-id',email:'editor@example.test'};
 const oldDraft=structuredClone(updated);
 oldDraft.days=[{label:'Miércoles 9',sessions:[{time:'09:30',title:'Plenaria',type:'Charla',description:'',summaryFont:'palatino',summarySize:23}]}];
 sqlite.prepare("UPDATE site_content SET body=?,version=165,updated_at=? WHERE id='main'").run(JSON.stringify(oldDraft),'2026-12-06T01:07:34.501Z');
 const finalDraft=await (await api.GET()).json();
 assert.equal(finalDraft.version,166);
 assert.equal(finalDraft.content.venue,oldDraft.venue);
 assert.equal(finalDraft.content.days[0].sessions[0].summarySize,23);
 assert.equal(finalDraft.content.days[0].sessions[0].summaryFont,'palatino');
 const sessions=finalDraft.content.days.flatMap(d=>d.sessions);
 assert.equal(finalDraft.content.days.length,3);
 assert.deepEqual(finalDraft.content.days.map(d=>d.sessions.at(-1).time),['18:00','18:00','18:00']);
 const studentBlocks=sessions.filter(s=>s.title==='Presentaciones de estudiantes');
 assert.equal(studentBlocks.length,6);
 const talks=studentBlocks.flatMap(s=>s.contributions);
 assert.equal(talks.length,22);
 const posters=sessions.filter(s=>s.type==='Pósteres').flatMap(s=>s.contributions);
 assert.equal(posters.length,26);
 assert.ok([...talks,...posters].every(item=>item.title && item.author && item.description));
 assert.equal(talks.find(item=>item.author==='Agustín Saenz').description,'Resumen pendiente.');
 assert.equal(talks.find(item=>item.author==='Guadalupe Taboada').description,'Resumen pendiente.');
 assert.equal(sessions.find(s=>s.author==='Laura Estrada').description,'Resumen pendiente.');
 assert.equal((await put({content:oldDraft,version:165})).status,409);
 assert.equal((await (await api.GET()).json()).version,166);
 assert.equal((await (await publication.GET()).json()).version,3);
 assert.equal((await put(finalDraft)).status,200);
 // Book correction: exact approved draft, full biographies, styling/photos preserved, no reapplication.
 const bookInput=structuredClone(finalDraft.content);
 bookInput.scheduleSummaryFont='montserrat';
 bookInput.speakers=[
   {name:'Juan G. Roederer',talk:'Diplomacia científica durante la Guerra Fría.',bio:'Versión abreviada',photo:{id:'a'.repeat(64),alt:'Juan Roederer',x:44,y:49,zoom:1}},
   {name:'Paula Villar',talk:'Electrodinámica cuántica en sistemas abiertos: fundamentos y aplicaciones.',bio:'Versión abreviada'},
   {name:'Pablo Minnini',talk:'¿Qué hacemos en FLiP?',bio:'Versión anterior'},
   {name:'Susana Landau',talk:'El lado oscuro del Universo: materia oscura y energía oscura',bio:'Biografía actual a conservar'},
   {name:'Estefanía Coluccio Leskow',talk:'De las partículas al universo',bio:'Biografía completa existente'},
   ...['Carla Pallavicini','Galo Soler Illia','Sergio Parón','Emiliano Marachlian'].map(name=>({name,talk:'Título conservado',bio:'Anterior'})),
 ];
 bookInput.speakers=bookInput.speakers.map(s=>({affiliation:'',...s}));
 sqlite.prepare("UPDATE site_content SET body=?,version=180,updated_at=? WHERE id='main'").run(JSON.stringify(bookInput),'unrelated-draft');
 assert.equal((await (await api.GET()).json()).version,180);
 sqlite.prepare("UPDATE site_content SET updated_at=? WHERE id='main'").run('2026-12-09T00:02:56.389Z');
 const corrected=await (await api.GET()).json();
 assert.equal(corrected.version,181);
 assert.equal(corrected.content.scheduleSummaryFont,'montserrat');
 assert.deepEqual(corrected.content.pageSections,bookInput.pageSections);
 assert.equal(corrected.content.venue,bookInput.venue);
 assert.equal(corrected.content.days[0].sessions[1].summaryFont,'palatino');
 assert.equal(corrected.content.days[0].sessions[1].summarySize,23);
 const actualTimes=corrected.content.days.map(d=>d.sessions.flatMap(s=>s.type==='Bloque de charlas'?s.contributions.map(c=>[c.time,c.author]):[[s.time,s.author||s.title]]));
 assert.deepEqual(actualTimes[0].filter(x=>x[0]<'12:00'),[['09:00','Apertura'],['09:30','Emiliano Marachlian'],['10:15','Coffee break'],['10:30','Susana Landau'],['11:15','Carla Pallavicini']]);
 assert.deepEqual(actualTimes[1].slice(0,5).map(x=>x[0]),['09:15','10:00','10:15','11:00','11:45']);
 assert.deepEqual(actualTimes[0].filter(x=>x[0]>='15:15'&&x[0]<'16:45').map(x=>[x[0],x[1].split(',')[0]]),[['15:15','Franco Tecchi'],['15:30','Lara Charles'],['15:45','Mariano Solis'],['16:05','Marcos Rosenbaum']]);
 assert.deepEqual(actualTimes[2].filter(x=>x[0]>='15:15'&&x[0]<'17:00').map(x=>[x[0],x[1].split(',')[0]]),[['15:15','Ailen Zeron'],['15:30','Martina Ivana Farias'],['15:45','Tomás Gold'],['16:05–16:45','Sesión de pósteres'],['16:45','Coffee break']]);
 assert.ok(actualTimes[2].some(x=>x[0]==='13:40'&&x[1]==='Zoe Zaidan'));
 const allCorrected=corrected.content.days.flatMap(d=>d.sessions);
 assert.deepEqual(corrected.content.days.map(d=>d.sessions.filter(s=>s.type==='Pósteres').flatMap(s=>s.contributions).length),[9,8,9]);
 assert.equal(allCorrected.filter(s=>s.type==='Bloque de charlas').flatMap(s=>s.contributions).length,22);
 assert.ok(!JSON.stringify(corrected.content.days).includes('Guadalupe Taboada'));
 assert.ok(!JSON.stringify(corrected.content.days).includes('Reducción de dimensionalidad'));
 assert.ok(!allCorrected.some(s=>s.title==='Libre'||s.title.includes('Sorpresa')));
 const people=corrected.content.speakers;
 assert.equal(people.length,11);assert.equal(new Set(people.map(s=>s.name)).size,11);
 assert.ok(people.some(s=>s.name==='Pablo Mininni'));assert.ok(!people.some(s=>s.name==='Pablo Minnini'));
 assert.deepEqual(people[0].photo,bookInput.speakers[0].photo);
 assert.equal(people.find(s=>s.name==='Susana Landau').bio,'Biografía actual a conservar');
 assert.equal(people.find(s=>s.name==='Estefanía Coluccio Leskow').bio,'Biografía completa existente');
 assert.equal(people.find(s=>s.name==='Laura Estrada').bio,'');
 const {completeSpeakerBios,applyBookCorrections}=load('app/bookProgram.ts');
 assert.equal(people.find(s=>s.name==='Andrea Bragas').bio,completeSpeakerBios['Andrea Bragas']);
 assert.ok(people[0].bio.includes('Werner Heisenberg'));
 assert.ok(people.find(s=>s.name==='Paula Villar').bio.includes('circuitos\nsuperconductores'));
 assert.deepEqual(applyBookCorrections(corrected.content).speakers,people);
 assert.equal((await (await api.GET()).json()).version,181);
 assert.equal((await put({content:bookInput,version:180})).status,409);
 assert.equal((await (await publication.GET()).json()).version,3);
 console.log('PASS: approved book timetable, 22 student talks, 26 posters, 11 speakers, complete bios, preservation of photos/style/incomplete bios, timestamp guard and stale-write protection.');
 console.log('PASS: final timetable, nested talks and posters, pending abstracts, style retention, draft isolation and round-trip editing.');
 console.log('PASS: publication authorization, origin, stale version rejection, atomic snapshot, draft isolation, explicit republish.');
 console.log('PASS: authorization, origin checks, malformed input, URL validation, persistent read-back, stale writes, simultaneous writes, stable author ID, legacy content defaults, font validation and persistence.');
})().catch(e=>{console.error(e);process.exitCode=1});
