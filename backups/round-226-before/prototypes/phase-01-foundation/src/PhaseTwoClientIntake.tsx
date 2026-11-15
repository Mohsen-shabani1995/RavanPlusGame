import { phaseTwoIntakes } from './phaseTwoIntakeData';
import './phaseTwoIntake.css';

export function PhaseTwoIntake({ caseId, compact = false }: { caseId: string; compact?: boolean }) {
  const intake = phaseTwoIntakes[caseId];
  if (!intake) return null;
  return <details className={`p2-intake ${compact ? 'p2-intake-compact' : ''}`} open={!compact}>
    <summary>فرم پذیرش {intake.name} · پیش از نخستین جلسه</summary>
    <p className="p2-intake-origin">پاسخ‌های اولیه مراجع داستانی در فرم پذیرش. بخش‌های بی‌پاسخ مشخص‌اند؛ این فرم تشخیص یا تأیید وضعیت سلامت نیست.</p>
    <p className="p2-intake-origin">اطلاعات تازه و تغییرهای بعدی در یادداشت جلسه‌های همین پرونده ثبت می‌شوند. ثبت نام یک نفر در بخش تماس، به‌تنهایی اجازه گفتن اطلاعات درمان به او نیست.</p>
    {intake.groups.map(group => <details key={group.id} className="p2-intake-group" open={group.id === 'identity' || group.id === 'request'}>
      <summary>{group.title}</summary>
      <dl>{group.fields.filter(field => field.id !== 'familyName').map(field => <div key={field.id} className={field.answered ? '' : 'p2-intake-unanswered'}><dt>{field.label}</dt><dd>{field.value}</dd></div>)}</dl>
    </details>)}
  </details>;
}
