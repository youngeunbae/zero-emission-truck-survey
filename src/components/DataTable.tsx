import styles from './DataTable.module.css';

export interface TableData {
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}

interface DataTableProps extends TableData {
  caption: string;
}

// The same numbers as the chart, as a plain table (SPEC §9).
export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    // Focusable, so the keyboard can scroll a wide table sideways on a phone.
    <div className={styles.scroll} role="group" aria-label={caption} tabIndex={0}>
      <table className={styles.table}>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...rest]) => (
            <tr key={first}>
              <th scope="row">{first}</th>
              {rest.map((cell, i) => (
                <td key={columns[i + 1]}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
