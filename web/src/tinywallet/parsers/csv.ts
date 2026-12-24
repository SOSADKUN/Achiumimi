import {parseAmount} from '../finance.ts';
import type {ParseResult} from './types.ts';

export type CsvMapping = { date: number; description: number; amount: number; reference?: number };

/** RFC 4180-style CSV, parsed locally; malformed quoting is rejected. */
export function readCsv(input: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = '', quoted = false, closed = false;
  input = input.replace(/^\uFEFF/, '');
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c === '"' && input[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else cell += c;
    } else if (c === '"' && cell === '' && !closed) quoted = true;
    else if (c === ',' || c === '\n' || c === '\r') {
      row.push(cell); cell = ''; closed = false;
      if (c !== ',') { rows.push(row); row = []; if (c === '\r' && input[i + 1] === '\n') i++; }
    } else if (closed || c === '"') throw new Error('Malformed CSV quoting');
    else cell += c;
  }
  if (quoted) throw new Error('Unclosed CSV quote');
  if (cell || row.length || closed) { row.push(cell); rows.push(row); }
  return rows;
}

/** The user supplies the mapping; dates must be unambiguous ISO dates and amounts signed. */
export function parseMappedCsv(input: string, mapping: CsvMapping, hasHeader: boolean): ParseResult {
  const records = readCsv(input); const rows: ParseResult['rows'] = [], errors: ParseResult['errors'] = [];
  const indices = [mapping.date, mapping.description, mapping.amount, ...(mapping.reference === undefined ? [] : [mapping.reference])];
  if (indices.some(i => !Number.isInteger(i) || i < 0) || new Set(indices).size !== indices.length) throw new Error('Invalid column mapping');
  records.forEach((record, index) => {
    if (index === 0 && hasHeader) return;
    if (record.length === 1 && !record[0].trim()) return;
    try {
      if (indices.some(i => i >= record.length)) throw new Error('Missing column');
      const date = record[mapping.date].trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) throw new Error('Invalid ISO date');
      const description = record[mapping.description].trim();
      if (!description) throw new Error('Missing description');
      rows.push({date, description, amount: parseAmount(record[mapping.amount]), reference: mapping.reference === undefined ? undefined : record[mapping.reference].trim()});
    } catch (error) { errors.push({row: index + 1, message: error instanceof Error ? error.message : 'Invalid row'}); }
  });
  return {rows, errors};
}
