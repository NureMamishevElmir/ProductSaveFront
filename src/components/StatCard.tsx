import type { ComponentType, SVGProps } from 'react';

interface Props {
  label: string;
  value: string | number;
  hint?: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone?: 'blue' | 'violet' | 'emerald' | 'amber' | 'rose';
}

const tones = {
  blue: 'bg-blue-50 text-blue-600',
  violet: 'bg-violet-50 text-violet-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
} as const;

export function StatCard({ label, value, hint, icon: I, tone = 'blue' }: Props) {
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
            {label}
          </div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {value}
          </div>
          {hint && <div className="mt-0.5 text-xs text-slate-500">{hint}</div>}
        </div>
        <div
          className={`w-9 h-9 rounded-md flex items-center justify-center ${tones[tone]}`}
        >
          <I style={{ width: 18, height: 18 }} />
        </div>
      </div>
    </div>
  );
}
