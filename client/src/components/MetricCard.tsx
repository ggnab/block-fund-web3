import React, { ReactNode } from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: ReactNode;
  colorClass?: string;
}

export default function MetricCard({ title, value, subtitle, icon, colorClass = "" }: MetricCardProps) {
  return (
    <div className="p-5 rounded-2xl bg-[#0d0d12] border border-white/5 relative overflow-hidden flex items-center justify-between shadow-lg shadow-indigo-950/10 hover:border-indigo-500/30 transition duration-300 group">
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/5 blur-3xl group-hover:bg-indigo-500/10 transition duration-300"></div>
      <div className="space-y-1.5 z-10">
        <span className="text-xs font-bold uppercase tracking-widest text-slate-400 font-display">{title}</span>
        <div className="text-3xl font-black text-white tracking-tight font-sans">
          {value}
        </div>
        <p className="text-[11px] text-indigo-400 font-mono font-medium">{subtitle}</p>
      </div>
      <div className="p-3 bg-white/5 rounded-xl text-indigo-400 border border-white/5 flex items-center justify-center z-10 group-hover:text-white transition group-hover:scale-105 duration-300">
        {icon}
      </div>
    </div>
  );
}
