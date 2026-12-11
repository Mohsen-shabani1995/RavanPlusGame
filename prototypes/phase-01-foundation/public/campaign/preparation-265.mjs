// Pre-visit intentions only depend on the kind of encounter and an agreement
// already in this player's record. A future turn cannot be cited as evidence.
const intakeByTrack={
  AD:"شنیدن دلیل مراجعه و انتظاری که فرد از این دیدار دارد",
  CH:"شنیدن دلیل مراجعه از زبان کودک یا مراقبِ حاضر",
  CP:"شنیدن دلیل مراجعه و انتظار هر یک از افراد حاضر"
};

export function prospectivePlans265(session,visit){
  if(!session.turns.length)return [];
  const track=session.id.slice(0,2);
  const first=session.number===1 || /-S01$/u.test(session.id);
  const labels=first ? [
    intakeByTrack[track],
    "مصاحبهٔ بالینی ساختارمند برای ارزیابی اولیه",
    "بررسی زمان شروع مشکل و شرایطی که بر آن اثر می‌گذارند",
    "توافق دربارهٔ موضوعی که امروز برای مراجع اولویت دارد"
  ] : [
    "شنیدن آنچه از دیدار قبل تا امروز گذشته است",
    visit.priorEvidence?.turn && visit.priorAgreement ? "مرور تجربهٔ مراجع از قراری که با هم گذاشتید" : "روشن کردن موضوعی که امروز برای مراجع مهم است",
    "بررسی یک نمونهٔ مشخص و اثر آن در زندگی روزمره",
    "مرور برداشت مشترک و تصمیم دربارهٔ قدم بعد"
  ];
  return labels.filter(Boolean).map(label=>({label}));
}

// This rule sees only the spoken text. Comparing the tiles does not require
// knowing the rubric. The full original line is previewed before commitment.
export function choicePreview265(options){
  const sizes=options.map(o=>o.text.trim().split(/\s+/u).length);
  if(sizes.length<2)return null;
  const shortest=Math.min(...sizes),longest=Math.max(...sizes);
  if(longest<shortest*1.7)return null;
  return Math.min(8,shortest);
}
