import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'blue' | 'navy' | 'gold' | 'green' | 'red' | 'outline';
  size?: 'sm' | 'md';
  className?: string;
}

export default function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  const variants = {
    default: 'bg-[#f1f5f9] text-[#475569]',
    blue: 'bg-[#dbeafe] text-[#1d4ed8]',
    navy: 'bg-[#0a0f1e] text-white',
    gold: 'bg-[#fef3c7] text-[#92400e]',
    green: 'bg-[#d1fae5] text-[#065f46]',
    red: 'bg-[#fee2e2] text-[#991b1b]',
    outline: 'border border-[#e2e8f0] text-[#475569] bg-transparent',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  return (
    <span className={cn('inline-flex items-center font-medium rounded-full', variants[variant], sizes[size], className)}>
      {children}
    </span>
  );
}
