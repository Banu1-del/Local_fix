import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { CheckCircle2, AlertCircle, Clock, CheckCheck, Star } from 'lucide-react';
import { BookingStatus } from '@/lib/types';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'terracotta' | 'ink' | 'cream' | 'success' | 'warning' | 'danger' | 'verified';
  size?: 'sm' | 'md';
}

export function Badge({ children, className, variant = 'terracotta', size = 'md', ...props }: BadgeProps) {
  const base = 'inline-flex items-center gap-1.5 font-medium rounded-full tracking-wide';

  const variants = {
    terracotta: 'bg-[#fcebe6] text-[#c84b27] border border-[#f7d5ca]',
    ink: 'bg-[#1b2a32] text-[#f4efe6]',
    cream: 'bg-[#f4efe6] text-[#1b2a32] border border-[#e8dfd1]',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200',
    verified: 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold',
  };

  const sizes = {
    sm: 'text-xs px-2.5 py-0.5',
    md: 'text-xs px-3 py-1',
  };

  return (
    <span className={twMerge(clsx(base, variants[variant], sizes[size], className))} {...props}>
      {children}
    </span>
  );
}

export function VerifiedBadge() {
  return (
    <Badge variant="verified" size="sm">
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100" />
      Verified Provider
    </Badge>
  );
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  switch (status) {
    case 'REQUESTED':
      return (
        <Badge variant="warning">
          <Clock className="w-3.5 h-3.5" /> Requested
        </Badge>
      );
    case 'ACCEPTED':
      return (
        <Badge variant="success">
          <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
        </Badge>
      );
    case 'REJECTED':
      return (
        <Badge variant="danger">
          <AlertCircle className="w-3.5 h-3.5" /> Rejected
        </Badge>
      );
    case 'COMPLETED':
      return (
        <Badge variant="terracotta">
          <CheckCheck className="w-3.5 h-3.5" /> Completed
        </Badge>
      );
    case 'REVIEWED':
      return (
        <Badge variant="ink">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Reviewed
        </Badge>
      );
    default:
      return <Badge variant="cream">{status}</Badge>;
  }
}
