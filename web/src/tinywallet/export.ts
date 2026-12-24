/** Treat potentially executable spreadsheet text as literal data. */
export function spreadsheetText(value:string):string {
  return /^[\s\u0000-\u001f]*[=+\-@]/.test(value) ? `'${value}` : value;
}
export function csvCell(value: string): string {
  return `"${spreadsheetText(value).replace(/"/g, '""')}"`;
}
