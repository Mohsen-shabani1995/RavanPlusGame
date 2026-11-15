// Matches the already-authored opening: D2 Saturday, D3 Sunday, D4 Monday.
// Story-relative labels only; no real-world date or login waiting gate is inferred.
export function phaseTwoDayLabel(day: number) {
 const days = ['جمعه', 'شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه'];
 return `${days[((day - 1) % 7 + 7) % 7]} · روز ${day}`;
}
