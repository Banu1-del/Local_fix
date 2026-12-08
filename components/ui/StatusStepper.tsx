import React from 'react';
import { BookingStatus } from '@/lib/types';
import { Clock, CheckCircle2, CheckCheck, Star, XCircle } from 'lucide-react';

interface StatusStepperProps {
  status: BookingStatus;
  statusHistory?: Array<{
    status: BookingStatus;
    timestamp: string;
    note?: string;
  }>;
}

interface Step {
  key: BookingStatus;
  label: string;
  description: string;
  icon: React.ElementType;
}

const STEPS: Step[] = [
  { key: 'REQUESTED', label: 'Requested', description: 'Awaiting provider response', icon: Clock },
  { key: 'ACCEPTED', label: 'Accepted', description: 'Provider accepted booking', icon: CheckCircle2 },
  { key: 'COMPLETED', label: 'Completed', description: 'Work completed', icon: CheckCheck },
  { key: 'REVIEWED', label: 'Reviewed', description: 'Customer feedback submitted', icon: Star },
];

export function StatusStepper({ status, statusHistory = [] }: StatusStepperProps) {
  if (status === 'REJECTED') {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-center">
        <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-3">
          <XCircle className="w-6 h-6" />
        </div>
        <h4 className="font-heading font-bold text-lg text-rose-900">Booking Request Rejected</h4>
        <p className="text-xs text-rose-700 mt-1">
          The provider was unable to fulfill this request. You can request another service provider anytime.
        </p>
      </div>
    );
  }

  // Determine current step index
  const statusOrder: BookingStatus[] = ['REQUESTED', 'ACCEPTED', 'COMPLETED', 'REVIEWED'];
  const currentIndex = statusOrder.indexOf(status);

  // Helper to find timestamp for a given status
  const getTimestamp = (stepKey: BookingStatus) => {
    const item = statusHistory.find((h) => h.status === stepKey);
    if (!item) return null;
    return new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="w-full py-4">
      {/* Horizontal Line & Step Nodes */}
      <div className="relative flex items-center justify-between">
        {/* Background Track Bar */}
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-[#e8dfd1] z-0 rounded-full" />
        {/* Active Progress Bar */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#d9532f] z-0 rounded-full transition-all duration-500"
          style={{
            width: `${(Math.max(0, currentIndex) / (STEPS.length - 1)) * 100}%`,
          }}
        />

        {/* Steps */}
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const timestamp = getTimestamp(step.key);

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center group">
              {/* Circle Node */}
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 font-bold ${
                  isDone
                    ? 'bg-[#d9532f] text-white ring-4 ring-[#fcebe6]'
                    : isCurrent
                    ? 'bg-[#1b2a32] text-white ring-4 ring-[#e1e7eb] scale-110 shadow-md'
                    : 'bg-white text-gray-400 border-2 border-[#e8dfd1]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>

              {/* Step Title */}
              <span
                className={`mt-2 text-xs font-semibold text-center ${
                  isCurrent ? 'text-[#d9532f] font-bold' : isDone ? 'text-[#1b2a32]' : 'text-gray-400'
                }`}
              >
                {step.label}
              </span>

              {/* Sub-label timestamp or status description */}
              {timestamp ? (
                <span className="text-[10px] text-gray-500 mt-0.5">{timestamp}</span>
              ) : (
                <span className="text-[10px] text-gray-400 hidden sm:block mt-0.5 max-w-[90px] text-center leading-tight">
                  {step.description}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
