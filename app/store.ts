import { finalDecemberSchedule } from './finalDecemberSchedule';
import { applyBookCorrections } from './bookProgram';
import { decemberSchedule } from './decemberSchedule';
import { env } from 'cloudflare:workers';
import { getChatGPTUser } from './chatgpt-auth';
import { initialContent, contentSchema, type Content } from './content';
export function database(){if(!env.DB)throw new Error('Base de datos no disponible');return env.DB;}
export async function canEdit():Promise<boolean> {
 const user = await getChatGPTUser();
 const email = user?.email?.trim().toLowerCase();
 if (!email) return false;
 const originalEditors = (env.EDITOR_EMAILS || '').split(',').map(value => value.trim().toLowerCase());
 if (originalEditors.includes(email)) return true;
 const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email));
 const key = 'EDITOR_GRANT_' + Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('');
 return (env as unknown as Record<string, unknown>)[key] === '1';
}
const finalVersion = 165;
const finalDraftTimestamp = '2026-12-06T01:07:34.501Z';

function prepareFinalDays(draft: Content) {
 const days = structuredClone(finalDecemberSchedule);
 const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
 for (const day of days) {
   const prior = draft.days.find(d => fold(d.label) === fold(day.label));
   for (const session of day.sessions) {
     const matching = prior?.sessions.find(s => fold(s.title) === fold(session.title) && s.time.slice(0,5) === session.time.slice(0,5))
       ?? prior?.sessions.find(s => s.time.slice(0,5) === session.time.slice(0,5));
     if (matching?.summaryFont) session.summaryFont = matching.summaryFont;
     if (matching?.summarySize) session.summarySize = matching.summarySize;
   }
 }
 return days;
}

async function importFinalSchedule() {
 const db = database();
 const row = await db.prepare("SELECT body FROM site_content WHERE id = 'main' AND version = ? AND updated_at = ?")
   .bind(finalVersion, finalDraftTimestamp).first<{body: string}>();
 if (!row) return;
 const days = prepareFinalDays(contentSchema.parse(JSON.parse(row.body)));
 await db.prepare(`
   UPDATE site_content SET body = json_set(body, '$.days', json(?), '$.showScheduleTimes', json('true')),
     version = version + 1, updated_at = ?, updated_by = 'schedule-import-2026-12-08'
   WHERE id = 'main' AND version = ? AND updated_at = ?
 `).bind(JSON.stringify(days), new Date().toISOString(), finalVersion, finalDraftTimestamp).run();
}

// Apply the spreadsheet once to the draft that existed at import time. A stale
// editor must reload version 154 before it can save over the imported program.
export async function importDecemberSchedule(version: number) {
 if (version === 180) return importBookCorrections();
 if (version === finalVersion) return importFinalSchedule();
 if (version !== 153) return;
 await database().prepare(`
   UPDATE site_content
   SET body = json_set(body, '$.days', json(?), '$.showScheduleTimes', json('true'),
         '$.agendaNote', CASE WHEN json_extract(body, '$.agendaNote') = ?
           THEN '' ELSE json_extract(body, '$.agendaNote') END),
       version = version + 1, updated_at = ?, updated_by = 'schedule-import-2026-12-04'
   WHERE id = 'main' AND version = 153 AND updated_at = ?
 `).bind(JSON.stringify(decemberSchedule), initialContent.agendaNote, new Date().toISOString(),
   '2026-12-04T15:10:23.823Z').run();
}
async function importBookCorrections() {
 const db=database();
 const timestamp='2026-12-09T00:02:56.389Z';
 const row=await db.prepare("SELECT body FROM site_content WHERE id='main' AND version=? AND updated_at=?")
   .bind(180,timestamp).first<{body:string}>();
 if(!row)return;
 const updated=applyBookCorrections(contentSchema.parse(JSON.parse(row.body)));
 // Compare-and-swap protects concurrent editor saves. Only the approved content fields change.
 await db.prepare(`UPDATE site_content SET body=json_set(body,'$.days',json(?),'$.speakers',json(?),'$.eventTime',?),
   version=version+1,updated_at=?,updated_by='book-corrections-2026-12-08'
   WHERE id='main' AND version=? AND updated_at=?`)
   .bind(JSON.stringify(updated.days),JSON.stringify(updated.speakers),updated.eventTime,new Date().toISOString(),180,timestamp).run();
}
export async function readContent():Promise<{content:Content;version:number}>{
 const loadDraft = () => database().prepare('SELECT body, version FROM site_content WHERE id = ?').bind('main').first<{body:string;version:number}>();
 let row = await loadDraft();
 if (row?.version === 153 || row?.version === finalVersion || row?.version === 180) {
   await importDecemberSchedule(row.version);
   row = await loadDraft();
 }
 return row?{content:contentSchema.parse(JSON.parse(row.body)),version:row.version}:{content:initialContent,version:0};
}
