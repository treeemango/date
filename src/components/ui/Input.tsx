import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, ...props }, ref) => {
        return (
            <div className="w-full space-y-2">
                {label && (
                    <label className="text-sm font-medium text-theme-label ml-1">
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    className={cn(
                        "flex h-12 w-full rounded-2xl border border-theme bg-theme-input text-theme px-4 py-2 text-base file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-theme-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50 transition-all",
                        error && "border-[var(--accent)]",
                        className
                    )}
                    {...props}
                />
                {error && <p className="text-sm text-[var(--accent)] ml-1">{error}</p>}
            </div>
        );
    }
);
Input.displayName = "Input";

export { Input };
