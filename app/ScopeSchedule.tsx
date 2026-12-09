'use client';
import { fontFamily, type FontId } from './typography';
import { mathText } from './mathText';
import {useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent} from 'react';
import type {Content} from './content';
import type {scheduleEntries} from './scheduleLinks';

const digits=(n:number)=>String(n).padStart(2,'0');
const channelColors = ['#f2e96a', '#41d4e2', '#e79adf', '#ffad75', '#a6df8b', '#b9abff', '#ffa2aa', '#85bfef', '#e9c18a', '#86e2c0'];

function SignalTrace({channel, divisions, center, amplitude}: {
 channel: number; divisions: number; center: number; amplitude: number;
}) {
 const pathRef = useRef<SVGPathElement>(null);
 const samples = useMemo(() => {
  const cycles = (4 + channel) * divisions / 10;
  return Array.from({length: 721}, (_, x) => {
   const sine = Math.sin(x / 720 * cycles * 2 * Math.PI);
   const wave = [Math.tanh(6 * sine), sine, 2 / Math.PI * Math.asin(sine)][channel % 3];
   return center - amplitude * wave;
  });
 }, [channel, divisions, center, amplitude]);
 const baseline = useMemo(() => samples.map((y, x) =>
  (x ? 'L' : 'M') + x + ',' + y.toFixed(2)).join(' '), [samples]);

 useEffect(() => {
  const path = pathRef.current;
  if (!path) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let timer: number | undefined;
  const noise = new Float32Array(samples.length);
  function draw() {
   let left = 0;
   const points = samples.map((y, x) => {
    // Short spatial and temporal correlations soften the grain of each acquisition.
    left = 0.35 * left + 0.65 * (Math.random() * 2 - 1);
    noise[x] = 0.4 * noise[x] + 0.6 * left;
    return (x ? 'L' : 'M') + x + ',' + (y + amplitude * 0.055 * noise[x]).toFixed(2);
   });
   path?.setAttribute('d', points.join(' '));
  }
  function sync() {
   window.clearInterval(timer);
   if (visible && !document.hidden && !motion.matches) {
    draw();
    timer = window.setInterval(draw, 85);
   } else {
    path?.setAttribute('d', baseline);
   }
  }
  const observer = new IntersectionObserver(([entry]) => {
   visible = entry.isIntersecting;
   sync();
  });
  observer.observe(path.ownerSVGElement!);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  return () => {
   window.clearInterval(timer);
   observer.disconnect();
   motion.removeEventListener('change', sync);
   document.removeEventListener('visibilitychange', sync);
  };
 }, [samples, baseline, amplitude]);

 return <path ref={pathRef} className="scope-signal scope-active-channel" d={baseline}/>;
}

