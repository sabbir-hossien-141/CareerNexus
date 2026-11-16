import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Cpu,
  RefreshCw,
  AlertCircle,
  Save,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { adminService, AIConfigDto } from '../../services/adminService';
import { FormField } from '../../components/FormField';

export const AISettings: React.FC = () => {
  const [config, setConfig] = useState<AIConfigDto>({
    modelName: 'gemini-2.5-flash',
    temperature: 0.4,
    maxOutputTokens: 1024,
    isDemoMode: false,
    systemPromptDirectives: 'Provide objective, ethical, and structured software engineering career advice.',
    recommendationCacheTtlMinutes: 60,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getAIConfig();
      setConfig(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load AI configuration');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      const updated = await adminService.updateAIConfig(config);
      setConfig(updated);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save AI configuration');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              FR-25 &amp; NFR-15 AI Governance
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            AI Service &amp; Model Configuration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure Google Gemini model parameters, prompt governance, demo mode fallbacks, and match scoring weights.
          </p>
        </div>

        <button
          onClick={fetchConfig}
          disabled={loading}
          className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Reload Config</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>AI configuration successfully deployed and validated on backend inference server.</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Cpu className="w-4 h-4 text-indigo-600" />
          <span className="font-bold text-slate-900 text-sm">Model Selection &amp; Inference Pipeline</span>
        </div>

        <FormField label="Google GenAI Foundation Model" id="aiModel" required>
          <select
            id="aiModel"
            value={config.modelName}
            onChange={(e) => setConfig({ ...config, modelName: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
          >
            <option value="gemini-2.5-flash">gemini-2.5-flash (Standard: Sub-second Latency, Balanced Reasoning)</option>
            <option value="gemini-2.5-pro">gemini-2.5-pro (Deep Reasoning &amp; Complex CV Syntheses)</option>
            <option value="gemini-2.0-flash-lite">gemini-2.0-flash-lite (Cost-Optimized Batch Scoring)</option>
          </select>
        </FormField>

        {/* Demo Mode Toggle */}
        <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
          <div>
            <span className="font-bold text-slate-900 block">Deterministic Demo Fallback Engine</span>
            <span className="text-[11px] text-slate-500">
              When enabled or when external API keys are unavailable, CareerNexus uses the local deterministic calculation engine.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setConfig({ ...config, isDemoMode: !config.isDemoMode })}
            className={`p-1.5 rounded-lg font-semibold text-xs transition-colors flex items-center gap-1 cursor-pointer ${
              config.isDemoMode
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
            }`}
          >
            {config.isDemoMode ? (
              <>
                <ToggleRight className="w-4 h-4 text-amber-700" />
                <span>Demo Mode Active</span>
              </>
            ) : (
              <>
                <ToggleLeft className="w-4 h-4 text-emerald-700" />
                <span>Live Gemini API</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            label={`Temperature: ${config.temperature}`}
            id="temp"
            helperText="Lower values (0.2-0.5) produce more factual, grounded career advice"
          >
            <input
              id="temp"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={config.temperature}
              onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) })}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </FormField>

          <FormField
            label="Maximum Response Tokens"
            id="maxTokens"
            helperText="Token cap per candidate advisory interaction"
          >
            <input
              id="maxTokens"
              type="number"
              step="128"
              value={config.maxOutputTokens}
              onChange={(e) => setConfig({ ...config, maxOutputTokens: parseInt(e.target.value, 10) })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
            />
          </FormField>
        </div>

        <FormField label="System Prompt Ethical &amp; Academic Directives" id="sysDirectives">
          <textarea
            id="sysDirectives"
            rows={3}
            value={config.systemPromptDirectives}
            onChange={(e) => setConfig({ ...config, systemPromptDirectives: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
          />
        </FormField>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 space-y-1">
          <span className="font-bold text-slate-800 block">AI Transparency Standard (NFR-15):</span>
          <p className="text-[11px] leading-relaxed">
            All AI responses returned to student clients are accompanied by an advisory attribution header
            and explainable factor score decomposition. No employment guarantees or automated data mutability are permitted.
          </p>
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-100">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Deploy AI Configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
