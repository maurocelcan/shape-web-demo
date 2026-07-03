"use client";

import { cn } from "@/lib/utils";
import { Loader2, Plus } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
  children?: React.ReactNode;
}

const variantClasses = {
  primary: "bg-[#9745F5] text-white font-semibold hover:bg-[#8332E8] active:scale-[0.98]",
  secondary: "bg-[#44C8F5] text-[#0C0C0E] font-semibold hover:bg-[#38B4DC] active:scale-[0.98]",
  outline: "border border-[#303033] bg-transparent text-white hover:bg-[#28282C] active:scale-[0.98]",
  ghost: "bg-transparent text-[#6B6B8A] hover:bg-[#1C1C1F] hover:text-white",
  danger: "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20",
};

const sizeClasses = {
  sm: "h-7 px-3 text-[11px] rounded-lg",
  md: "h-9 px-4 text-[13px] rounded-xl",
  lg: "h-10 px-5 text-sm rounded-xl",
  icon: "h-9 w-9 rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  loading,
  disabled,
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-40",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export function CreateButton({ children, ...props }: Omit<ButtonProps, "variant">) {
  return (
    <Button variant="primary" {...props}>
      <Plus className="h-3.5 w-3.5" />
      {children}
    </Button>
  );
}
