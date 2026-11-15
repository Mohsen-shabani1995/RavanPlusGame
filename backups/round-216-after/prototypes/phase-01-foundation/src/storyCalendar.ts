// Day one of the probation month is Saturday, independent of the real date.
export function storyDay(day: number) {
  const names = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
  return `${names[((day - 1) % 7 + 7) % 7]} ${day.toLocaleString('fa-IR')}`;
}
