import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface DataColumn<T extends object> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  width?: string;
  align?: "left" | "right" | "center";
}

interface DataTableProps<T extends object> {
  columns: DataColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  loading?: boolean;
  empty?: { title: string; description?: string };
  totalLabel?: string;
  onRowClick?: (row: T) => void;
}

export function DataTable<T extends object>({
  columns,
  data,
  keyExtractor,
  loading,
  empty,
  totalLabel,
  onRowClick,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl bg-[#161618] py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[#9745F5]" />
      </div>
    );
  }

  if (data.length === 0 && empty) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-[#161618] py-20 text-center">
        <p className="text-sm font-medium text-white">{empty.title}</p>
        {empty.description && (
          <p className="mt-1 text-xs text-[#555570]">{empty.description}</p>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-[#161618]">
      {totalLabel && (
        <div className="border-b border-[#28282C] px-5 py-2.5">
          <p className="text-[11px] text-[#3E3E42]">{totalLabel}</p>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#28282C]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  className={cn(
                    "px-5 py-3.5 text-[10px] font-semibold tracking-[0.15em] uppercase text-[#3E3E42]",
                    col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C1C1F]">
            {data.map((row) => (
              <tr
                key={keyExtractor(row)}
                className={cn("transition-colors hover:bg-[#1C1C1F]", onRowClick && "cursor-pointer")}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-5 py-4",
                      col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                    )}
                  >
                    {col.cell(row)}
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
