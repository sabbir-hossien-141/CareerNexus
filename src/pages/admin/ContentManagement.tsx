import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Bell,
  Wrench,
  Calendar,
  Save,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { adminService, ContentSettingsDto } from '../../services/adminService';
import { FormField } from '../../components/FormField';

export const ContentManagement: React.FC = () => {
  const [settings, setSettings] = useState<ContentSettingsDto>({
    bannerAnnouncement: '',
    bannerEnabled: true,
    bannerType: 'INFO',
    maintenanceMode: false,
    careerFairDate: '2026-11-20',
    termsVersion: 'v2.4',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getContentSettings();
      setSettings(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load content settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      const updated = await adminService.updateContentSettings(settings);
      setSettings(updated);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save content settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              FR-25 Content &amp; System Broadcasts
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Platform Content &amp; Announcement Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure system-wide banners, toggle scheduled maintenance windows, and manage campus event schedules.
          </p>
        </div>

        <button
          onClick={fetchSettings}
          disabled={loading}
          className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Reload</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>System content parameters saved and broadcasted to all active client sessions.</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs">
        {/* Banner Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Bell className="w-4 h-4 text-indigo-600" />
            <span className="font-bold text-slate-900 text-sm">Platform Announcement Banner</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <div>
              <span className="font-semibold text-slate-800 block">Display Announcement Banner</span>
              <span className="text-[11px] text-slate-500">Show a prominent broadcast banner across student and employer portals</span>
            </div>
            <input
              type="checkbox"
              checked={settings.bannerEnabled}
              onChange={(e) => setSettings({ ...settings, bannerEnabled: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>

          <FormField label="Banner Message Text" id="bannerText" required={settings.bannerEnabled}>
            <input
              id="bannerText"
              type="text"
              value={settings.bannerAnnouncement}
              onChange={(e) => setSettings({ ...settings, bannerAnnouncement: e.target.value })}
              placeholder="e.g. Fall 2026 Virtual Engineering Fair registration is now open!"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
            />
          </FormField>

          <FormField label="Banner Urgency &amp; Style" id="bannerType">
            <select
              id="bannerType"
              value={settings.bannerType}
              onChange={(e) => setSettings({ ...settings, bannerType: e.target.value as any })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
            >
              <option value="INFO">Informational (Blue)</option>
              <option value="WARNING">Important Notice (Amber)</option>
              <option value="ALERT">High Priority Alert (Red)</option>
            </select>
          </FormField>
        </div>

        {/* Maintenance Mode & Event Dates */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Wrench className="w-4 h-4 text-indigo-600" />
            <span className="font-bold text-slate-900 text-sm">Maintenance &amp; Compliance Scheduling</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-amber-50/50 border border-amber-200 rounded-lg">
            <div>
              <span className="font-semibold text-amber-950 block">Maintenance Window Mode</span>
              <span className="text-[11px] text-amber-800">
                When enabled, platform displays maintenance advisory for scheduled upgrades.
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
              className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Annual Virtual Career Fair Date" id="fairDate">
              <input
                id="fairDate"
                type="date"
                value={settings.careerFairDate}
                onChange={(e) => setSettings({ ...settings, careerFairDate: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
              />
            </FormField>

            <FormField label="Active Legal Terms Version" id="termsVer">
              <input
                id="termsVer"
                type="text"
                value={settings.termsVersion}
                onChange={(e) => setSettings({ ...settings, termsVersion: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
              />
            </FormField>
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-100">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Deploy Content Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
