import React, { useState, useEffect } from 'react';
import {
  Building2,
  Search,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { adminService, AdminCompanyDto } from '../../services/adminService';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';

export const CompanyManagement: React.FC = () => {
  const [companies, setCompanies] = useState<AdminCompanyDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVerified, setFilterVerified] = useState<'ALL' | 'VERIFIED' | 'UNVERIFIED'>('ALL');
  const [selectedCompany, setSelectedCompany] = useState<AdminCompanyDto | null>(null);
  const [actionType, setActionType] = useState<'VERIFY' | 'UNVERIFY' | null>(null);
  const [actionReason, setActionReason] = useState('');

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getCompanies();
      setCompanies(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleConfirmToggleVerify = async () => {
    if (!selectedCompany) return;
    const newVerified = !selectedCompany.verified;
    try {
      await adminService.verifyCompany(
        selectedCompany.id,
        newVerified,
        actionReason || (newVerified ? 'Institutional credentials approved' : 'Verification revoked')
      );
      setSelectedCompany(null);
      setActionType(null);
      setActionReason('');
      fetchCompanies();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to update company verification status');
    }
  };

  const filteredCompanies = companies.filter((c) => {
    const matchesSearch =
      !searchTerm ||
      c.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.industry && c.industry.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (c.location && c.location.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesVerified =
      filterVerified === 'ALL' ||
      (filterVerified === 'VERIFIED' && c.verified) ||
      (filterVerified === 'UNVERIFIED' && !c.verified);

    return matchesSearch && matchesVerified;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              FR-25 Institutional Governance
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Company &amp; Partner Verification
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Verify legitimate enterprise employers, audit business registration, and grant verified recruitment privileges.
          </p>
        </div>

        <button
          onClick={fetchCompanies}
          disabled={loading}
          className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh List</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search company, industry, location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:ring-2 focus:ring-indigo-600 w-64 text-xs"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500">Status:</span>
            <select
              value={filterVerified}
              onChange={(e) => setFilterVerified(e.target.value as any)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="VERIFIED">Verified Only</option>
              <option value="UNVERIFIED">Pending / Unverified</option>
            </select>
          </div>
        </div>

        <span className="font-semibold text-slate-500">
          Showing {filteredCompanies.length} of {companies.length} companies
        </span>
      </div>

      {/* Companies Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Company Name</th>
                <th className="px-5 py-3">Industry &amp; Scale</th>
                <th className="px-5 py-3">Location &amp; Website</th>
                <th className="px-5 py-3">Trust Verification</th>
                <th className="px-5 py-3 text-right">Administrative Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCompanies.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                        {c.companyName.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 block text-xs sm:text-sm">
                          {c.companyName}
                        </span>
                        <span className="text-[11px] text-slate-400 block">ID: {c.id}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-semibold text-slate-800 block">{c.industry || 'General Tech'}</span>
                    <span className="text-[11px] text-slate-400 block">{c.companySize || '50-250 Employees'}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-slate-700 block">{c.location || 'Remote / Hybrid'}</span>
                    {c.websiteUrl && (
                      <a
                        href={c.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 mt-0.5"
                      >
                        <span>{c.websiteUrl.replace(/^https?:\/\//, '')}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    {c.verified ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Verified Partner</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        <span>Pending Audit</span>
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => {
                        setSelectedCompany(c);
                        setActionType(c.verified ? 'UNVERIFY' : 'VERIFY');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-2xs ${
                        c.verified
                          ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-500'
                      }`}
                    >
                      {c.verified ? 'Revoke Verification' : 'Verify Company'}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredCompanies.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400 text-xs">
                    No enterprise companies found matching the filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {selectedCompany && actionType && (
        <ConfirmationDialog
          isOpen={Boolean(selectedCompany)}
          onClose={() => {
            setSelectedCompany(null);
            setActionType(null);
          }}
          onConfirm={handleConfirmToggleVerify}
          title={actionType === 'VERIFY' ? 'Approve Enterprise Verification' : 'Revoke Verified Partner Status'}
          message={`Are you sure you want to ${
            actionType === 'VERIFY' ? 'verify' : 'revoke verification for'
          } "${selectedCompany.companyName}"? This action will generate an immutable audit log record.`}
          confirmLabel={actionType === 'VERIFY' ? 'Verify Company' : 'Revoke Verification'}
          isDestructive={actionType === 'UNVERIFY'}
        />
      )}
    </div>
  );
};