export default function ScopeSchedule({entries,days,showTimes,frame,copy,summaryFont}:{entries:ReturnType<typeof scheduleEntries>;summaryFont?:FontId;copy:Content['copy'];frame:Content['scopeFrame'];days:Content['days'];showTimes:boolean}){
 const [day,setDay]=useState(0),[activity,setActivity]=useState(0);
 const options=useRef<(HTMLButtonElement|null)[]>([]);
 const dayIndex=Math.min(day,days.length-1),current=days[dayIndex];
 const sessions=current?.sessions||[],index=Math.min(activity,Math.max(0,sessions.length-1)),selected=sessions[index];
 const activeId=entries.find(entry=>entry.dayIndex===dayIndex && entry.activityIndex===index)?.id;
 const titleRef=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
   function followLink(){
     const entry=entries.find(item=>'#'+item.id===window.location.hash);
     if(!entry)return;
     setDay(entry.dayIndex);
     setActivity(entry.activityIndex);
   }
   followLink();
   window.addEventListener('hashchange',followLink);
   return ()=>window.removeEventListener('hashchange',followLink);
 },[entries]);
 useEffect(()=>{
   if(!activeId || window.location.hash!=='#'+activeId)return;
   titleRef.current?.focus({preventScroll:true});
   titleRef.current?.closest('.scope-detail')?.scrollIntoView({block:'start'});
 },[activeId]);
 function clearActivityLink(){
   if(window.location.hash.startsWith('#actividad-'))window.history.replaceState(window.history.state,'','#programa');
 }
 function selectActivity(next:number){clearActivityLink();setActivity(next)}
 function selectDay(next:number){clearActivityLink();setDay(next);setActivity(0)}
 function keyboard(e:KeyboardEvent<HTMLButtonElement>,i:number){let next=i;if(e.key==='ArrowDown')next=(i+1)%sessions.length;else if(e.key==='ArrowUp')next=(i-1+sessions.length)%sessions.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=sessions.length-1;else return;e.preventDefault();selectActivity(next);options.current[next]?.focus();}
 const abstractFont=summaryFont ?? selected?.summaryFont;
 const channelName = copy.channel + (dayIndex + 1);
 const channelStyle = {'--channel-color': channelColors[dayIndex]} as CSSProperties;
 return <div className="scope-instrument" role="region" aria-label="Cronograma interactivo del congreso">
  <div className="scope-case-label"><span><b>{mathText(frame.brand)}</b> {mathText(frame.model)}</span><span>{mathText(frame.header)} <i aria-hidden="true"/></span></div>
  <div className="scope-console">
  <div className="scope-main-panel">
   <div className="scope-display" style={channelStyle}>
   <div className="scope-status"><span className="scope-running">{mathText(copy.run)}</span><strong className="scope-active-channel">{mathText(channelName)} · {mathText(current?.label)}</strong><span>{mathText(copy.base)}</span><span className="scope-trigger">{mathText(copy.trigger)}</span></div>

   <div className="scope-acquisition" aria-hidden="true">
    <div className="scope-plots">
     <div className="scope-overview"><span>{mathText(copy.overview)}</span><svg viewBox="0 0 720 46" preserveAspectRatio="none"><path className="scope-selection-window" d="M280 0H440V46H280Z"/><SignalTrace channel={dayIndex} divisions={50} center={23} amplitude={14}/></svg></div>
     <div className="scope-graticule"><svg viewBox="0 0 720 250" preserveAspectRatio="none">
      <g className="scope-grid">{Array.from({length:11},(_,i)=><path key={`v${i}`} d={`M${i*72} 0V250`}/>)}{Array.from({length:9},(_,i)=><path key={`h${i}`} d={`M0 ${i*31.25}H720`}/>)}</g>
      <path className="scope-axis" d="M0 125H720 M360 0V250"/>
      <g className="scope-ticks">{Array.from({length:51},(_,i)=><path key={i} d={`M${i*14.4} 122V128`}/>)}{Array.from({length:41},(_,i)=><path key={i} d={`M357 ${i*6.25}H363`}/>)}</g>
      <path className="scope-cursor" d="M300 0V250"/>
      <SignalTrace channel={dayIndex} divisions={10} center={125} amplitude={62.5}/>
      <path className="scope-trigger-marker" d="M292 1H308L300 11Z"/>
     </svg><span className="scope-trigger-tag">{mathText(copy.marker)}</span><span className="scope-zero scope-active-channel">{dayIndex+1}▸</span><div key={dayIndex} className="scope-sweep"/></div>
     <div className="scope-scales"><span className="scope-active-channel"><b>{mathText(channelName)}</b> {mathText(copy.vdiv)}</span><span>{mathText(copy.tdiv)}</span></div>
    </div>
    <div className="scope-measures"><div className="scope-active-channel"><span>{mathText(channelName)} {mathText(copy.freq)}</span><strong>{((4 + dayIndex) * 2.5).toFixed(2)} {mathText(copy.unit)}</strong><small>{mathText(copy.vpp)}</small></div></div>
    <div className="scope-acquisition-foot"><span>{mathText(copy.zero)}</span><span>{mathText(channelName)} {mathText(copy.level)}</span><span>{mathText(copy.sim)}</span></div>
   </div>
   </div>
    <div className="scope-detail" id="scope-detail" aria-live="polite" aria-atomic="true"><div className="scope-readout"><span>{mathText(selected?copy.act + ' ' + digits(index+1):copy.wait)}</span><span>{showTimes&&selected?.time?<time>{mathText(selected.time)}</time>:mathText(copy.noTime)}</span></div>{selected?<><p className="scope-kind">{mathText(selected.type||copy.noKind)}</p><h3 id={activeId} ref={titleRef} tabIndex={-1}>{mathText(selected.title||copy.noTitle)}</h3>{selected.author?.trim() && <p className="scope-author">{mathText(selected.author)}</p>}
     <div className="scope-abstract" lang="es" style={{
       fontFamily: abstractFont && abstractFont !== 'original' ? fontFamily(abstractFont,'body') : 'var(--font-body)',
       fontSize: ((selected.summarySize ?? 18) / 16) + 'rem',
     }}>
      {(selected.description.trim() || (!selected.contributions?.length && copy.noDesc) || '').split(/\n\s*\n/).filter(Boolean).map((paragraph,i)=>
       <p key={i} className="scope-description">{mathText(paragraph)}</p>)}
      {selected.contributions?.map((item,i)=>
       <details className="scope-contribution" key={dayIndex + '/' + index + '/' + i}>
        <summary>
         {showTimes && item.time && <time>{item.time}</time>}
         <span><strong>{mathText(item.title)}</strong><span className="scope-contributor">{mathText(item.author)}</span></span>
        </summary>
        {item.description.split(/\n\s*\n/).map((paragraph,j)=><p key={j} className="scope-description">{mathText(paragraph)}</p>)}
       </details>)}
     </div></>:<><h3>{mathText(copy.emptyTitle)}</h3><p className="scope-description">{mathText(copy.emptyDesc)}</p></>}</div>
   <div className="scope-bottom"><span className="scope-small">{mathText(current?.label)} <b>/</b> {sessions.length?`${digits(index+1)} ${mathText(copy.countOf)} ${digits(sessions.length)}`:copy.noActivities}</span><div className="scope-pagination" role="group" aria-label="Recorrer actividades"><button type="button" disabled={!selected||index===0} onClick={()=>selectActivity(index-1)}>{mathText(copy.prev)}</button><button type="button" disabled={!selected||index===sessions.length-1} onClick={()=>selectActivity(index+1)}>{mathText(copy.next)}</button></div></div>
  </div>
  <aside className="scope-controls" aria-label="Botonera del programa">
   <p className="scope-small">{mathText(frame.channels)}</p>
   <div className="scope-channels" role="group" aria-label="Elegir jornada"><button className="scope-day-arrow" type="button" aria-label="Jornada anterior" disabled={days.length<2} onClick={()=>selectDay((dayIndex-1+days.length)%days.length)}>←</button>{days.map((d,i)=><button type="button" key={i} aria-pressed={i===dayIndex} onClick={()=>selectDay(i)}><span className="scope-channel-key" style={{borderColor:channelColors[i]}}>{mathText(copy.channel)}{i+1}</span>{mathText(d.label)}</button>)}<button className="scope-day-arrow" type="button" aria-label="Jornada siguiente" disabled={days.length<2} onClick={()=>selectDay((dayIndex+1)%days.length)}>→</button></div>
   <div className="scope-options"><p className="scope-small">{mathText(frame.activities)}</p><div className="scope-activity-list" role="group" aria-label="Actividades de la jornada">
    {selected && <button className="scope-activity-arrow" type="button" aria-label="Actividad anterior" aria-controls="scope-detail" disabled={sessions.length<2} onClick={()=>selectActivity((index-1+sessions.length)%sessions.length)}>←</button>}{sessions.map((s,i)=><button type="button" key={i} ref={node=>{options.current[i]=node}} aria-pressed={index===i} aria-controls="scope-detail" onKeyDown={e=>keyboard(e,i)} onClick={()=>selectActivity(i)}><span className="scope-option-index">{digits(i+1)}</span><span>{mathText(s.title||copy.noTitle)}{showTimes&&s.time&&<time>{mathText(s.time)}</time>}</span><span aria-hidden="true">{index===i?'◂':'·'}</span></button>)}
    {selected && <button className="scope-activity-arrow" type="button" aria-label="Actividad siguiente" aria-controls="scope-detail" disabled={sessions.length<2} onClick={()=>selectActivity((index+1)%sessions.length)}>→</button>}
   </div>{!sessions.length&&<p className="scope-empty">{mathText(copy.emptyList)}</p>}</div>
  </aside>
  </div>
  <div className="scope-case-foot"><span>{mathText(frame.footerLeft)}</span><span>{mathText(frame.footerRight.replaceAll('{canales}', days.length + (days.length === 1 ? ' CANAL' : ' CANALES')))}</span></div>
 </div>;
}
