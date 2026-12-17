import React, { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, CheckCircle2, X, AlertCircle } from 'lucide-react';

export interface AdminTableColumn<T> {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  className?: string;
}

interface AdminTableProps<T extends { id: string }> {
  rows: T[];
  columns: AdminTableColumn<T>[];
  emptyMessage?: string;
}

export const AdminTable = <T extends { id: string },>({
  rows,
  columns,
  emptyMessage = 'No records to display.',
}: AdminTableProps<T>) => {
  const [sort, setSort] = useState<{ key: string; direction: 1 | -1 } | null>(null);
  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const column = columns.find((item) => item.key === sort.key);
    if (!column?.sortValue) return rows;
    return [...rows].sort((left, right) => {
      const a = column.sortValue?.(left) ?? '';
      const b = column.sortValue?.(right) ?? '';
      if (typeof a === 'number' && typeof b === 'number') return (a - b) * sort.direction;
      return String(a).localeCompare(String(b)) * sort.direction;
    });
  }, [columns, rows, sort]);

  const toggleSort = (column: AdminTableColumn<T>) => {
    if (!column.sortValue) return;
    setSort((current) => ({
      key: column.key,
      direction: current?.key === column.key && current.direction === 1 ? -1 : 1,
    }));
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#E8E8E8] bg-white">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <thead className="bg-[#F7F7F5] text-xs uppercase tracking-wide text-[#666666]">
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={`px-4 py-3.5 font-semibold ${column.className ?? ''}`}>
                {column.sortValue ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(column)}
                    className="inline-flex items-center gap-1.5 text-left hover:text-[#171717]"
                  >
                    {column.label}
                    {sort?.key === column.key ? (
                      sort.direction === 1 ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />
                    )}
                  </button>
                ) : (
                  column.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EEEEEE]">
          {sortedRows.map((row) => (
            <tr key={row.id} className="transition-colors hover:bg-[#FCFCFA]">
              {columns.map((column) => (
                <td key={column.key} className={`px-4 py-3.5 align-middle text-[#444444] ${column.className ?? ''}`}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
          {sortedRows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-[#777777]">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

const STATUS_STYLES: Record<string, string> = {
  New: 'bg-amber-50 text-amber-800 ring-amber-200',
  Contacted: 'bg-sky-50 text-sky-800 ring-sky-200',
  'In Progress': 'bg-blue-50 text-blue-800 ring-blue-200',
  Completed: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Rejected: 'bg-rose-50 text-rose-800 ring-rose-200',
  Published: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Draft: 'bg-[#F1F1F1] text-[#555555] ring-[#DDDDDD]',
  Qualified: 'bg-amber-50 text-amber-800 ring-amber-200',
  'Pending Review': 'bg-amber-50 text-amber-800 ring-amber-200',
  Proposal: 'bg-violet-50 text-violet-800 ring-violet-200',
  Quoted: 'bg-violet-50 text-violet-800 ring-violet-200',
  Negotiation: 'bg-orange-50 text-orange-800 ring-orange-200',
  Won: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Lost: 'bg-rose-50 text-rose-800 ring-rose-200',
  Sent: 'bg-sky-50 text-sky-800 ring-sky-200',
  Accepted: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Expired: 'bg-[#F1F1F1] text-[#555555] ring-[#DDDDDD]',
};

export const StatusPill: React.FC<{ status: string }> = ({ status }) => {
  const normalizedStatus = status.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
        STATUS_STYLES[normalizedStatus] ?? 'bg-[#F1F1F1] text-[#555555] ring-[#DDDDDD]'
      }`}
    >
      {status}
    </span>
  );
};

export const AdminPageHeading: React.FC<{
  title: string;
  description: string;
  action?: ReactNode;
}> = ({ title, description, action }) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#806100]">Innovista workspace</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">{title}</h1>
      <p className="mt-1.5 max-w-3xl text-sm leading-6 text-[#666666]">{description}</p>
    </div>
    {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
  </div>
);

export const MetricCard: React.FC<{
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
  trend?: string;
}> = ({ label, value, detail, icon, trend }) => (
  <article className="rounded-2xl border border-[#E8E8E8] bg-white p-4 shadow-[0_6px_20px_-18px_rgba(0,0,0,0.28)] sm:p-5">
    <div className="flex items-start justify-between gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4CC] text-[#171717]">
        {icon}
      </div>
      {trend && <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">{trend}</span>}
    </div>
    <p className="mt-4 text-sm font-medium text-[#666666]">{label}</p>
    <p className="mt-1 text-2xl font-bold tracking-tight text-[#171717]">{value}</p>
    <p className="mt-1 text-xs text-[#888888]">{detail}</p>
  </article>
);

export const AdminModal: React.FC<{
  title: string;
  onClose: () => void;
  children: ReactNode;
}> = ({ title, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-end justify-center bg-[#171717]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}
  >
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="admin-modal-title" className="text-xl font-bold text-[#171717]">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E5E5] text-[#555555] hover:bg-[#F5F5F5]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {children}
    </section>
  </div>
);

export const AdminNotice: React.FC<{
  type: 'success' | 'error';
  message: string;
  onClose?: () => void;
}> = ({ type, message, onClose }) => {
  useEffect(() => {
    if (!onClose) return;
    const timer = window.setTimeout(onClose, 5000);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);

  const isSuccess = type === 'success';
  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className={`mb-4 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
        isSuccess
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >
      <span className="flex items-start gap-2">
        {isSuccess ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
        {message}
      </span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss notification" className="shrink-0 opacity-70 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export const DynamicListField: React.FC<{
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  addLabel?: string;
  placeholder?: string;
}> = ({ label, items, onChange, addLabel = 'Add item', placeholder }) => (
  <fieldset>
    <legend className="mb-1.5 text-sm font-semibold text-[#333333]">{label}</legend>
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex gap-2">
          <input
            value={item}
            onChange={(event) => onChange(items.map((value, itemIndex) => (itemIndex === index ? event.target.value : value)))}
            placeholder={placeholder}
            className="h-11 min-w-0 flex-1 rounded-xl border border-[#DADADA] px-3 text-sm outline-none focus:border-[#B88B00] focus:ring-4 focus:ring-[#FFC900]/20"
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            className="h-11 w-11 shrink-0 rounded-xl border border-[#E1E1E1] text-[#666666] hover:bg-[#F5F5F5]"
            aria-label={`Remove ${label.toLowerCase()} item ${index + 1}`}
          >
            <X className="mx-auto h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, ''])}
        className="h-10 rounded-xl border border-[#DADADA] bg-[#F9F9F7] px-3 text-xs font-bold"
      >
        + {addLabel}
      </button>
    </div>
  </fieldset>
);
