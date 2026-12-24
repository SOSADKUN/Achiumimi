export type StatementRow = { date: string; description: string; amount: number; reference?: string };
export type ParseResult = { rows: StatementRow[]; errors: { row: number; message: string }[] };
export interface StatementParser {
  readonly id: string;
  supports(file: File): boolean;
  parse(file: File): Promise<ParseResult>;
}
