/** A JSON-compatible row returned by SQL queries or parsed uploads. */
export type DataRow = Record<string, unknown>;

/** One cell value accepted by SQL and file previews. */
export type DataValue = string | number | boolean | null;

/** Result shape shared by SQL execution, tables, exports and visualizers. */
export interface QueryData {
    columns: string[];
    rows: DataRow[];
}
