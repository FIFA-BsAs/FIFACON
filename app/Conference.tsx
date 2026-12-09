'use client';
import { speakerBioTitle } from './pageCopy';
import { eventMapLocation } from './eventMap';
import { mathText } from './mathText';
import { createElement, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import { type Content, contentSchema } from './content';
import { SpeakerPortrait, uploadPortrait, type Speaker } from './SpeakerPortrait';
import EditorWorkspace from './EditorWorkspace';
import ThemeToggle from './ThemeToggle';
import { fontFamily, sectionTypographyVariables } from './typography';
import ContentBlocks from './ContentBlocks';
import { sectionStyleVariables } from './sectionStyle';
import ParticleField from './ParticleField';
import ScopeSchedule from './ScopeSchedule';
import { scheduleEntries, speakerEventId } from './scheduleLinks';
import CongressLogo from './CongressLogo';
import { sectionAnchor, visibleSections, navigationSections, type SectionKind } from './sections';

function Curves(){return <svg className="curves" viewBox="0 0 600 600" fill="none" aria-hidden="true">{Array.from({length:24},(_,i)=><path key={i} d={`M ${-90+i*12} -40 C ${530+i*5} ${80+i*7}, ${-30+i*9} ${250+i*5}, ${220+i*12} ${300+i*8} S ${360+i*9} ${590+i*5}, 690 ${540+i*7}`} stroke="currentColor" strokeWidth="1.1"/>)}</svg>}
export default function Conference({initial,initialVersion,canEdit,staticMode=false}:{initial:Content;initialVersion:number;canEdit:boolean;staticMode?:boolean}){
 const [data,setData]=useState(initial),[saved,setSaved]=useState(initial),[version,setVersion]=useState(initialVersion);
 const [editing,setEditing]=useState(false),[panel,setPanel]=useState<string|null>(null),[menu,setMenu]=useState(false);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(''),[conflict,setConflict]=useState(false),[discard,setDiscard]=useState(false);
 const panelRef=useRef<HTMLElement>(null),triggerRef=useRef<HTMLElement|null>(null);
 const [uploading,setUploading]=useState(false);
 function changeSpeaker(i:number, patch:Partial<Speaker>) { update(n=>Object.assign(n.speakers[i],patch)); }
 async function choosePhoto(i:number,file:File) {
   setUploading(true); setError('');
   try {
     const id=await uploadPortrait(file);
     changeSpeaker(i,{photo:{id,alt:'',x:50,y:50,zoom:1}});
   } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo subir la imagen.'); }
   finally { setUploading(false); }
 }
 async function chooseBlockPhoto(sectionId:string,blockId:string,file:File) {
   setUploading(true);setError('');
   try {const imageId=await uploadPortrait(file);update(next=>{const block=next.pageSections.find(s=>s.id===sectionId)?.blocks?.find(b=>b.id===blockId);if(block)block.imageId=imageId;});}
   catch(e){setError(e instanceof Error?e.message:'No se pudo subir la imagen.');}
   finally{setUploading(false);}
 }
 async function chooseFlyer(file:File){
  setUploading(true);setError('');try{
   if(file.size>10*1024*1024)throw new Error('Elegí un flyer de hasta 10 MB.');
   const response=await fetch('/api/flyers',{method:'POST',headers:{'Content-Type':file.type||'application/octet-stream'},body:file});
   const result=await response.json() as {error?:string;id:string;ext:'pdf'|'jpg'|'png'|'webp'};if(!response.ok)throw new Error(result.error||'No pudimos subir el flyer.');
   update(next=>{next.flyerFile={id:result.id,ext:result.ext};});
  }catch(e){setError(e instanceof Error?e.message:'No pudimos subir el flyer.');}finally{setUploading(false);}
 }
 const dirty=JSON.stringify(data)!==JSON.stringify(saved);
 useEffect(()=>{if(!dirty)return;const fn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',fn);return()=>window.removeEventListener('beforeunload',fn)},[dirty]);
 useEffect(()=>{if(!panel)return;const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';triggerRef.current=document.activeElement as HTMLElement;panelRef.current?.querySelector<HTMLButtonElement>('button')?.focus();const fn=(e:KeyboardEvent)=>{if(e.key==='Escape')setPanel(null);if(e.key==='Tab'){const els=Array.from(panelRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href],summary')||[]).filter(el=>el.getClientRects().length>0);if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0]?.focus()}}};document.addEventListener('keydown',fn);return()=>{document.body.style.overflow=previousOverflow;document.removeEventListener('keydown',fn);triggerRef.current?.focus()}},[panel]);
 function update(fn:(next:Content)=>void){setData(current=>{const next=structuredClone(current);fn(next);return next});setMessage('');setError('')}
 function set<K extends keyof Content>(key:K,value:Content[K]){update(d=>{d[key]=value})}
 async function save(){if(uploading)return;setError('');setMessage('');const parsed=contentSchema.safeParse(data);if(!parsed.success){setError('Revisá los campos: nombre y jornadas son obligatorios; usá enlaces https:// y un correo válido.');return}setBusy(true);try{const r=await fetch('/api/content',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:data,version})});const result=await r.json() as {error?:string;version:number};if(!r.ok){setConflict(r.status===409);throw new Error(result.error||'No pudimos guardar los cambios.')}setVersion(result.version);setSaved(structuredClone(data));setConflict(false);setMessage('Cambios guardados para todo el equipo.');setPanel(null);}catch(e){setError(e instanceof Error?e.message:'No pudimos guardar. Probá nuevamente.')}finally{setBusy(false)}}
 async function preparePublication(){if(dirty||busy||uploading)return;setBusy(true);setError('');setMessage('');try{const r=await fetch('/api/publication',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({version})});const result=await r.json() as {error?:string};if(!r.ok)throw new Error(result.error);setMessage('Versión preparada. Abrí GitHub y ejecutá Run workflow para publicarla.');}catch(e){setError(e instanceof Error?e.message:'No pudimos preparar la publicación.')}finally{setBusy(false)}}
 async function reloadLatest(){setBusy(true);try{const r=await fetch('/api/content',{cache:'no-store'});if(!r.ok)throw new Error();const next=await r.json() as {content:Content;version:number};setData(next.content);setSaved(next.content);setVersion(next.version);setError('');setConflict(false);setDiscard(false);setMessage('Cargaste la última versión guardada.')}catch{setError('No pudimos cargar la última versión. Tu edición sigue abierta.')}finally{setBusy(false)}}
 function endEditing(){if(uploading)return;if(dirty){setDiscard(true);return}setEditing(false);setPanel(null);setError('');setMessage('')}
 const Edit=({section}:{section:string})=>editing?<button className="section-edit" onClick={()=>setPanel(`section/${section}/content`)}>Editar {data.pageSections.find(s=>s.id===section)?.title.toLowerCase()||'sección'} ↗</button>:null;
 const copy=data.copy;
 const eventHours=(data.eventTime ?? 'Horario a definir').split(/\s+·\s+|\r?\n/).map(line=>line.trim()).filter(Boolean);
 const mapLocation=eventMapLocation(data);
 const mapQuery=encodeURIComponent(mapLocation);
 const directionsUrl=data.mapUrl || (mapLocation ? `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}` : '');
 const poster=!data.textLogo && /^FIFA(?:\s*CON)?(?:\s*XXVI)?$/i.test(data.name.trim());
 const visible=visibleSections(data.pageSections);
 const cover=visible.find(section=>section.kind==='portada');
 const program=visible.find(section=>section.kind==='programa');
 const entries=useMemo(()=>scheduleEntries(data.days),[data.days]);
 const sectionNumber=(id:string)=>String(visible.filter(s=>!['portada','datos'].includes(s.kind)).findIndex(s=>s.id===id)+1).padStart(2,'0');
 const sectionViews:Partial<Record<SectionKind,ReactElement<{className:string;children:React.ReactNode}>>>={
  portada:(<section className="hero" id="inicio"><Curves/><div className="hero-grain"/><div className="shell hero-content"><div className="hero-top"><span className="mono edition">{mathText(data.edition)}</span>{copy.soon.trim() && <span className="soon"><i/> {mathText(copy.soon)}</span>}</div><Edit section="portada"/><h1 className={poster?'poster-wordmark':undefined}>{poster?<CongressLogo/>:/[\\$]/.test(data.name)?mathText(data.name):data.name.split(' ').map((word,i)=><span key={i}>{word}{i<data.name.split(' ').length-1?' ':''}</span>)}</h1><div className="hero-bottom"><div><p className="hero-headline">{mathText(data.headline)}</p><p className="mono hero-activities">{mathText(data.activities)}</p>{(program || cover?.linkUrl) && <div className="hero-actions">
     {program && <a className="button pale" href={`#${sectionAnchor(program)}`}>{mathText(copy.heroButton)} <span>↘</span></a>}
     {cover?.linkUrl && <a className="button book-button" href={cover.linkUrl} target="_blank" rel="noopener noreferrer">{mathText(cover.linkLabel.trim() || 'Ver libro de resúmenes')}</a>}
   </div>}</div><div className="hero-side"><div className="star" aria-hidden="true">✦</div><p className="hero-date mono">{mathText(data.date)}</p><p className="tagline">{mathText(data.tagline)}</p></div></div></div><div className="hero-foot shell"><span>{mathText(copy.heroFoot)}</span><span>{mathText(copy.explore)}</span></div></section>),
  datos:(<div className="facts shell" id="datos"><div><span>{mathText(copy.when)}</span><strong>{mathText(data.date)}</strong><p className="event-time">{mathText(data.eventTime??'Horario a definir')}</p></div><div><span>{mathText(copy.where)}</span><strong>{mathText(data.venue)}</strong></div><div><span>{mathText(copy.mode)}</span><strong>{mathText(data.modality)}</strong></div></div>),
  encuentro:(<section className="section shell split" id="encuentro"><div>{data.pageSections.find(s=>s.id==='encuentro')?.showLabel!==false&&<p className="eyebrow">{sectionNumber('encuentro')} / {mathText(copy.aboutLabel)}</p>}<h2>{mathText(data.aboutTitle)}</h2><Edit section="encuentro"/></div><div className="about-text"><p className="preserve">{mathText(data.about)}</p><div className="wordmark"><span>{mathText(copy.studentsA)}</span><strong>{mathText(copy.studentsB)}</strong><span className="small-star" aria-hidden="true">✦</span></div></div></section>),
  programa:(<section className="program-section" id="programa"><div className="shell section"><div className="section-head"><div>{data.pageSections.find(s=>s.id==='programa')?.showLabel!==false&&<p className="eyebrow">{sectionNumber('programa')} / {mathText(copy.agendaLabel)}</p>}<h2>{mathText(data.agendaTitle)}</h2></div><div><p className="note">{mathText(data.agendaNote)}</p><Edit section="programa"/></div></div><ScopeSchedule entries={entries} summaryFont={data.scheduleSummaryFont} copy={copy} frame={data.scopeFrame} days={data.days} showTimes={data.showScheduleTimes}/></div></section>),
  expositores:(<section className="shell section" id="expositores"><div className="section-head"><div>{data.pageSections.find(s=>s.id==='expositores')?.showLabel!==false&&<p className="eyebrow">{sectionNumber('expositores')} / {mathText(copy.speakersLabel)}</p>}<h2 className="preserve">{mathText(copy.speakersTitle)}</h2></div><div><p className="note">{mathText(data.speakersNote)}</p><Edit section="expositores"/></div></div><div className="speakers" role="region" aria-label="Expositores" tabIndex={0}>{data.speakers.map((s,i)=>{
    const eventId=program && speakerEventId(entries,s);
    return <article key={i} className="speaker" style={{textAlign:s.align||'left'}}>
    <div className={`speaker-art art-${i%3}${s.photo?' has-portrait':''}`}>
      {s.photo ? <SpeakerPortrait speaker={s}/> : <><span className="speaker-index mono">{String(i+1).padStart(2,'0')} / {mathText(copy.speakerMark)}</span><div className="orbit"/><span className="speaker-symbol" aria-hidden="true">{['✦','◌','✳'][i%3]}</span></>}
    </div>
    {s.photo&&s.caption&&<small className="speaker-caption">{mathText(s.caption)}</small>}
    <h3>{mathText(s.name)}</h3>
    {s.talk.trim() && <p className="speaker-talk-title">{eventId ? <a href={`#${eventId}`}>{mathText(s.talk)}</a> : mathText(s.talk)}</p>}
    <p>{mathText(s.affiliation)}</p>
    {s.bio?.trim() && (
      <details className="speaker-bio">
        <summary>{mathText(s.bioTitle?.trim() || speakerBioTitle(s.name, copy.speakerBioTemplate))}</summary>
        <p className="speaker-prose">{mathText(s.bio)}</p>
      </details>
    )}
    {s.abstract&&<p className="speaker-prose">{mathText(s.abstract)}</p>}
    </article>})}</div></section>),
  participar:(<section className="participation" id="participar"><div className="shell participation-inner"><div>{data.pageSections.find(s=>s.id==='participar')?.showLabel!==false&&<p className="eyebrow">{sectionNumber('participar')} / {mathText(copy.joinLabel)}</p>}<h2>{mathText(data.registrationTitle)}</h2><Edit section="participar"/></div><div><p>{mathText(data.registrationText)}</p>{data.registrationUrl?<a className="button pale" target="_blank" rel="noopener noreferrer" href={data.registrationUrl}>{mathText(data.registrationLabel)} ↗</a>:<span className="pending"><i/> {mathText(copy.pending)}</span>}</div></div></section>),
  informacion:(<section className="shell section information" id="informacion"><div>{data.pageSections.find(s=>s.id==='informacion')?.showLabel!==false&&<p className="eyebrow">{sectionNumber('informacion')} / {mathText(copy.infoLabel)}</p>}<h2>{mathText(copy.infoTitle)}</h2>
    <div className="event-coordinates">
      <h3>{mathText(copy.when)}</h3>
      {data.date && <p className="coordinate-primary">{mathText(data.date)}</p>}
      {eventHours.length>0 && <ul className="coordinate-hours">{eventHours.map((line,i)=><li key={i}>{mathText(line)}</li>)}</ul>}
    </div>
    <div className="event-coordinates">
      <h3>{mathText(copy.where)}</h3>
      {data.address && <p className="coordinate-primary preserve">{mathText(data.address)}</p>}
      {data.venue && <p>{mathText(data.venue)}</p>}
    </div>{mapLocation && (
    <iframe className="event-map" title={`Mapa del evento · ${data.venue}`}
      src={`https://www.google.com/maps?q=${mapQuery}&z=17&hl=es&output=embed`}
      loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
  )}{directionsUrl&&<a className="text-link" href={directionsUrl} target="_blank" rel="noopener noreferrer">{mathText(copy.map)}</a>}<Edit section="informacion"/></div><div className="faq"><h3>{mathText(copy.faq)}</h3>{data.faqs.map((f,i)=><details key={i}><summary>{mathText(f.question)}<span>+</span></summary><p>{mathText(f.answer)}</p></details>)}</div></section>)
 };
 return <div className={editing?'site is-editing':'site'} data-heading-font={data.typography.headings} style={{'--font-headings':fontFamily(data.typography.headings,'headings'),'--font-display':fontFamily(data.typography.headings,'display'),'--font-body':fontFamily(data.typography.body,'body'),'--font-labels':fontFamily(data.typography.labels,'labels')} as CSSProperties}>
  <ThemeToggle copy={copy}/><div className="team-bar"><div className="shell"><span>{mathText(copy.heroFoot)}</span>{canEdit?<button disabled={uploading} onClick={()=>{if(editing)endEditing();else{setEditing(true);setPanel('page');setMessage('')}}}>{editing?'Salir de edición':'Editar página'} <span aria-hidden="true">↗</span></button>:staticMode?null:<a href="/signin-with-chatgpt?return_to=%2F" target="_top">{mathText(copy.login)}</a>}</div></div>
  {editing&&<div className="editor-toolbar"><div className="shell"><div><strong>Edición visual</strong><span>{dirty?'Cambios sin guardar':'Todo guardado'}</span></div><div className="toolbar-actions"><button onClick={()=>setPanel(panel||'page')}>Abrir editor</button><button onClick={()=>setPanel(null)}>Ver página</button><button title="Primero guardá tus cambios. Preparar hace pública una copia para GitHub; no cambia Pages hasta ejecutar el workflow." disabled={busy||uploading||dirty} onClick={preparePublication}>Preparar publicación</button><a href="https://github.com/FIFA-BsAs/FIFACON/actions/workflows/pages.yml" target="_blank" rel="noopener noreferrer">Publicar en GitHub ↗</a><button className="save" disabled={busy||uploading||!dirty} onClick={save}>{busy?'Guardando…':'Guardar cambios'}</button></div></div></div>}
  {(message||error)&&<div className={`notice ${error?'error':''}`} role={error?'alert':'status'}>{error||message}{conflict&&<button disabled={busy} onClick={()=>setDiscard(true)}>Cargar última versión</button>}</div>}
  {discard&&<div className="confirm-discard" role="alert"><p>¿Descartar tus cambios sin guardar{conflict?' y cargar la versión del equipo':''}?</p><button onClick={()=>setDiscard(false)}>Seguir editando</button><button disabled={busy} onClick={()=>{if(conflict){void reloadLatest()}else{setData(structuredClone(saved));setDiscard(false);setEditing(false);setPanel(null);setError('')}}}>Sí, descartar mis cambios</button></div>}
  <header><div className="shell nav"><a className="brand" href="#page-top">{mathText(data.name)}<span> {mathText(copy.suffix)}</span></a><button className="menu" hidden={navigationSections(data.pageSections).length===0} aria-expanded={menu} aria-controls="navigation" onClick={()=>setMenu(!menu)}>{mathText(copy.menu)} {menu?'−':'+'}</button><nav id="navigation" className={menu?'open':''} aria-label="Navegación principal">{navigationSections(data.pageSections).map(section=><a key={section.id} onClick={()=>setMenu(false)} href={`#${sectionAnchor(section)}`} className={section.kind==='participar'?'nav-cta':undefined}>{mathText(section.navLabel.trim()||section.title||'Sección')}{section.kind==='participar'?' ↗':''}</a>)}</nav><div className="header-social">{data.instagramUrl&&<a href={data.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>}{data.email&&<a href={`mailto:${data.email}`} aria-label="Enviar correo"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7 10-7"/></svg></a>}</div></div></header>
  <main id="page-top">
   {visible.map(section=>{
    const appearance=section.appearance;
    const native=sectionViews[section.kind];
    const blocks=<div className="shell section-attached"><ContentBlocks blocks={section.blocks||[]}/></div>;
    return <section className={`page-section section-surface surface-${section.kind}`} key={section.id} id={sectionAnchor(section)} data-layout={section.layout||'original'} data-native-layout={section.nativeLayout||'original'} data-skin={appearance?.skin||'original'} data-spacing={appearance?.spacing||'original'} data-width={appearance?.width||'original'} data-border={appearance?.border||'original'} data-font-body={section.typography?.body} data-font-headings={section.typography?.headings} data-font-labels={section.typography?.labels} style={{...sectionStyleVariables(appearance),...sectionTypographyVariables(section.typography),'--block-gap':`${section.blockGap??24}px`} as CSSProperties}>
     {section.blocksPosition==='before'&&blocks}
     {section.kind==='custom'?<div className="shell section custom-section section-native"><div>{section.showLabel!==false&&<p className="eyebrow">{sectionNumber(section.id)} / {mathText(section.navLabel||copy.customMark)}</p>}<h2>{mathText(section.title||copy.customTitle)}</h2><Edit section={section.id}/></div><div><p className="preserve custom-section-body">{mathText(section.body)}</p>{section.linkUrl&&<a className="button pale custom-section-link" href={section.linkUrl} target="_blank" rel="noopener noreferrer">{mathText(section.linkLabel||copy.customLink)} ↗</a>}</div></div>:native&&createElement('div',{className:`section-native ${native.props.className}`},native.props.children)}
     {section.blocksPosition!=='before'&&blocks}
     {section.kind==='informacion' && (
       <a className="campus-map-link" href="https://miexactas.com/?poi=p0-pb-aula-1403" target="_blank" rel="noopener noreferrer">
         <span>{mathText(copy.campusMap)}</span>
         <span className="campus-map-target">Nueva pestaña <span aria-hidden="true">↗</span></span>
       </a>
     )}
    </section>;
   })}
   {visible.length===0&&editing&&<div className="shell section"><p>No hay secciones visibles.</p><button className="section-edit" onClick={()=>setPanel('sections')}>Gestionar secciones</button></div>}
  </main>
  <footer className="shell"><a className="brand" href="#page-top">{mathText(data.name)}<span> {mathText(copy.suffix)}</span></a><p>{mathText(data.tagline)}</p><a href="#page-top">{mathText(copy.back)}</a><a href={data.flyerFile?(staticMode?`./flyers/${data.flyerFile.id}.${data.flyerFile.ext}`:`/api/flyers?file=${data.flyerFile.id}.${data.flyerFile.ext}`):data.flyerUrl||'https://fifacon.electatoll.chatgpt.site/fifa-con-flyer.png'} target="_blank" rel="noopener noreferrer">{mathText(copy.flyer)}</a><ParticleField copy={copy} enabled={data.particlesEnabled}/></footer>
  {panel&&editing&&<><div className="panel-shade" onClick={()=>setPanel(null)}/><aside className="editor-panel hierarchical-editor" role="dialog" aria-modal="true" aria-labelledby="editor-title" ref={panelRef}><div className="panel-head"><div><span className="eyebrow">FIFA CON / EDITOR</span><h2 id="editor-title">Editor de la página</h2></div><button aria-label="Cerrar editor" onClick={()=>setPanel(null)}>×</button></div><EditorWorkspace data={data} initialSelection={panel} disabled={busy||uploading} update={update} uploadFlyer={file=>void chooseFlyer(file)} uploadSpeaker={(index,file)=>void choosePhoto(index,file)} uploadBlock={(sectionId,blockId,file)=>void chooseBlockPhoto(sectionId,blockId,file)}/>
  <div className="panel-footer">{uploading&&<span role="status">Subiendo imagen…</span>}{error&&<p role="alert" className="panel-error">{error}</p>}<span>{dirty?'Cambios sin guardar':'Todo guardado'}</span><button onClick={()=>setPanel(null)}>Ver página</button><button className="save" disabled={busy||uploading||!dirty} onClick={save}>{busy?'Guardando…':'Guardar cambios'}</button></div></aside></>}
 </div>
}
