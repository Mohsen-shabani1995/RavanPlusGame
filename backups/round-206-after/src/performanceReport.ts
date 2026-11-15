export interface PerformanceEvidence {
  client: string;
  session: number;
  title: string;
  preferred: boolean;
  selected: string;
  recommended: string;
}

// Prototype educational grouping; not a validated measure of clinical competence.
const domains = [
  { id: 'safety', name: 'ایمنی و کمک‌خواستن', pattern: /ایمنی|وضعیت جاری|خطر|پزشک|ارجاع|handoff|کمک مرکز/, goal: 'وضعیت جاری را از پاسخ جلسات قبل جدا کن و نیاز به کمک را به‌موقع مطرح کن.' },
  { id: 'ethics', name: 'رابطه و اخلاق حرفه‌ای', pattern: /محرمانگی|نقش|مرز|رضایت|انتخاب|ترجیح|افشا|رابطه|حمایت|اختیار/, goal: 'حدود نقش، حق انتخاب و ترجیح مراجع را روشن نگه دار.' },
  { id: 'reasoning', name: 'برداشت و افتراق', pattern: /formulation|4P|نقشه|افتراق|برداشت|علت|ابزار|سنجش|آزمون|عامل|خلق/, goal: 'داده، فرضیه و مجهول را جدا ثبت کن؛ قبل از نتیجه‌گیری به توضیح‌های دیگر هم فکر کن.' },
  { id: 'continuity', name: 'برنامه و تداوم درمان', pattern: /جمع‌بندی|پایان|قدم|برنامه|تداوم|نتیجه|پایش|مسیر|آزمایش|مرور|جلسه قبل/, goal: 'جلسه را به پرونده قبلی وصل کن و قدم بعد، مسئول و زمان پیگیری را مشخص کن.' },
  { id: 'interview', name: 'شنیدن و مصاحبه', pattern: /.*/, goal: 'روایت و مثال مشخص بگیر، اثر مشکل بر زندگی را بپرس و پیش از راه‌حل‌دادن جمع‌بندی کن.' }
];

export function buildPerformanceReport(evidence: PerformanceEvidence[]) {
  return domains.map(domain => {
    const items = evidence.filter(item => domains.find(candidate => candidate.pattern.test(item.title))?.id === domain.id);
    const strengths = items.filter(item => item.preferred);
    const gaps = items.filter(item => !item.preferred);
    const coverage = items.length ? strengths.length / items.length : null;
    return { id: domain.id, name: domain.name, goal: domain.goal, items, strengths, gaps, coverage,
      status: coverage === null ? 'هنوز شاهد کافی نداریم' : domain.id === 'safety' && gaps.length ? 'نیازمند مرور ایمنی با سوپروایزر' : coverage >= .8 ? 'نقطه قوت در این اجرا' : coverage >= .5 ? 'در حال شکل‌گیری' : 'اولویت تمرین بعدی'
    };
  });
}
