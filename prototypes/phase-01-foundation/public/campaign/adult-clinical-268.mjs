import * as niloufar from "./niloufar-clinical-268.mjs";
import * as arashRaha from "./arash-raha-clinical-268.mjs";
import * as kianMahtab from "./kian-mahtab-clinical-268.mjs";

// Calendar month one, independent of the chapter text in the imported scripts.
const scope = new Map([
  ["AD-01", [4, niloufar]], ["AD-02", [3, arashRaha]], ["AD-03", [2, arashRaha]],
  ["AD-04", [1, kianMahtab]], ["AD-05", [1, kianMahtab]]
]);

export function adultClinicalTurn268(turn, visit) {
  const [prefix, number, session, item] = turn.id.split("-");
  const record = scope.get(prefix + "-" + number);
  if (!record) return turn;
  const [limit, content] = record;
  const n = Number(session?.slice(1));
  if (n <= limit || (n === limit + 1 && item === "T01")) return content.clinicalTurn268(turn, visit);
  return turn;
}

export function adultClinicalContext268(id, v, file, visit) {
  const record = scope.get(id);
  if (!record || v > record[0]) return {};
  return record[1].clinicalContext268(id, v, file, visit);
}

export function adultClinicalAgreement268(session, visit) {
  const record = scope.get(session.id.slice(0, 5));
  if (!record || Number(session.id.slice(7)) > record[0]) return null;
  return record[1].clinicalAgreement268(session, visit);
}
