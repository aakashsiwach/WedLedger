import { describe, expect, it } from "vitest";
import { csvCell, csvRow } from "./csv";

describe("CSV export safety", () => {
  it.each(["=1+1", "+SUM(A1:A2)", "-1+2", "@SUM(A1)", "  =1+1", "\t=1+1", "\r\n=1+1", "\uFEFF=1+1"])(
    "neutralizes spreadsheet formulas beginning with %j",
    (value) => expect(csvCell(value)).toBe('"\'' + value.replace(/"/g, '""') + '"'),
  );

  it("quotes commas, quotes and line breaks using CSV escaping", () => {
    expect(csvCell('Family, "confirmed"\n')).toBe('"Family, ""confirmed""\n"');
  });

  it("preserves ordinary values and empty cells", () => {
    expect(csvCell("WedLedger")).toBe('"WedLedger"');
    expect(csvCell(null)).toBe('""');
    expect(csvRow(["Name", "=cmd"])).toBe('"Name","\'=cmd"');
  });
});
