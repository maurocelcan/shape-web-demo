"use client";

import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({ value, onChange, placeholder = "Buscar...", className }: SearchInputProps) {
  return (
    <div className={cn("relative", className)}>
      <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#3E3E42]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-8 w-52 rounded-xl border border-[#28282C] bg-[#161618] pl-8 pr-7 text-[12px] text-white placeholder:text-[#3E3E42] focus:border-[#9745F5]/40 focus:outline-none focus:ring-1 focus:ring-[#9745F5]/20 transition-all"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#3E3E42] hover:text-[#8888AA]"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
