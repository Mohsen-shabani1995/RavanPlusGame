import {choicePreview265} from "./preparation-265.mjs";

// First-month review visits by case and calendar index. Only option text
// contributes to the number of words visible before reading the full response.
const firstMonthVisits = new Map([
  ["AD-01",4], ["AD-02",3], ["AD-03",2], ["AD-04",1], ["AD-05",1]
]);

export function choicePreview268(options, reviewVersion, caseId, visitIndex) {
  if (!(reviewVersion >= 265)) return null;
  if (reviewVersion < 268 || !(visitIndex >= 0 && visitIndex < firstMonthVisits.get(caseId))) {
    return choicePreview265(options);
  }
  const sizes = options.map(option => option.text.trim().split(/\s+/u).length);
  if (sizes.length < 2 || Math.min(...sizes) === Math.max(...sizes)) return null;
  return Math.min(8,...sizes);
}
