"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface MultiSelectProps {
  options: SelectOption[];
  value: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  searchable?: boolean;
  className?: string;
  error?: boolean;
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder = "Seleccioná opciones...",
  searchable = true,
  className,
  error,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = options.filter(
    (o) => !search || o.label.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (v: string) => {
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  };

  const remove = (v: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(value.filter((x) => x !== v));
  };

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl border bg-[#161618] px-3 py-2 text-sm transition-all focus:outline-none",
          open ? "border-[#9745F5]/50 ring-1 ring-[#9745F5]/20" : "",
          error ? "border-red-500/50" : open ? "" : "border-[#303033]"
        )}
      >
        <div className="flex flex-1 flex-wrap gap-1.5 min-w-0">
          {value.length === 0 ? (
            <span className="text-[#3D3D40] text-[13px]">{placeholder}</span>
          ) : (
            value.map((v) => {
              const opt = options.find((o) => o.value === v);
              return (
                <span
                  key={v}
                  className="flex items-center gap-1 rounded-lg bg-[#9745F5]/20 px-2 py-0.5 text-[11px] font-medium text-white"
                >
                  {opt?.label ?? v}
                  <button
                    type="button"
                    onClick={(e) => remove(v, e)}
                    className="text-[#9745F5] hover:text-white transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              );
            })
          )}
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#555570] transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-xl border border-[#303033] bg-[#1C1C1F] shadow-xl">
          {searchable && (
            <div className="border-b border-[#28282C] px-3 py-2">
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar..."
                className="w-full bg-transparent text-[12px] text-white placeholder:text-[#3D3D40] focus:outline-none"
              />
            </div>
          )}
          <div className="max-h-52 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="py-3 text-center text-[11px] text-[#555570]">
                Sin resultados
              </p>
            ) : (
              filtered.map((opt) => {
                const selected = value.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggle(opt.value)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors",
                      selected
                        ? "bg-[#9745F5]/10 text-white"
                        : "text-[#8888AA] hover:bg-[#1C1C1F] hover:text-white"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded transition-all",
                        selected
                          ? "bg-[#9745F5]"
                          : "border border-[#3D3D40]"
                      )}
                    >
                      {selected && <Check className="h-3 w-3 text-white" />}
                    </div>
                    <span className="text-[12px] font-medium">{opt.label}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
