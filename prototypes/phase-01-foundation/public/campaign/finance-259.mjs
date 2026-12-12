// All figures are fictional game credits. A receipt belongs to one completed visit.
export const suggestedSessionCost = 10;

export function credits(value) {
  const digits = String(value ?? "").trim()
    .replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776)
    .replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632);
  const n = Number(digits);
  return /^\d+$/u.test(digits) && Number.isSafeInteger(n) ? n : null;
}

export function sessionReceipt(cost) {
  if (credits(cost) === null) throw new TypeError("Invalid session expense");
  return {gross:100, center:50, share:50, cost:credits(cost)};
}

export function monthFinance259(slots, files, office, month = null) {
  const inMonth = week => month == null || Math.ceil(week / 4) === month;
  const receipts = [], seen = new Set();
  for (const slot of slots) {
    const visit = files[slot.caseId]?.visits?.[slot.v];
    const id = slot.caseId + ":" + slot.v;
    if (!inMonth(slot.week) || seen.has(id) || !visit?.complete || visit.simulated || visit.administrativeOnly267 || !Object.keys(visit.picks || {}).length) continue;
    seen.add(id);
    // Previously recorded sessions never acquire a cost retroactively.
    const receipt = visit.finance ?? sessionReceipt(0);
    receipts.push({...slot, gross:receipt.gross, center:receipt.center, share:receipt.share, cost:receipt.cost});
  }
  const manual = (office?.expenses ?? []).filter(e => inMonth(e.week) && Number.isSafeInteger(e.amount) && e.amount > 0);
  const sum = (rows, field) => rows.reduce((total, row) => total + row[field], 0);
  const serviceCosts = sum(receipts, "cost"), manualCosts = sum(manual, "amount");
  const expenses = serviceCosts + manualCosts, share = sum(receipts, "share");
  return {receipts, manual, gross:sum(receipts,"gross"), center:sum(receipts,"center"), share, serviceCosts, manualCosts, expenses, net:share-expenses};
}
