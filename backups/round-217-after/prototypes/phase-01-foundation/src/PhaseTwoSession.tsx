import { useState } from 'react';
import { requiresCarePlanClarification } from './phaseTwoCarePaths.generated';
import type { PhaseTwoEncounterContent } from './phaseTwoData.generated';
import type { ClinicalNoteDraft } from './types';

export type PhaseTwoHistory = { encounter: { id: string; session: number }; record: ClinicalNoteDraft };
export function HistoryList({ history }: { history: PhaseTwoHistory[] }) {
  return <div className="p2-longitudinal-history">{history.map(({ encounter: e, record: r }) => <details key={e.id} open={e.id === history.at(-1)?.encounter.id}><summary>جلسه {e.session} · {e.id.startsWith('P1') ? 'ماه اول' : 'ماه دوم'}</summary><p><b>گزارش مراجع:</b> {r.clientReport}</p><p><b>مشاهده:</b> {r.therapistObservation}</p><p><b>برداشت موقت:</b> {r.provisionalUnderstanding}</p><p><b>موارد نامعلوم:</b> {r.unknowns}</p><p><b>برنامه بعد:</b> {r.nextPlan}</p></details>)}</div>;
}
interface Props {
  encounter: PhaseTwoEncounterContent; image: string; choices: number[]; nodeIndex: number;
  repairs: string[]; quickNote: string; goal: string; history: PhaseTwoHistory[]; orders: Record<string, number[]>;
  onSelect: (index: number) => void; onRepair: (id: string) => void; onNext: () => void;
  onNote: (text: string) => void; onRecord: () => void; onSave: () => void;
}
export function PhaseTwoSession(p: Props) {
  const [tab, setTab] = useState('conversation');
  const [past, setPast] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const e = p.encounter, node = e.nodes[p.nodeIndex], selected = node?.choices[p.choices[p.nodeIndex]];
  const repaired = node && p.repairs.includes(node.id), good = node?.choices.find(c => c.preferred);
  const agreementNeedsRepair = Boolean(node?.id.endsWith('-CONSENT') && selected && !selected.preferred && !repaired);
  const planNeedsRepair = Boolean(node && selected && !selected.preferred && !repaired && requiresCarePlanClarification(e.caseId, e.dialogueKey, node.id, e.revision));
  const previous = e.nodes[p.nodeIndex - 1];
  const previousPicked = previous?.choices[p.choices[p.nodeIndex - 1]];
  const previousReply = previous && p.repairs.includes(previous.id) ? previous.choices.find(c => c.preferred)?.response : previousPicked?.response;
  return <main className="p2-session-layout">
    <section className="p2-scene-stage" aria-label={`اتاق درمان ${e.client}`}><div className={`p2-scene-photo ${e.client === 'آرش' ? 'arash-crop' : ''}`} style={{ backgroundImage: `url(${p.image})` }} />
      <header className="p2-scene-heading"><small>هفته {e.week} · {e.time}</small><strong>{e.client} · جلسه {e.session}</strong></header>
      <div className={`p2-patient-bubble ${e.client === 'آرش' ? 'bubble-arash' : ''}`} aria-live="polite"><small>{e.client}</small><p>{repaired ? good?.response : selected?.response ?? node?.clientLine ?? 'برنامه امروز جمع‌بندی شد؛ قرار بعد و نکات جلسه در پرونده ثبت می‌شوند.'}</p></div>
      <footer className="p2-scene-controls"><span>زمان داستانی {Math.round(p.nodeIndex / e.nodes.length * e.fictionalMinutes)} / {e.fictionalMinutes} دقیقه</span><button onClick={() => setPaused(true)}>توقف و ادامه بعداً</button></footer>
    </section>
    <section className="p2-session-sidebar"><nav aria-label="ابزار جلسه">{[['conversation','گفت‌وگو'],['note','یادداشت'],['file','پرونده'],['assessment','ارزیابی']].map(([id,label]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>)}</nav>
      {tab === 'conversation' && <div className="p2-session-scroll">{past !== null ? <article><small>مرور گفت‌وگوی ثبت‌شده؛ پاسخ قبلی تغییر نمی‌کند</small><h2>{e.nodes[past].title}</h2><p>{e.nodes[past].clientLine}</p><p><b>شما:</b> {e.nodes[past].choices[p.choices[past]]?.text ?? 'پاسخی ثبت نشده'}</p><p><b>مراجع:</b> {e.nodes[past].choices[p.choices[past]]?.response}</p>{p.repairs.includes(e.nodes[past].id) && <p><b>پس از روشن‌سازی:</b> {e.nodes[past].choices.find(c=>c.preferred)?.response}</p>}<div className="p2-inline-actions"><button disabled={past === 0} onClick={() => setPast(past - 1)}>قبلی</button><button onClick={() => past + 1 < p.nodeIndex ? setPast(past + 1) : setPast(null)}>بعدی</button><button onClick={() => setPast(null)}>گفت‌وگوی جاری</button></div></article> : <>
        {node ? <><div className="node-progress"><span>{p.nodeIndex + 1} از {e.nodes.length}</span><small>{node.title}</small></div>
          {previousReply && <details className="p2-last-exchange"><summary>آخرین پاسخ {e.client}</summary><p>{previousReply}</p></details>}
          <p className="p2-current-cue"><b>{p.nodeIndex ? 'ادامه صحبت ' : ''}{e.client}:</b><br />{node.clientLine}</p>
          {!selected ? <><small className="p2-turn-instruction">به حرف {e.client} پاسخ بده؛ پاسخ می‌تواند بازتاب، توضیح یا سؤالِ پیگیری باشد.</small><div className="session-response-options">{p.orders[node.id].map(i => <button key={i} onClick={() => p.onSelect(i)}>{node.choices[i].text}</button>)}</div></> : <><p className="p2-selected-question"><b>شما:</b> {selected.text}</p><p className="client-message"><b>{e.client}:</b> {selected.response}</p>
            {!selected.preferred && !repaired && <div className="p2-repair-action"><p>{selected.gate === 'safety' ? 'پیش از ادامه، وضعیت ایمنی را روشن کن؛ این بررسی را به آخر هفته عقب نمی‌اندازیم.' : agreementNeedsRepair ? 'هنوز درباره این برنامه توافق روشن نداریم؛ پیش از ادامه به نگرانی مراجع پاسخ بده.' : planNeedsRepair ? 'قدم بعد هنوز برای مراجع روشن نشده؛ قبل از ادامه، برنامه را با او مشخص کن.' : 'می‌توانی پیش از ادامه، موضوع را با پاسخ دیگری روشن‌تر کنی.'}</p><button className="secondary-button" onClick={() => p.onRepair(node.id)}>{good?.text}</button></div>}
            {repaired && <p className="client-message"><b>پس از روشن‌سازی:</b> {good?.response}</p>}
            <button className="primary-button full" disabled={(selected.gate === 'safety' && !repaired) || agreementNeedsRepair || planNeedsRepair} onClick={p.onNext}>{p.nodeIndex + 1 === e.nodes.length ? 'جمع‌بندی را خواندم؛ ادامه' : 'پاسخ را خواندم؛ ادامه'}</button>
          </>}
        </> : <article className="session-complete-card"><h2>جلسه به جمع‌بندی رسید</h2><p>یادداشت از گفت‌وگوی همین اجرا ساخته می‌شود و قابل ویرایش است.</p><button className="primary-button full" onClick={p.onRecord}>خروج مراجع و ثبت یادداشت</button></article>}
        {p.nodeIndex > 0 && <button className="text-button" onClick={() => setPast(p.nodeIndex - 1)}>مرور گفت‌وگوی قبلی</button>}
      </>}</div>}
      {tab === 'note' && <div className="p2-session-scroll"><h2>یادداشت سریع</h2><p>برای یادآوری خودت؛ خودکار جای یادداشت رسمی نمی‌رود.</p><textarea rows={12} value={p.quickNote} onChange={ev => p.onNote(ev.target.value)} /></div>}
      {tab === 'file' && <div className="p2-session-scroll"><h2>پرونده {e.client}</h2><p>{e.age} · {e.occupation}</p><p><b>برنامه امروز:</b> {p.goal}</p><HistoryList history={p.history} />{!p.history.length && <p>{e.referralBrief}</p>}</div>}
      {tab === 'assessment' && <div className="p2-session-scroll"><h2>{e.assessment.name}</h2><p>{e.assessment.explanation}</p><p>روش پایش، رضایت و محدودیت داده در همین گفت‌وگو تمرین می‌شود. برای آزمون اجرا‌نشده نمره نمی‌سازیم.</p><button className="secondary-button" onClick={() => setTab('conversation')}>بازگشت به گفت‌وگو</button></div>}
    </section>
    {paused && <div className="session-pause-layer"><strong>جلسه را نگه داریم؟</strong><p>انتخاب‌ها، روشن‌سازی‌ها و یادداشت حفظ می‌شوند؛ خروج، پایان جلسه نیست.</p><button onClick={() => setPaused(false)}>ادامه همین جلسه</button><button onClick={p.onSave}>ذخیره و بازگشت به میز کار</button></div>}
  </main>;
}
