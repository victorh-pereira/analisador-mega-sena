import { useState } from 'react';

export interface DataTableColumn {
  key: string;
  label: string;
  numeric?: boolean;
  /** Campo usado para ordenar quando difere do valor exibido. */
  sortKey?: string;
}

interface DataTableProps {
  columns: DataTableColumn[];
  rows: Array<Record<string, string | number>>;
  initialSortKey?: string;
}

type SortDir = 'asc' | 'desc';

export default function DataTable({ columns, rows, initialSortKey }: DataTableProps) {
  const initial = columns.find((c) => c.key === initialSortKey);
  const [sortKey, setSortKey] = useState<string | undefined>(initialSortKey);
  const [sortDir, setSortDir] = useState<SortDir>(initial?.numeric ? 'desc' : 'asc');

  const sorted = [...rows].sort((a, b) => {
    if (!sortKey) return 0;
    const column = columns.find((c) => c.key === sortKey);
    const field = column?.sortKey ?? sortKey;
    const av = a[field];
    const bv = b[field];
    let cmp: number;
    if (typeof av === 'number' && typeof bv === 'number') {
      cmp = av - bv;
    } else {
      cmp = String(av).localeCompare(String(bv), 'pt-BR', { numeric: true });
    }
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const handleSort = (column: DataTableColumn) => {
    if (sortKey === column.key) {
      setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(column.key);
      setSortDir(column.numeric ? 'desc' : 'asc');
    }
  };

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={column.numeric ? 'num' : undefined}
                onClick={() => handleSort(column)}
                aria-sort={
                  sortKey === column.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'
                }
              >
                {column.label}
                {sortKey === column.key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, index) => (
            <tr key={index}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={[column.numeric ? 'num' : '', column.key === 'dezena' ? 'mono' : '']
                    .filter(Boolean)
                    .join(' ') || undefined}
                >
                  {row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
