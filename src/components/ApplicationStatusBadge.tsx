import React from 'react';
import { JobApplicationItem } from '../data/mockData';

interface Props {
  status: JobApplicationItem['status'];
  size?: 'sm' | 'md';
}

export const ApplicationStatusBadge: React.FC<Props> = ({ status, size = 'md' }) => {
  const config = {
    SUBMITTED: {
      label: 'Submitted',
      dotColor: 'bg-blue-500',
      textColor: 'text-blue-700',
      bgColor: 'bg-blue-50 border-blue-200',
    },
    UNDER_REVIEW: {
      label: 'Under Review',
      dotColor: 'bg-amber-500',
      textColor: 'text-amber-800',
      bgColor: 'bg-amber-50 border-amber-200',
    },
    SHORTLISTED: {
      label: 'Shortlisted',
      dotColor: 'bg-emerald-500',
      textColor: 'text-emerald-800',
      bgColor: 'bg-emerald-50 border-emerald-200',
    },
    SELECTED: {
      label: 'Selected / Offer',
      dotColor: 'bg-indigo-600',
      textColor: 'text-indigo-900',
      bgColor: 'bg-indigo-50 border-indigo-200',
    },
    REJECTED: {
      label: 'Not Selected',
      dotColor: 'bg-slate-400',
      textColor: 'text-slate-600',
      bgColor: 'bg-slate-100 border-slate-200',
    },
  }[status] || {
    label: status,
    dotColor: 'bg-slate-400',
    textColor: 'text-slate-600',
    bgColor: 'bg-slate-100 border-slate-200',
  };

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-md border ${config.bgColor} ${config.textColor} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`} />
      <span>{config.label}</span>
    </span>
  );
};
