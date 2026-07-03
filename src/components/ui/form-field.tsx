import { Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FormField({ label, error, required, children, className }: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label className="text-xs font-medium text-[#8888AA]">
        {label}
        {required && <span className="ml-0.5 text-[#9745F5]">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export function Input({ error, className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border bg-[#161618] px-3 text-sm text-[#F0F0F5] placeholder:text-[#3D3D40]",
        "focus:outline-none focus:ring-1 transition-all",
        error
          ? "border-red-500/50 focus:ring-red-500/30"
          : "border-[#303033] focus:border-[#9745F5]/50 focus:ring-[#9745F5]/20",
        className
      )}
      {...props}
    />
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  children: React.ReactNode;
}

export function Select({ error, className, children, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-xl border bg-[#161618] px-3 text-sm text-[#F0F0F5]",
        "focus:outline-none focus:ring-1 transition-all",
        error
          ? "border-red-500/50 focus:ring-red-500/30"
          : "border-[#303033] focus:border-[#9745F5]/50 focus:ring-[#9745F5]/20",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export function Textarea({ error, className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        "w-full rounded-xl border bg-[#161618] px-3 py-2.5 text-sm text-[#F0F0F5] placeholder:text-[#3D3D40] resize-none",
        "focus:outline-none focus:ring-1 transition-all",
        error
          ? "border-red-500/50 focus:ring-red-500/30"
          : "border-[#303033] focus:border-[#9745F5]/50 focus:ring-[#9745F5]/20",
        className
      )}
      {...props}
    />
  );
}

interface NumberInputProps {
  value: number | undefined;
  onChange: (val: number | undefined) => void;
  min?: number;
  max?: number;
  placeholder?: string;
  className?: string;
  error?: boolean;
}

export function NumberInput({ value, onChange, min, max, placeholder, className, error }: NumberInputProps) {
  const decrement = () => {
    const current = value ?? 0;
    if (min !== undefined && current <= min) return;
    onChange(current - 1);
  };
  const increment = () => {
    const current = value ?? 0;
    if (max !== undefined && current >= max) return;
    onChange(current + 1);
  };
  return (
    <div className={cn(
      "flex items-center h-10 rounded-xl border bg-[#161618] overflow-hidden",
      error ? "border-red-500/50" : "border-[#303033]",
      className
    )}>
      <button
        type="button"
        onClick={decrement}
        disabled={value !== undefined && min !== undefined && value <= min}
        className="flex h-full w-10 shrink-0 items-center justify-center text-[#8888AA] hover:text-white hover:bg-[#202022] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <input
        type="number"
        value={value ?? ""}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") { onChange(undefined); return; }
          const n = parseInt(raw, 10);
          if (!isNaN(n)) onChange(n);
        }}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-center text-sm text-[#F0F0F5] placeholder:text-[#3D3D40] focus:outline-none"
      />
      <button
        type="button"
        onClick={increment}
        disabled={value !== undefined && max !== undefined && value >= max}
        className="flex h-full w-10 shrink-0 items-center justify-center text-[#8888AA] hover:text-white hover:bg-[#202022] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
