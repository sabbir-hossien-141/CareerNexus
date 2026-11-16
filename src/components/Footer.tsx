import React from 'react';
import { Sparkles, GitBranch, Shield, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400 py-8 px-4 sm:px-6 lg:px-8 mt-12">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-bold text-slate-200">CareerNexus</span>
          <span className="text-xs text-slate-400">— SE 331 Software Engineering Capstone</span>
        </div>

        <div className="flex items-center space-x-6 text-xs">
          <span className="flex items-center space-x-1">
            <GitBranch className="w-3.5 h-3.5 text-indigo-400" />
            <span>Phase 1: Complete Foundation</span>
          </span>
          <span className="flex items-center space-x-1">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>NFR &amp; RBAC Standard Compliant</span>
          </span>
          <span className="text-slate-400">Node v20+ / React 19 / Express / Prisma</span>
        </div>
      </div>
    </footer>
  );
};
