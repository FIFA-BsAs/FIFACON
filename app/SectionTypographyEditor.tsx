'use client';
import { fontFamily, fontOptions, type FontId, type Typography } from './typography';

export default function SectionTypographyEditor({value,inherited,onChange}:{value?:Partial<Typography>;inherited:Typography;onChange:(value:Partial<Typography>|undefined)=>void}) {
 const groups = [
  {key:'headings',label:'Títulos de esta sección',sample:'Ideas en movimiento'},
  {key:'body',label:'Texto de esta sección',sample:'Física, energía y nuevas preguntas. ¿Qué investigás?'},
  {key:'labels',label:'Etiquetas y botones de esta sección',sample:'09:30 · CONFERENCIA'},
 ] as const;
 return <div className="typography-editor">
  <p className="field-hint">Cada opción puede heredar la tipografía general o usar una fuente propia para esta sección y sus bloques adicionales.</p>
  {groups.map(group=><div className="font-choice" key={group.key}>
   <label className="field"><span>{group.label}</span><select value={value?.[group.key]??''} onChange={event=>{
    const next={...value};
    if(event.target.value) next[group.key]=event.target.value as FontId; else delete next[group.key];
    onChange(Object.keys(next).length?next:undefined);
   }}>
    <option value="">Heredar de la página</option>
    {fontOptions.map(font=><option key={font.id} value={font.id}>{font.label}</option>)}
   </select></label>
   <p className={`font-sample sample-${group.key}`} style={{fontFamily:fontFamily(value?.[group.key]??inherited[group.key],group.key)}}>{group.sample}</p>
  </div>)}
  <button className="add" type="button" onClick={()=>onChange(undefined)}>Heredar todas las fuentes de la página</button>
  <p className="field-hint">Las opciones «web» están incluidas en el sitio y no dependen de las fuentes instaladas en el dispositivo.</p>
 </div>;
}
