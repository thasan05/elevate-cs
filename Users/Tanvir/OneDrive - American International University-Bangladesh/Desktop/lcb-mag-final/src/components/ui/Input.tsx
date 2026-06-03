'use client';

import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-[#374151]">{label}</label>}
      <input
        ref={ref}
        className={cn(
          'h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0a0f1e] placeholder:text-[#9ca3af]',
          'focus:outline-none focus:ring-2 focus:ring-[#0077b5] focus:border-[#0077b5]',
          'transition-colors duration-150',
          error && 'border-red-500 focus:ring-red-500',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-[#6b7280]">{hint}</p>}
    </div>
  )
);
Input.displayName = 'Input';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-[#374151]">{label}</label>}
      <textarea
        ref={ref}
        className={cn(
          'w-full rounded-lg border border-[#e2e8f0] bg-white px-3 py-2.5 text-sm text-[#0a0f1e] placeholder:text-[#9ca3af]',
          'focus:outline-none focus:ring-2 focus:ring-[#0077b5] focus:border-[#0077b5]',
          'resize-y transition-colors duration-150 min-h-[100px]',
          error && 'border-red-500 focus:ring-red-500',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-[#6b7280]">{hint}</p>}
    </div>
  )
);
Textarea.displayName = 'Textarea';
