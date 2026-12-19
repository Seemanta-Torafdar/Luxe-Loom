import { EmptyState } from '@/components/common/EmptyState';
import { cn } from '@/utils/cn';

export function DataTable({ columns = [], data = [], emptyTitle = 'No records found', emptyDescription = '', className }) {
  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-borderGray bg-white shadow-card', className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-borderGray bg-ivory/80 text-xs font-semibold uppercase tracking-wider text-forest/80">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={cn('px-4 py-3.5 whitespace-nowrap', col.headerClass)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-borderGray/70">
            {data.map((row, idx) => (
              <tr key={row.id || idx} className="hover:bg-ivory/40 transition-colors">
                {columns.map((col) => (
                  <td key={col.key} className={cn('px-4 py-3.5 align-middle', col.cellClass)}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
