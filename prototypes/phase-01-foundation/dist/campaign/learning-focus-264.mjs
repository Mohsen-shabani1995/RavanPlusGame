// The supervision plan follows a selected decision. It is educational metadata,
// kept apart from clinicalEntries and the client's reported between-visit agreement.
export function supervisionGoals264(rows, visit) {
  if (!(visit?.reviewVersion >= 264) || visit.simulated) return [];
  const goals = [];
  for (const {turn, picked} of rows) {
    let goal = picked.nextGoal?.trim();
    if (!goal && picked.reviewAlternative?.trim() && (picked.needsReview || ["partial", "pitfall", "harmful"].includes(picked.quality))) {
      goal = "برای موقعیتی شبیه این، این پاسخ را با دکتر شعبانی تمرین کن: «" + picked.reviewAlternative.trim() + "»";
    }
    if (!goal) continue;
    goals.push({turnId: turn.id, choiceId: picked.id, choice: picked.text, goal});
  }
  return goals;
}

export function recordedFocus264(visit) {
  const focus = visit?.supervisionFocus264;
  if (!visit?.supervisionReviewed || visit.simulated || !focus?.goal || visit.picks?.[focus.turnId] !== focus.choiceId) return null;
  return focus;
}

export function agreementCaption(homework) {
  if (homework?.status === "declined") return "مراجع پیشنهاد را نپذیرفت.";
  if (homework?.status === "agreed" && homework.text?.trim()) return homework.text.trim();
  return "برای این فاصله توافقی ثبت نشده است.";
}

// Keep attribution and a pointer to the witnessed decision. An intake summary,
// simulated appointment or an unrecorded reply cannot supply this evidence.
export function chartAnchor264(rows, visit) {
  if(!visit?.complete || visit.simulated)return null;
  const row=rows.find(({turn,picked})=>picked.chartEntry?.trim() && visit.picks?.[turn.id]===picked.id);
  return row ? {turnId:row.turn.id,choiceId:row.picked.id,entry:row.picked.chartEntry} : null;
}

export function speechLines264(text, fallback) {
  const lines=String(text || "").replace(/([.!؟»])(?=[\u0600-\u06FF]{2,12}\s*[:：])/gu,"$1\n").split(/\s*\|\s*|\n+/u);
  return lines.map(line=>line.trim()).filter(Boolean).map(line=>{
    const match=line.match(/^([\p{L}\p{M}\s‌()ٔ]{1,30})\s*[:：]\s*(.+)$/u);
    return match ? {label:match[1].trim(),text:match[2]} : {label:fallback,text:line};
  });
}
