import Papa from "papaparse";

import { table } from "./model";

export function paste(raw: string, old: string[][] = [], i = 0, j = 0) {
  if (raw.length > 400000) throw Error("Import up to 400 KB at once.");
  const parsed = Papa.parse<string[]>(raw.trimEnd(), {
    skipEmptyLines: "greedy",
    delimiter: raw.includes("\t") ? "\t" : ",",
  });
  if (parsed.errors.length) throw Error(parsed.errors[0].message);
  const rows = parsed.data;
  if (!rows.length || rows.some((r) => r.length !== rows[0].length))
    throw Error("Provide a rectangular table with headers.");
  const h = Math.max(old.length, i + rows.length),
    w = Math.max(old[0]?.length || 0, j + rows[0].length);
  if (h > 1001 || w > 11)
    throw Error("Use up to 1,000 categories and 10 datasets.");
  const next = Array.from({ length: h }, (_, a) =>
    Array.from(
      { length: w },
      (_, b) =>
        rows[a - i]?.[b - j]?.trim() ??
        old[a]?.[b] ??
        (a ? (b ? "0" : `Row ${a}`) : `Series ${b}`),
    ),
  );
  const checked = table.safeParse(next);
  if (!checked.success) throw Error(checked.error.issues[0].message);
  return next;
}
