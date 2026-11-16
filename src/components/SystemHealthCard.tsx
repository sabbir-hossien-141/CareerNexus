import React from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  ExternalLink,
  Layers,
  RefreshCw,
  Server,
  Shield,
  Zap,
} from 'lucide-react';
import { HealthCheckResponse } from '../services/healthService';

interface SystemHealthCardProps {
  healthData: HealthCheckResponse | null;
  loading: boolean;
  latency: number | null;
  lastChecked: Date | null;
  onRefresh: () => void;
  rawJsonVisible: boolean;
  setRawJsonVisible: (visible: boolean) => void;
}

export const SystemHealthCard: React.FC<SystemHealthCardProps> = ({
  healthData,
  loading,
  latency,
  lastChecked,
  onRefresh,
  rawJsonVisible,
  setRawJsonVisible,
}) => {
  const isHealthy = healthData?.data?.status === 'healthy';
  const data = healthData?.data;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
      {/* Top Banner Header */}
      <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-white">Central Health & Diagnostics Engine</h2>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Endpoint: /api/health
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Live automated probe testing Express routing, CORS, and Prisma database connectivity
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Pinging...' : 'Execute Probe'}</span>
          </button>

          <button
            onClick={() => setRawJsonVisible(!rawJsonVisible)}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs border border-slate-700 transition-colors cursor-pointer"
          >
            {rawJsonVisible ? 'Hide Raw JSON' : 'Inspect JSON'}
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 border-b border-slate-800/80 bg-slate-900/50">
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Core API Status</span>
            <Server className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-white flex items-center space-x-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <span>{isHealthy ? 'Operational' : 'Degraded'}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Express 4.21 + CORS active</p>
        </div>

        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Database Layer</span>
            <Database className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-xl font-bold text-white truncate">
            {data?.database?.status === 'connected' ? 'PostgreSQL' : 'Resilient Mode'}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Prisma ORM Client</p>
        </div>

        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Network Round-Trip</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-white">
            {latency !== null ? `${latency} ms` : '—'}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Target: &lt; 300ms (NFR-01)</p>
        </div>

        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Process Uptime</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-white">
            {data?.uptimeSeconds !== undefined ? `${data.uptimeSeconds}s` : '—'}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Node {data?.system?.nodeVersion || 'v20+'}</p>
        </div>
      </div>

      {/* Diagnostics & Sub-Services Details */}
      <div className="p-6 space-y-6">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>Integrated Platform Micro-Services</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* Service 1 */}
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 flex items-start space-x-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-200">Authentication & Passwords</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {data?.services?.authentication || 'JWT + bcrypt (10 rounds)'}
                </div>
              </div>
            </div>

            {/* Service 2 */}
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 flex items-start space-x-3">
              <Shield className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-200">Role-Based Access Control</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  5 Roles: Student, Company, Admin, Owner, Gateway
                </div>
              </div>
            </div>

            {/* Service 3 */}
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 flex items-start space-x-3">
              <Zap className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-200">AI Career Intelligence</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {data?.services?.aiAssistant || 'Gemini 2.5 SDK + Local Simulator'}
                </div>
              </div>
            </div>

            {/* Service 4 */}
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 flex items-start space-x-3">
              <Cpu className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-200">External Payment Gateway</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  NexusPay Sandbox (Async Callbacks)
                </div>
              </div>
            </div>

            {/* Service 5 */}
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 flex items-start space-x-3">
              <CheckCircle2 className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-200">Dynamic CV Compiler</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {data?.services?.cvEngine || 'Live preview & PDF generator'}
                </div>
              </div>
            </div>

            {/* Service 6 */}
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 flex items-start space-x-3">
              <Database className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-200">Heap Memory Footprint</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {data?.system?.memoryUsageMB ? `${data.system.memoryUsageMB} MB heap used` : 'Nominal'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Database Diagnostic Message */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-slate-300">Prisma Connection Diagnostics</span>
            <span className="text-[11px] font-mono text-slate-400">
              {data?.database?.connectionUrl || 'postgresql://localhost:5432'}
            </span>
          </div>
          <p className="text-slate-400 font-mono text-[11px]">
            {data?.database?.message || 'Database connection logic initialized.'}
          </p>
        </div>

        {/* Raw JSON inspection modal / block */}
        {rawJsonVisible && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold">Raw Health Probe Response Payload:</span>
              <span>Last probed: {lastChecked ? lastChecked.toLocaleTimeString() : 'N/A'}</span>
            </div>
            <pre className="p-4 rounded-xl bg-black/80 border border-slate-800 text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-72">
              {JSON.stringify(healthData, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
