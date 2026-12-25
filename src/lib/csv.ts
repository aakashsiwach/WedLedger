/**
 * CSV escaping and spreadsheet formula-injection protection.
 *
 * Spreadsheet applications may evaluate cells whose first meaningful
 * character is =, +, - or @. Prefix those values with an apostrophe before
 * RFC 4180 quoting. Control characters and leading whitespace are included
 * because some spreadsheet importers ignore them before parsing formulas.
 */
export function csvCell(value: unknown): string {
  let text = String(value ?? "");
  if (/^[\u0000-\u0020\u007f-\u009f\ufeff]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }
  return '"' + text.replace(/"/g, '""') + '"';
}

export function csvRow(values: unknown[]): string {
  return values.map(csvCell).join(",");
}
